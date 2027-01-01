import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { scanProject } from "../src";
import { FileNotDownloadedError, readTextFile } from "../src/files/read-text-file";
import { createTempProject, writeNativeIosProject } from "./helpers";

const platform = process.platform;
let projectDir: string;

// Makes the given files look like iCloud placeholders.
function fakePlaceholders(...files: string[]): void {
  const realStat = fs.statSync.bind(fs);
  vi.spyOn(fs, "statSync").mockImplementation(((target: fs.PathLike) =>
    files.includes(String(target))
      ? { size: 10, blocks: 0 }
      : realStat(target)) as typeof fs.statSync);
}

beforeEach(() => {
  projectDir = createTempProject();
  Object.defineProperty(process, "platform", { value: "darwin" });
});

afterEach(() => {
  vi.restoreAllMocks();
  Object.defineProperty(process, "platform", { value: platform });
  fs.rmSync(projectDir, { recursive: true, force: true });
});

describe("iCloud placeholders", () => {
  it("reads a placeholder that downloads in time", () => {
    const file = path.join(projectDir, "file.txt");
    fs.writeFileSync(file, "şimdi");
    fakePlaceholders(file);

    expect(readTextFile(file)).toBe("şimdi");
  });

  it("reports a file that never downloads instead of hanging", async () => {
    writeNativeIosProject(projectDir);
    const plist = path.join(projectDir, "PreflightApp", "Info.plist");
    // A pipe without a writer blocks reads, like a stalled download.
    fs.rmSync(plist);
    execFileSync("mkfifo", [plist]);
    fakePlaceholders(plist);

    expect(() => readTextFile(plist)).toThrow(FileNotDownloadedError);
    const result = await scanProject({ cwd: projectDir, skipAppStoreConnect: true });

    expect(result.discovery.warnings.join()).toContain("PreflightApp/Info.plist");
    expect(result.discovery.info_plist_path).toBe(plist);
  }, 15_000);
});

describe("saved App Store Connect key", () => {
  it("names only the missing key file", async () => {
    writeNativeIosProject(projectDir);
    const configPath = path.join(projectDir, "asc.json");
    const keyPath = path.join(projectDir, "missing.p8");
    fs.writeFileSync(
      configPath,
      JSON.stringify({ issuerId: "issuer", keyId: "key", privateKeyPath: keyPath })
    );

    const { app_store_connect: report } = await scanProject({
      cwd: projectDir,
      env: {},
      allowInteractiveAppStoreConnectSetup: true,
      appStoreConnectRuntime: { configPath, isInteractive: false }
    });

    expect(report.status).toBe("unavailable");
    expect(report.missing_env).toEqual([]);
    expect(report.warnings).toHaveLength(1);
    expect(report.warnings[0]).toContain(keyPath);
    expect(report.warnings[0]).toContain(configPath);
  });
});
