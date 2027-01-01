import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { scanProject, type PreflightConfig } from "../src";
import {
  buildValidConfig,
  createTempProject,
  writeConfig,
  writeNativeIosProject,
  writeScreenshots
} from "./helpers";

const createdDirs: string[] = [];

afterEach(() => {
  for (const directory of createdDirs.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

async function scanIds(
  change: (config: PreflightConfig) => void,
  setup?: (projectDir: string) => void
): Promise<{ blocking: string[]; warnings: string[] }> {
  const projectDir = createTempProject();
  createdDirs.push(projectDir);
  const config = buildValidConfig();
  change(config);
  writeConfig(projectDir, config);
  writeScreenshots(
    projectDir,
    config.metadata.screenshots.map((entry) => entry.path)
  );
  setup?.(projectDir);

  const result = await scanProject({ cwd: projectDir, skipAppStoreConnect: true });
  return {
    blocking: result.blocking_issues.map((issue) => issue.id),
    warnings: result.warnings.map((issue) => issue.id)
  };
}

function screenshots(count: number): PreflightConfig["metadata"]["screenshots"] {
  return Array.from({ length: count }, (_, index) => ({
    path: `assets/iphone-6.7-${index}.png`,
    locales: ["en-US"],
    deviceType: "iphone-6.7"
  }));
}

describe("current Apple requirements", () => {
  it.each([
    [1, false],
    [10, false],
    [11, true]
  ])("checks the 1 to 10 screenshot limit with %i files", async (count, fails) => {
    const { blocking } = await scanIds((config) => {
      config.metadata.screenshots = screenshots(count);
      config.metadata.requiredScreenshotDeviceTypes = ["iphone-6.7"];
    });

    expect(blocking.includes("META_002")).toBe(fails);
  });

  it("reports declared screenshots that are missing on disk", async () => {
    const { blocking } = await scanIds(
      () => undefined,
      (projectDir) => fs.rmSync(path.join(projectDir, "assets", "iphone-6.5-1.png"))
    );

    expect(blocking).toContain("META_002");
  });

  it("measures keywords in bytes", async () => {
    const ascii = await scanIds((config) => {
      config.metadata.keywords = "a".repeat(100);
    });
    const accented = await scanIds((config) => {
      config.metadata.keywords = "ş".repeat(51);
    });

    expect(ascii.warnings).not.toContain("META_006");
    expect(accented.warnings).toContain("META_006");
  });

  it.each([
    ["12.4", ["COMPLETE_006"], []],
    ["13.0", [], ["COMPLETE_007"]],
    ["15.0", [], []]
  ])("checks deployment target %s", async (target, blocking, warnings) => {
    const result = await scanIds((config) => {
      config.submission.deploymentTarget = target;
    });

    expect(result).toEqual({ blocking, warnings });
  });

  it("discovers the highest deployment target in the Xcode project", async () => {
    const projectDir = createTempProject();
    createdDirs.push(projectDir);
    writeNativeIosProject(projectDir);
    fs.appendFileSync(
      path.join(projectDir, "PreflightApp.xcodeproj", "project.pbxproj"),
      "IPHONEOS_DEPLOYMENT_TARGET = 9.0;\nIPHONEOS_DEPLOYMENT_TARGET = 12.0;\n"
    );

    const result = await scanProject({ cwd: projectDir, skipAppStoreConnect: true });
    const issue = result.blocking_issues.find((entry) => entry.id === "COMPLETE_006");

    expect(issue?.details).toEqual(["iOS 12.0"]);
  });

  it("flags retired age ratings", async () => {
    const retired = await scanIds((config) => {
      config.content.ageRatingDeclared = 17;
    });
    const current = await scanIds((config) => {
      config.content.ageRatingDeclared = 16;
    });

    expect(retired.warnings).toContain("CONTENT_003");
    expect(current.warnings).not.toContain("CONTENT_003");
  });

  it("requires account deletion and third-party AI consent when declared", async () => {
    const { blocking } = await scanIds((config) => {
      config.appCapabilities.accountCreationPresent = true;
      config.privacy.thirdPartyAiSharing = true;
    });

    expect(blocking).toEqual(expect.arrayContaining(["PRIVACY_006", "PRIVACY_007"]));
  });

  it("warns instead of blocking on external purchase links", async () => {
    const { blocking, warnings } = await scanIds((config) => {
      config.business.externalPaymentLinksPresent = true;
    });

    expect(blocking).not.toContain("IAP_003");
    expect(warnings).toContain("IAP_003");
  });

  it("recognizes accented Turkish login instructions", async () => {
    const { blocking } = await scanIds((config) => {
      config.appCapabilities.loginRequired = true;
      config.review.demoAccount = { username: "a@example.com", password: "x", notes: "" };
      config.review.loginInstructions = "Giriş düğmesine dokunun.";
    });

    expect(blocking).not.toContain("REVIEWER_003");
  });
});
