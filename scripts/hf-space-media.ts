import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";

/**
 * Uploads an MP4 (or image/audio) file directly into the user's FREE Hugging Face Static Space
 * (`OrhanIslam/islamic-reels-studio`) using HF Hub's native Preupload + Git-LFS Batch + NDJSON Commit API.
 *
 * Why: GitHub Releases serve `video.mp4` as `application/octet-stream` + `Content-Disposition: attachment`,
 * which iPhone/iOS Safari refuses to stream inside `<video>`. Hugging Face Static Spaces serve `.mp4`
 * same-origin with `content-type: video/mp4` and `Accept-Ranges: bytes` so iPhone playback starts instantly!
 */
export async function uploadMediaToHfSpace(params: {
  localFilePath: string;
  remotePath: string;
  summary?: string;
  hfToken?: string;
  spaceRepo?: string;
}): Promise<string | null> {
  const token = String(params.hfToken || process.env.HF_TOKEN || "").trim();
  if (!token) return null;

  const stat = await fsp.stat(params.localFilePath).catch(() => null);
  if (!stat || stat.size === 0) return null;

  let spaceRepo = String(params.spaceRepo || process.env.HF_SPACE_REPO || "OrhanIslam/islamic-reels-studio").trim();
  if (!spaceRepo.includes("/")) {
    const whoRes = await fetch("https://huggingface.co/api/whoami-v2", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (whoRes.ok) {
      const who: any = await whoRes.json();
      spaceRepo = `${who.name}/${spaceRepo}`;
    }
  }
  const [owner, spaceName] = spaceRepo.split("/");
  const cleanRemotePath = params.remotePath.replace(/^\/+/, "");

  const buf = await fsp.readFile(params.localFilePath);
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  const sampleBase64 = buf.subarray(0, Math.min(512, buf.length)).toString("base64");

  // 1. Ask HF Hub whether this file should be stored as LFS or regular git blob
  const preRes = await fetch(`https://huggingface.co/api/spaces/${owner}/${spaceName}/preupload/main`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      files: [{ path: cleanRemotePath, size: buf.length, sample: sampleBase64 }],
    }),
  });
  if (!preRes.ok) {
    const txt = await preRes.text().catch(() => "");
    throw new Error(`HF preupload HTTP ${preRes.status}: ${txt.slice(0, 240)}`);
  }
  const preJson: any = await preRes.json();
  const fileInfo = (preJson.files || [])[0];
  const uploadMode = fileInfo?.uploadMode || (buf.length > 5 * 1024 * 1024 ? "lfs" : "regular");

  let commitFileEntry: Record<string, unknown>;

  if (uploadMode === "lfs") {
    // 2. Request LFS upload URL(s)
    const batchRes = await fetch(
      `https://huggingface.co/spaces/${owner}/${spaceName}.git/info/lfs/objects/batch`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.git-lfs+json",
          "Content-Type": "application/vnd.git-lfs+json",
        },
        body: JSON.stringify({
          operation: "upload",
          transfers: ["basic"],
          hash_algo: "sha256",
          objects: [{ oid: sha256, size: buf.length }],
        }),
      },
    );
    if (!batchRes.ok) {
      const txt = await batchRes.text().catch(() => "");
      throw new Error(`HF LFS batch HTTP ${batchRes.status}: ${txt.slice(0, 240)}`);
    }
    const batchJson: any = await batchRes.json();
    const obj = (batchJson.objects || [])[0];
    if (obj?.error) {
      throw new Error(`HF LFS object error: ${JSON.stringify(obj.error)}`);
    }

    const actions = obj?.actions || {};
    if (actions.upload) {
      const uploadHref: string = actions.upload.href;
      const uploadHeaders: Record<string, string> = actions.upload.header || {};

      if (uploadHeaders.chunk_size) {
        // Multipart S3 upload
        const chunkSize = Number(uploadHeaders.chunk_size);
        const parts: Array<{ partNumber: number; etag: string }> = [];
        let partNum = 1;
        for (let offset = 0; offset < buf.length; offset += chunkSize) {
          const partHref = uploadHeaders[String(partNum)];
          if (!partHref) throw new Error(`Missing multipart URL for part ${partNum}`);
          const chunk = buf.subarray(offset, Math.min(buf.length, offset + chunkSize));
          const putRes = await fetch(partHref, { method: "PUT", body: chunk });
          if (!putRes.ok) {
            throw new Error(`HF LFS multipart PUT part ${partNum} HTTP ${putRes.status}`);
          }
          const etag = (putRes.headers.get("etag") || "").replace(/"/g, "");
          parts.push({ partNumber: partNum, etag });
          partNum++;
        }
        const completeRes = await fetch(uploadHref, {
          method: "POST",
          headers: { "Content-Type": "application/vnd.git-lfs+json" },
          body: JSON.stringify({ oid: sha256, parts }),
        });
        if (!completeRes.ok) {
          const txt = await completeRes.text().catch(() => "");
          throw new Error(`HF LFS multipart complete HTTP ${completeRes.status}: ${txt.slice(0, 220)}`);
        }
      } else {
        // Basic single PUT upload
        const putRes = await fetch(uploadHref, {
          method: "PUT",
          headers: uploadHeaders,
          body: buf,
        });
        if (!putRes.ok) {
          const txt = await putRes.text().catch(() => "");
          throw new Error(`HF LFS PUT HTTP ${putRes.status}: ${txt.slice(0, 220)}`);
        }
      }
    }

    if (actions.verify) {
      const verRes = await fetch(actions.verify.href, {
        method: "POST",
        headers: {
          "Content-Type": "application/vnd.git-lfs+json",
          ...(actions.verify.header || {}),
        },
        body: JSON.stringify({ oid: sha256, size: buf.length }),
      });
      if (!verRes.ok) {
        const txt = await verRes.text().catch(() => "");
        throw new Error(`HF LFS verify HTTP ${verRes.status}: ${txt.slice(0, 220)}`);
      }
    }

    commitFileEntry = {
      key: "lfsFile",
      value: {
        path: cleanRemotePath,
        algo: "sha256",
        oid: sha256,
        size: buf.length,
      },
    };
  } else {
    commitFileEntry = {
      key: "file",
      value: {
        path: cleanRemotePath,
        encoding: "base64",
        content: buf.toString("base64"),
      },
    };
  }

  // 3. Commit file into main branch of the Static Space
  const ndjson =
    [
      JSON.stringify({
        key: "header",
        value: { summary: params.summary || `Upload ${cleanRemotePath}` },
      }),
      JSON.stringify(commitFileEntry),
    ].join("\n") + "\n";

  const commitRes = await fetch(`https://huggingface.co/api/spaces/${owner}/${spaceName}/commit/main`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/x-ndjson",
    },
    body: ndjson,
  });
  if (!commitRes.ok) {
    const txt = await commitRes.text().catch(() => "");
    throw new Error(`HF Space commit HTTP ${commitRes.status}: ${txt.slice(0, 260)}`);
  }

  const subdomain = `${owner}-${spaceName}`.toLowerCase().replace(/[^a-z0-9-]/g, "-");
  return `https://${subdomain}.static.hf.space/${cleanRemotePath}`;
}
