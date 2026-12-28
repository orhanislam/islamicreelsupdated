/**
 * RFC 9110 §14.1.2-compliant single HTTP byte-range parser.
 *
 * Handles:
 * - Standard closed ranges (`bytes=0-1023`)
 * - Open-ended ranges (`bytes=1024-`)
 * - End clamping past EOF (`bytes=0-99999999` -> clamped to `totalSize - 1`)
 * - Suffix byte ranges (`bytes=-500`, used by Safari/iOS/AVFoundation for MP4 `moov` atoms)
 * - Case-insensitive `bytes=` unit
 * - Multi-range headers (`bytes=0-10, 20-30`) gracefully fall back to full `200 OK`
 * - Strict numeric validation rejecting malformed tokens (`bytes=0abc-10`, `bytes=-0`, `bytes=-`, `totalSize <= 0`)
 */
export type ParsedHttpByteRange =
  | { kind: "none" }
  | { kind: "unsatisfiable" }
  | { kind: "range"; start: number; end: number; chunkLength: number };

const RANGE_HEADER_PREFIX = /^bytes\s*=/i;
const STRICT_DIGITS = /^\d+$/;

export function parseHttpByteRange(
  rangeHeader: string | null | undefined,
  totalSize: number,
): ParsedHttpByteRange {
  if (!rangeHeader || typeof rangeHeader !== "string") {
    return { kind: "none" };
  }

  const trimmed = rangeHeader.trim();
  if (!RANGE_HEADER_PREFIX.test(trimmed)) {
    return { kind: "none" };
  }

  const specList = trimmed.replace(RANGE_HEADER_PREFIX, "").trim();
  if (!specList) {
    return { kind: "unsatisfiable" };
  }

  // RFC 9110 allows servers that do not implement multipart/byteranges to ignore multi-range
  // requests and serve the full representation (200 OK) rather than misparsing.
  if (specList.includes(",")) {
    return { kind: "none" };
  }

  if (!Number.isFinite(totalSize) || totalSize <= 0) {
    return { kind: "unsatisfiable" };
  }

  const dashIdx = specList.indexOf("-");
  if (dashIdx === -1 || specList.indexOf("-", dashIdx + 1) !== -1) {
    return { kind: "unsatisfiable" };
  }

  const startStr = specList.slice(0, dashIdx).trim();
  const endStr = specList.slice(dashIdx + 1).trim();

  // Suffix-byte-range-spec: `bytes=-N` (last N bytes of representation)
  if (startStr === "") {
    if (!endStr || !STRICT_DIGITS.test(endStr)) {
      return { kind: "unsatisfiable" };
    }
    const suffixLen = Number(endStr);
    if (!Number.isSafeInteger(suffixLen) || suffixLen <= 0) {
      return { kind: "unsatisfiable" };
    }
    const start = Math.max(0, totalSize - suffixLen);
    const end = totalSize - 1;
    return { kind: "range", start, end, chunkLength: end - start + 1 };
  }

  // Int-range: `bytes=start-` or `bytes=start-end`
  if (!STRICT_DIGITS.test(startStr)) {
    return { kind: "unsatisfiable" };
  }
  const start = Number(startStr);
  if (!Number.isSafeInteger(start) || start < 0 || start >= totalSize) {
    return { kind: "unsatisfiable" };
  }

  let end: number;
  if (endStr === "") {
    end = totalSize - 1;
  } else {
    if (!STRICT_DIGITS.test(endStr)) {
      return { kind: "unsatisfiable" };
    }
    const parsedEnd = Number(endStr);
    if (!Number.isSafeInteger(parsedEnd) || parsedEnd < start) {
      return { kind: "unsatisfiable" };
    }
    // RFC 9110 §14.1.2: if last-pos >= totalSize, clamp to totalSize - 1
    end = Math.min(parsedEnd, totalSize - 1);
  }

  return { kind: "range", start, end, chunkLength: end - start + 1 };
}
