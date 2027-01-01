export interface AppTarget {
  name: string;
  /** Build settings of the app target's release configuration. */
  settings: string;
  /** Project-wide release settings that the target inherits. */
  inheritedSettings: string;
}

const APP_PRODUCT_TYPE = /productType = "com\.apple\.product-type\.application";/;
const OTHER_PLATFORM_SDK = /SDKROOT = "?(macosx|watchos|appletvos|xros)/;

function parseObjects(content: string): Map<string, string> {
  const objects = new Map<string, string>();
  const pattern = /^\t\t(\w+)(?: \/\*.*?\*\/)? = \{\r?\n([\s\S]*?)^\t\t\};/gm;

  for (const [, id, body] of content.matchAll(pattern)) {
    objects.set(id, body);
  }

  return objects;
}

function readReleaseSettings(owner: string, objects: Map<string, string>): string {
  const listId = owner.match(/buildConfigurationList = (\w+)/)?.[1];
  const list = (listId && objects.get(listId)) || "";
  const ids = list.match(/buildConfigurations = \(([\s\S]*?)\);/)?.[1] ?? "";
  const configurations = [...ids.matchAll(/^\s*(\w+)/gm)]
    .map(([, id]) => objects.get(id))
    .filter((body): body is string => Boolean(body));

  return (
    configurations.find((body) => /^\t\t\tname = "?Release"?;/m.test(body)) ??
    configurations[0] ??
    ""
  );
}

/** Finds the iOS app target so extension, widget, and test targets are ignored. */
export function findAppTarget(pbxproj: string): AppTarget | undefined {
  const objects = parseObjects(pbxproj);
  const bodies = [...objects.values()];
  const project = bodies.find((body) => body.includes("isa = PBXProject;"));
  const inheritedSettings = project ? readReleaseSettings(project, objects) : "";

  return bodies
    .filter((body) => body.includes("isa = PBXNativeTarget;") && APP_PRODUCT_TYPE.test(body))
    .map((body) => ({
      name: (body.match(/^\t\t\tname = (.+);/m)?.[1] ?? "").replace(/^"(.*)"$/, "$1"),
      settings: readReleaseSettings(body, objects),
      inheritedSettings
    }))
    .find((target) => target.settings && !OTHER_PLATFORM_SDK.test(target.settings));
}

/** Expands the target name. Values with other variables can't be resolved from files. */
export function resolveBuildVariables(
  value: string | undefined,
  variables: Record<string, string | undefined>
): string | undefined {
  const resolved = value?.replace(
    /\$[({](\w+)[)}]/g,
    (match, name: string) => variables[name] ?? match
  );

  return resolved && !/\$[({]/.test(resolved) ? resolved : undefined;
}
