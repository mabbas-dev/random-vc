import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const SNAPSHOT_DIR = path.join(process.cwd(), "uploads", "reports");
const MAX_BYTES = 1_500_000;

export function snapshotAbsolutePath(fileName: string): string {
  const safe = path.basename(fileName);
  if (!/^[a-z0-9_-]+\.jpe?g$/i.test(safe)) {
    throw new Error("Invalid snapshot file");
  }
  return path.join(SNAPSHOT_DIR, safe);
}

export async function saveReportSnapshot(reportId: string, bytes: Buffer): Promise<string | null> {
  if (bytes.length < 32 || bytes.length > MAX_BYTES) return null;
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  await mkdir(SNAPSHOT_DIR, { recursive: true });
  const fileName = `${reportId}.jpg`;
  await writeFile(snapshotAbsolutePath(fileName), bytes);
  return fileName;
}

export async function readReportSnapshot(fileName: string): Promise<Buffer> {
  return readFile(snapshotAbsolutePath(fileName));
}

export async function bufferFromSnapshotPart(part: FormDataEntryValue | null): Promise<Buffer | null> {
  if (!part) return null;
  if (typeof part === "string") {
    const match = part.match(/^data:image\/jpe?g;base64,([A-Za-z0-9+/=\s]+)$/i);
    if (!match) return null;
    const bytes = Buffer.from(match[1].replace(/\s/g, ""), "base64");
    return bytes.length ? bytes : null;
  }
  if (typeof Blob !== "undefined" && part instanceof Blob) {
    if (part.size > MAX_BYTES) return null;
    return Buffer.from(await part.arrayBuffer());
  }
  return null;
}
