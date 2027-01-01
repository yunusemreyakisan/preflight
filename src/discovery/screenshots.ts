import fs from "node:fs";
import path from "node:path";

const UNKNOWN_DEVICE = "unknown";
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

function classifyByName(filePath: string): string {
  const name = path.basename(filePath).toLowerCase();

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

export function classifyDeviceType(filePath: string): string {
  return DEVICE_BY_SIZE[readPngSize(filePath) ?? ""] ?? classifyByName(filePath);
}

/**
 * Accepts fastlane's screenshot folder, and other screenshot folders only when
 * the path names an iPhone or iPad. README, web, and Android images are not
 * App Store screenshots.
 */
export function isAppStoreScreenshot(relativePath: string): boolean {
  const normalized = relativePath.split(path.sep).join("/").toLowerCase();
  const directories = normalized.split("/").slice(0, -1);

  if (directories.some((directory) => OTHER_PLATFORM_DIRS.has(directory))) {
    return false;
  }

  return (
    /(^|\/)fastlane\/screenshots\//.test(normalized) ||
    (directories.some((directory) => /screen[-_]?shots?/.test(directory)) &&
      /iphone|ipad/.test(normalized))
  );
}

export function detectScreenshotLocales(relativePath: string): string[] {
  const directories = relativePath.split(path.sep).slice(0, -1);
  const root = directories.findIndex((directory) => /screen[-_]?shots?/i.test(directory));
  const locale = directories
    .slice(root + 1)
    .find((directory) => /^[a-z]{2}(-([A-Z]{2}|Hans|Hant))?$/.test(directory));

  return locale ? [locale] : [];
}
