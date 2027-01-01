import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { createTranslator, discoverProject } from "../src";
import { createTempProject } from "./helpers";

const createdDirs: string[] = [];

afterEach(() => {
  for (const directory of createdDirs.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

function target(id: string, name: string, type: string, settings: string): string {
  return `\t\t${id}0 /* ${name} */ = {
\t\t\tisa = PBXNativeTarget;
\t\t\tbuildConfigurationList = ${id}1 /* list */;
\t\t\tname = ${name};
\t\t\tproductType = "com.apple.product-type.${type}";
\t\t};
\t\t${id}1 /* list */ = {
\t\t\tisa = XCConfigurationList;
\t\t\tbuildConfigurations = (
\t\t\t\t${id}2 /* Release */,
\t\t\t);
\t\t};
\t\t${id}2 /* Release */ = {
\t\t\tisa = XCBuildConfiguration;
\t\t\tbuildSettings = {
${settings}
\t\t\t};
\t\t\tname = Release;
\t\t};
`;
}

function png(width: number, height: number): Buffer {
  const header = Buffer.alloc(24);
  header.write("\x89PNG\r\n\x1a\n", "latin1");
  header.writeUInt32BE(width, 16);
  header.writeUInt32BE(height, 20);
  return header;
}

function write(root: string, file: string, content: string | Buffer = ""): void {
  const filePath = path.join(root, file);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

function discover(files: Record<string, string | Buffer>, pbxproj: string) {
  const root = createTempProject();
  createdDirs.push(root);
  write(root, "App.xcodeproj/project.pbxproj", pbxproj);
  Object.entries(files).forEach(([file, content]) => write(root, file, content));
  const result = discoverProject({ cwd: root, translator: createTranslator("en") });

  if (!result.ok) {
    throw new Error("Expected a project");
  }

  return { ...result, root };
}

const APP = target("B", "App", "application", `GENERATE_INFOPLIST_FILE = YES;
INFOPLIST_FILE = App/Info.plist;
IPHONEOS_DEPLOYMENT_TARGET = 16.0;
PRODUCT_BUNDLE_IDENTIFIER = com.example.app;
PRODUCT_NAME = "$(TARGET_NAME)";`);

describe("project discovery", () => {
  it("reads the app target instead of an extension", () => {
    const extension = target("A", "Push", "app-extension", `IPHONEOS_DEPLOYMENT_TARGET = 18.0;
PRODUCT_BUNDLE_IDENTIFIER = com.example.app.push;`);
    const { config, report, root } = discover(
      {
        "App/Info.plist": "<plist></plist>",
        "App/PrivacyInfo.xcprivacy": "",
        "AExtension/PrivacyInfo.xcprivacy": ""
      },
      extension + APP
    );

    expect(config.app).toEqual({ name: "App", bundleId: "com.example.app" });
    expect(config.submission?.deploymentTarget).toBe("16.0");
    expect(report.info_plist_path).toBe(path.join(root, "App", "Info.plist"));
    expect(report.privacy_manifest_path).toBe(path.join(root, "App", "PrivacyInfo.xcprivacy"));
  });

  it("omits bundle IDs with variables it cannot resolve", () => {
    const { config } = discover({}, APP.replace("com.example.app", '"$(PREFIX).app"'));

    expect(config.app?.bundleId).toBeUndefined();
  });

  it("ignores images that are not App Store screenshots", () => {
    const { config } = discover(
      {
        "web/screenshots/iphone.png": "",
        "fastlane/metadata/android/en-US/images/icon.png": "",
        "design/screenshots.pco/Images/a.png": "",
        "docs/screenshots/home.png": ""
      },
      APP
    );

    expect(config.metadata?.screenshots).toBeUndefined();
  });

  it("identifies fastlane screenshots by pixel size and locale folder", () => {
    const { config } = discover(
      {
        "fastlane/screenshots/tr/iPhone 17 Pro-01.png": png(1206, 2622),
        "fastlane/screenshots/en-US/landscape.png": png(2868, 1320),
        "fastlane/screenshots/en-US/other.png": ""
      },
      APP
    );
    const found = config.metadata?.screenshots?.map((entry) => [entry.locales, entry.deviceType]);

    expect(found).toHaveLength(3);
    expect(found).toEqual(
      expect.arrayContaining([
        [["tr"], "iphone-6.1"],
        [["en-US"], "iphone-6.7"],
        [["en-US"], "unknown"]
      ])
    );
  });

  it("reads display size folders and skips raw captures", () => {
    const { config } = discover(
      { "store/screenshots/69/01-feed.png": "", "store/screenshots/raw/01-feed.png": "" },
      APP
    );

    expect(config.metadata?.screenshots).toEqual([
      { path: "store/screenshots/69/01-feed.png", locales: [], deviceType: "iphone-6.7" }
    ]);
  });

  it("finds every product type in a StoreKit file", () => {
    const { config } = discover(
      {
        "App.storekit": JSON.stringify({
          products: [{ productID: "coins" }],
          nonRenewingSubscriptions: [{ productID: "season" }],
          subscriptionGroups: [{ subscriptions: [{ productID: "weekly" }] }]
        })
      },
      APP
    );

    expect(config.business?.iapProducts?.map((product) => product.productId)).toEqual([
      "coins",
      "season",
      "weekly"
    ]);
  });
});
