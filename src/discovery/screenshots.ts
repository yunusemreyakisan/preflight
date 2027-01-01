import fs from "node:fs";
import path from "node:path";

import { isCloudPlaceholder } from "../files/read-text-file";

const UNKNOWN_DEVICE = "unknown";
const SCREENSHOT_DIR = /screen[-_]?shots?/i;
const DISPLAY_SIZE_DIR = /^(6[._-]?[13579]|5[._-]?[58])(-?inch)?$/i;
const OTHER_PLATFORM_DIRS = new Set([
  "android", "linux", "macos", "tvos", "visionos", "watchos", "web", "windows"
]);

// Portrait sizes from Apple's screenshot specifications, named after the
// App Store Connect screenshot set they belong to.
const DEVICE_BY_SIZE: Record<string, string> = {
  "1260x2736": "iphone-6.7",
  "1290x2796": "iphone-6.7",
  "1320x2868": "iphone-6.7",
  "1284x2778": "iphone-6.5",
  "1242x2688": "iphone-6.5",
  "1179x2556": "iphone-6.1",
  "1206x2622": "iphone-6.1",
  "1170x2532": "iphone-5.8",
  "1125x2436": "iphone-5.8",
  "1080x2340": "iphone-5.8",
  "1242x2208": "iphone-5.5",
  "2064x2752": "ipad-12.9",
  "2048x2732": "ipad-12.9",
  "1488x2266": "ipad-11",
  "1640x2360": "ipad-11",
  "1668x2388": "ipad-11",
  "1668x2420": "ipad-11"
};

function readPngSize(filePath: string): string | undefined {
  let file: number | undefined;

  try {
    if (isCloudPlaceholder(filePath)) {
      return undefined;
    }

    file = fs.openSync(filePath, "r");
    const header = Buffer.alloc(24);
    const bytesRead = fs.readSync(file, header, 0, 24, 0);

    if (bytesRead < 24 || header.toString("latin1", 1, 4) !== "PNG") {
      return undefined;
    }

    const sides = [header.readUInt32BE(16), header.readUInt32BE(20)];
    return `${Math.min(...sides)}x${Math.max(...sides)}`;
  } catch {
    return undefined;
  } finally {
    if (file !== undefined) {
      fs.closeSync(file);
    }
  }
}

function classifyByName(value: string): string {
  const name = value.toLowerCase();

  if (/ipad/.test(name)) {
    if (/(^|[^0-9])(12[._-]?9|13)([^0-9]|$)/.test(name)) return "ipad-12.9";
    return /(^|[^0-9])11([^0-9]|$)/.test(name) ? "ipad-11" : UNKNOWN_DEVICE;
  }

  // App Store Connect keeps 6.9" and 6.7" screenshots in the same set.
  if (/(^|[^0-9])6[._-]?[79]([^0-9]|$)/.test(name)) return "iphone-6.7";
  if (/(^|[^0-9])6[._-]?5([^0-9]|$)/.test(name)) return "iphone-6.5";
  if (/(^|[^0-9])6[._-]?[13]([^0-9]|$)/.test(name)) return "iphone-6.1";
  if (/(^|[^0-9])5[._-]?8([^0-9]|$)/.test(name)) return "iphone-5.8";
  if (/(^|[^0-9])5[._-]?5([^0-9]|$)/.test(name)) return "iphone-5.5";

  return UNKNOWN_DEVICE;
}

// The file name is more specific than the folder, so it is checked first.
function classifyByPath(filePath: string): string {
  const fromName = classifyByName(path.basename(filePath));
  return fromName === UNKNOWN_DEVICE
    ? classifyByName(path.basename(path.dirname(filePath)))
    : fromName;
}

export function classifyDeviceType(filePath: string): string {
  return DEVICE_BY_SIZE[readPngSize(filePath) ?? ""] ?? classifyByPath(filePath);
}

/**
 * Accepts fastlane's screenshot folder, and other screenshot folders only when
 * the path names an iPhone, an iPad, or a display size such as "69" or "6.9".
 * README, web, and Android images are not App Store screenshots.
 */
export function isAppStoreScreenshot(relativePath: string): boolean {
  const normalized = relativePath.split(path.sep).join("/").toLowerCase();
  const directories = normalized.split("/").slice(0, -1);

  if (directories.some((directory) => OTHER_PLATFORM_DIRS.has(directory))) {
    return false;
  }

  const root = directories.findIndex((directory) => SCREENSHOT_DIR.test(directory));

  return (
    /(^|\/)fastlane\/screenshots\//.test(normalized) ||
    (root >= 0 &&
      (/iphone|ipad/.test(normalized) ||
        directories.slice(root + 1).some((directory) => DISPLAY_SIZE_DIR.test(directory))))
  );
}

export function detectScreenshotLocales(relativePath: string): string[] {
  const directories = relativePath.split(path.sep).slice(0, -1);
  const root = directories.findIndex((directory) => SCREENSHOT_DIR.test(directory));
  const locale = directories
    .slice(root + 1)
    .find((directory) => /^[a-z]{2}(-([A-Z]{2}|Hans|Hant))?$/.test(directory));

  return locale ? [locale] : [];
}
