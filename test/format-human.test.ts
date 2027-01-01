import fs from "node:fs";

import { afterEach, describe, expect, it } from "vitest";

import {
  RULE_REGISTRY,
  createTranslator,
  formatHumanScanReport,
  formatRulesTable,
  scanProject,
  type ScanResult
} from "../src";
import { createTempProject, writeNativeIosProject } from "./helpers";

const createdDirs: string[] = [];
const en = createTranslator("en");
const ansiPattern = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");

afterEach(() => {
  for (const directory of createdDirs.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

async function scan(withProject = true): Promise<ScanResult> {
  const projectDir = createTempProject();
  createdDirs.push(projectDir);
  if (withProject) {
    writeNativeIosProject(projectDir);
  }
  return scanProject({ cwd: projectDir, skipAppStoreConnect: true });
}

describe("human scan report", () => {
  it("leads with the verdict and lists each gap once", async () => {
    const output = formatHumanScanReport(await scan(), en, { outputMode: "plain" });

    expect(output.split("\n")[2]).toContain("REVIEW BEFORE SUBMIT");
    expect(output.match(/reviewer contact/gi)).toHaveLength(1);
    expect(output).toContain("2 to fix");
    expect(output).not.toContain("Suggested Review Notes");
  });

  it("adds evidence and suggested notes in verbose mode", async () => {
    const output = formatHumanScanReport(await scan(), en, {
      outputMode: "plain",
      verbose: true
    });

    expect(output).toContain("Suggested Review Notes");
    expect(output).toContain("Discovery Evidence");
    expect(output).not.toContain("Override Config");
  });

  it("does not report unchecked categories as passed", async () => {
    const output = formatHumanScanReport(await scan(false), en, { outputMode: "plain" });

    expect(output).toContain("Checks did not run");
    expect(output).not.toMatch(/OK +Privacy/);
  });

  it.each([40, 60, 80, 120])("fits wrapped text in %i columns", async (columns) => {
    const output = formatHumanScanReport(await scan(), en, {
      outputMode: "branded",
      columns
    }).replace(ansiPattern, "");
    const wrapped = output.split("\n")
      .filter((line) => line.startsWith("    ") && !line.includes("https://"));

    expect(wrapped.every((line) => line.length <= columns)).toBe(true);
  });

  it("emits no ANSI codes for plain rules output", () => {
    const output = formatRulesTable(RULE_REGISTRY, en, { outputMode: "plain" });

    expect(output).not.toMatch(ansiPattern);
  });

  it("defines every rule message in English and Turkish", () => {
    const tr = createTranslator("tr");

    RULE_REGISTRY.flatMap((rule) => [rule.titleKey, rule.messageKey, rule.fixKey]).forEach(
      (key) => {
        expect(en.t(key)).not.toBe(key);
        expect(tr.t(key)).not.toBe(en.t(key));
      }
    );
  });
});
