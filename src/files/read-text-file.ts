import { spawnSync } from "node:child_process";
import fs from "node:fs";

const FIRST_TIMEOUT_MS = 5000;
const NEXT_TIMEOUT_MS = 1000;
const MAX_FILE_BYTES = 64 * 1024 * 1024;

let downloadFailed = false;

export class FileNotDownloadedError extends Error {
  constructor(readonly filePath: string) {
    super(`${filePath} is in iCloud and could not be downloaded.`);
    this.name = "FileNotDownloadedError";
  }
}

/** macOS keeps the size of files moved to iCloud but frees their disk blocks. */
export function isCloudPlaceholder(filePath: string): boolean {
  if (process.platform !== "darwin") {
    return false;
  }

  const stats = fs.statSync(filePath);
  return stats.size > 0 && stats.blocks === 0;
}

/**
 * Reads a text file without hanging on iCloud placeholders. Opening one blocks
 * until macOS downloads it, which may never happen, so a child process with a
 * timeout does the reading.
 */
export function readTextFile(filePath: string): string {
  if (!isCloudPlaceholder(filePath)) {
    return fs.readFileSync(filePath, "utf8");
  }

  const result = spawnSync("/bin/cat", [filePath], {
    encoding: "utf8",
    killSignal: "SIGKILL",
    maxBuffer: MAX_FILE_BYTES,
    timeout: downloadFailed ? NEXT_TIMEOUT_MS : FIRST_TIMEOUT_MS
  });

  if (result.status !== 0) {
    downloadFailed = true;
    throw new FileNotDownloadedError(filePath);
  }

  return result.stdout;
}
