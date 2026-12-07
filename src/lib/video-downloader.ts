import { Readable } from "node:stream";
import { assertSafeJobId } from "./api-security";

export async function handleVideoDownload(request: Request, id: string, rawFilename: string): Promise<Response> {
  const safeId = assertSafeJobId(id, "id");
  const fs = await import("fs");
  const fsPromises = fs.promises;
  const path = await import("path");
  const os = await import("os");

  const cleanBase = rawFilename
    .replace(/\.mp4$/i, "")
    .replace(/[<>:"/\\|?*\x00-\x1F]+/g, "_")
    .trim() || "islamic-reel";
  const utf8Filename = `${cleanBase}.mp4`;
  const asciiFilename = cleanBase.replace(/[^a-z0-9._-]+/gi, "_").replace(/^_+|_+$/g, "") || "islamic-reel";

  const { getStudioDataDir } = await import("./studio-storage");
  const primaryDir = await getStudioDataDir();
  let filePath = path.join(primaryDir, `${safeId}.mp4`);

  let exists = await fsPromises.access(filePath).then(() => true).catch(() => false);
  if (!exists) {
    // Check fallback tmp directory just in case
    const tmpDir = path.join(os.tmpdir(), "islamic-reels-jobs");
    const tmpPath = path.join(tmpDir, `${safeId}.mp4`);
    if (await fsPromises.access(tmpPath).then(() => true).catch(() => false)) {
      filePath = tmpPath;
      exists = true;
    }
  }

  if (!exists) {
    return new Response("Video file not found on server", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const stat = await fsPromises.stat(filePath);
  const totalSize = stat.size;
  const etag = `W/"${totalSize.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
  const lastModified = new Date(stat.mtimeMs).toUTCString();

  const rangeHeader = request.headers.get("range");
  let isInline = false;
  try {
    const reqUrl = new URL(request.url, "http://localhost");
    isInline = reqUrl.searchParams.get("inline") === "1";
  } catch {
    // ignore URL parse error
  }

  // Use inline disposition when previewing in <video> tag (?inline=1), and attachment for direct downloads
  const disposition = isInline ? "inline" : "attachment";
  const encodedUtf8 = encodeURIComponent(utf8Filename);

  const commonHeaders: Record<string, string> = {
    "Content-Type": "video/mp4",
    "Content-Disposition": `${disposition}; filename="${asciiFilename}.mp4"; filename*=UTF-8''${encodedUtf8}`,
    "Accept-Ranges": "bytes",
    ETag: etag,
    "Last-Modified": lastModified,
    "Cache-Control": isInline ? "private, max-age=60, must-revalidate" : "no-cache, no-store, must-revalidate",
    "X-Content-Type-Options": "nosniff",
  };

  const isHead = (request.method || "GET").toUpperCase() === "HEAD";

  if (!rangeHeader && request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers: commonHeaders });
  }

  const createAbortSafeStream = (opts?: { start: number; end: number }): ReadableStream<Uint8Array> => {
    const nodeStream = fs.createReadStream(filePath, opts);
    let destroyed = false;
    const teardown = () => {
      if (destroyed) return;
      destroyed = true;
      try {
        nodeStream.destroy();
      } catch {}
    };
    nodeStream.on("error", () => {
      teardown();
    });
    if (request.signal) {
      if (request.signal.aborted) {
        teardown();
      } else {
        request.signal.addEventListener("abort", teardown, { once: true });
      }
    }
    nodeStream.once("close", () => {
      try {
        request.signal?.removeEventListener("abort", teardown);
      } catch {}
    });

    return new ReadableStream<Uint8Array>({
      start(controller) {
        nodeStream.on("data", (chunk: Buffer | string) => {
          if (destroyed) return;
          try {
            const bytes =
              typeof chunk === "string" ? new TextEncoder().encode(chunk) : new Uint8Array(chunk);
            controller.enqueue(bytes);
            if (controller.desiredSize !== null && controller.desiredSize <= 0) {
              nodeStream.pause();
            }
          } catch {
            teardown();
          }
        });
        nodeStream.once("end", () => {
          if (destroyed) return;
          destroyed = true;
          try {
            controller.close();
          } catch {}
        });
        nodeStream.once("error", (err) => {
          teardown();
          try {
            controller.error(err);
          } catch {}
        });
      },
      pull() {
        if (!destroyed && nodeStream.isPaused()) {
          nodeStream.resume();
        }
      },
      cancel() {
        teardown();
      },
    });
  };

  if (rangeHeader && rangeHeader.startsWith("bytes=")) {
    const parts = rangeHeader.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] && parts[1] !== "" ? parseInt(parts[1], 10) : totalSize - 1;

    if (isNaN(start) || isNaN(end) || start < 0 || end >= totalSize || start > end) {
      return new Response(isHead ? null : "Requested Range Not Satisfiable", {
        status: 416,
        headers: {
          ...commonHeaders,
          "Content-Range": `bytes */${totalSize}`,
        },
      });
    }

    const chunkSize = end - start + 1;
    if (isHead) {
      return new Response(null, {
        status: 206,
        headers: {
          ...commonHeaders,
          "Content-Range": `bytes ${start}-${end}/${totalSize}`,
          "Content-Length": String(chunkSize),
        },
      });
    }

    return new Response(createAbortSafeStream({ start, end }), {
      status: 206,
      headers: {
        ...commonHeaders,
        "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        "Content-Length": String(chunkSize),
      },
    });
  }

  if (isHead) {
    return new Response(null, {
      status: 200,
      headers: {
        ...commonHeaders,
        "Content-Length": String(totalSize),
      },
    });
  }

  return new Response(createAbortSafeStream(), {
    status: 200,
    headers: {
      ...commonHeaders,
      "Content-Length": String(totalSize),
    },
  });
}
