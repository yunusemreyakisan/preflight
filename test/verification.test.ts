import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  RULE_REGISTRY,
  createTranslator,
  formatHumanScanReport,
  runInit,
  scanProject
} from "../src";
import { getGuidelineUrl } from "../src/rules/guideline-links";
import { RULE_INPUTS } from "../src/rules/verification";
import {
  buildValidConfig,
  createTempProject,
  writeConfig,
  writeNativeIosProject,
  writeScreenshots
} from "./helpers";

const createdDirs: string[] = [];
const scan = (cwd: string) => scanProject({ cwd, skipAppStoreConnect: true });

function createProject(): string {
  const projectDir = createTempProject();
  createdDirs.push(projectDir);
  return projectDir;
}

afterEach(() => {
  for (const directory of createdDirs.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe("unverified checks", () => {
  it("declares inputs and a guideline link for every rule", () => {
    expect(Object.keys(RULE_INPUTS).sort()).toEqual(RULE_REGISTRY.map((rule) => rule.id).sort());
    RULE_REGISTRY.forEach((rule) => expect(getGuidelineUrl(rule.guideline)).toMatch(/^https:/));
  });

  it("separates unknown facts from passed checks", async () => {
    const projectDir = createProject();
    writeNativeIosProject(projectDir);
    const result = await scan(projectDir);
    const output = formatHumanScanReport(result, createTranslator("en"), { outputMode: "plain" });

    expect(result.unverified_checks.map((check) => check.id)).toContain("PRIVACY_001");
    expect(output).toContain(`${result.unverified_checks.length} not verified`);
    expect(output).toContain("npx @yakisan/preflight init");
    expect(output).not.toMatch(/OK +Privacy/);
  });

  it("verifies everything for a complete config", async () => {
    const projectDir = createProject();
    const config = buildValidConfig();
    writeConfig(projectDir, config);
    writeScreenshots(projectDir, config.metadata.screenshots.map((entry) => entry.path));

    expect((await scan(projectDir)).unverified_checks).toEqual([]);
  });

  it("asks for follow-up facts only when they apply", async () => {
    const projectDir = createProject();
    const config = buildValidConfig() as unknown as Record<string, Record<string, unknown>>;
    config.appCapabilities.accountCreationPresent = true;
    delete config.appCapabilities.accountDeletionPresent;
    writeConfig(projectDir, config);
    const check = (await scan(projectDir)).unverified_checks.find(
      (entry) => entry.id === "PRIVACY_006"
    );

    expect(check?.missing_fields).toEqual(["appCapabilities.accountDeletionPresent"]);
  });

  it("does not treat an unfilled init template as facts", async () => {
    const projectDir = createProject();
    writeNativeIosProject(projectDir);
    const before = await scan(projectDir);
    runInit({ cwd: projectDir });
    const after = await scan(projectDir);

    expect(after.unverified_checks).toEqual(before.unverified_checks);
    expect(after.risk_score).toBe(before.risk_score);
    expect(after.next_steps.at(-1)?.detail).toContain("Fill in the missing values");
  });

  it("covers every fact that files cannot provide in the init template", () => {
    const projectDir = createProject();
    const { outputPath } = runInit({ cwd: projectDir });
    const template = JSON.parse(fs.readFileSync(path.resolve(outputPath), "utf8"));
    const discovered = ["app.name", "submission.deploymentTarget", "metadata.screenshots"];
    const fields = Object.values(RULE_INPUTS).flatMap((inputs) => [
      ...inputs.groups.map(([field]) => field),
      ...(inputs.whenTrue ?? []).map(([, field]) => field)
    ]);

    fields
      .filter((field) => !discovered.includes(field))
      .forEach((field) => {
        const [section, key] = field.split(".");
        expect(template[section], field).toHaveProperty(key);
      });
  });
});
