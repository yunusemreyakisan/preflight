import fs from "node:fs";
import path from "node:path";

import { ZodError } from "zod";

import {
  normalizePreflightConfigOverride,
  preflightConfigOverrideSchema,
  type PreflightConfigOverride
} from "./schema";
import { collectFieldSources } from "./object-helpers";
import { readTextFile } from "../files/read-text-file";
import type { ConfigWarning, FieldSource, Issue, Translator } from "../types";

const CONFIG_LAST_VERIFIED = "2027-01-01";

export interface LoadedConfigSuccess {
  ok: true;
  exists: boolean;
  config: PreflightConfigOverride;
  configPath: string;
  configDir: string;
  warnings: ConfigWarning[];
  fieldSources: Record<string, FieldSource>;
}

export interface LoadedConfigFailure {
  ok: false;
  exists: boolean;
  configPath: string;
  issue: Issue;
  warnings: ConfigWarning[];
}

export type LoadedConfigResult = LoadedConfigSuccess | LoadedConfigFailure;

function buildConfigurationIssue(
  translator: Translator,
  id: "CONFIG_002" | "CONFIG_003" | "CONFIG_004",
  details?: string[]
): Issue {
  return {
    id,
    title: translator.t(`issue.${id}.title`),
    guideline: "Preflight Configuration",
    severity: "high",
    category: "configuration",
    message: translator.t(`issue.${id}.message`),
    fix: translator.t(`issue.${id}.fix`),
    lastVerified: CONFIG_LAST_VERIFIED,
    details
  };
}

function formatZodDetails(error: ZodError): string[] {
  return error.issues.map((issue) => {
    const joinedPath = issue.path.length > 0 ? issue.path.join(".") : "(root)";
    return `${joinedPath}: ${issue.message}`;
  });
}

// null marks a value the user has not answered yet.
function removeNulls(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.filter((entry) => entry !== null).map(removeNulls);
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entry]) => entry !== null)
        .map(([key, entry]) => [key, removeNulls(entry)])
    );
  }

  return value;
}

export function resolveConfigPath(cwd: string, configPath?: string): string {
  return path.resolve(cwd, configPath ?? "preflight.config.json");
}

function localizeWarnings(warnings: ConfigWarning[], translator: Translator): ConfigWarning[] {
  const warningKeyByCode: Record<string, string> = {
    "legacy-flat-aliases": "config.warning.legacyFlatAliases",
    "legacy-nested-shape": "config.warning.legacyNestedShape"
  };

  return warnings.map((warning) => ({
    ...warning,
    message: translator.t(warningKeyByCode[warning.code] ?? "config.warning.legacyNestedShape")
  }));
}

export function loadConfigFromFile(options: {
  cwd?: string;
  configPath?: string;
  translator: Translator;
}): LoadedConfigResult {
  const cwd = options.cwd ?? process.cwd();
  const resolvedPath = resolveConfigPath(cwd, options.configPath);

  if (!fs.existsSync(resolvedPath)) {
    return {
      ok: true,
      exists: false,
      config: {},
      configPath: resolvedPath,
      configDir: path.dirname(resolvedPath),
      warnings: [],
      fieldSources: {}
    };
  }

  let rawContent: string;

  try {
    rawContent = readTextFile(resolvedPath);
  } catch (error) {
    return {
      ok: false,
      exists: true,
      configPath: resolvedPath,
      warnings: [],
      issue: buildConfigurationIssue(options.translator, "CONFIG_002", [
        error instanceof Error ? error.message : String(error)
      ])
    };
  }

  let parsedJson: unknown;

  try {
    parsedJson = JSON.parse(rawContent);
  } catch (error) {
    return {
      ok: false,
      exists: true,
      configPath: resolvedPath,
      warnings: [],
      issue: buildConfigurationIssue(options.translator, "CONFIG_003", [
        error instanceof Error ? error.message : String(error)
      ])
    };
  }

  const normalized = normalizePreflightConfigOverride(removeNulls(parsedJson));
  const localizedWarnings = localizeWarnings(normalized.warnings, options.translator);

  try {
    const config = preflightConfigOverrideSchema.parse(normalized.normalized);

    return {
      ok: true,
      exists: true,
      config,
      configPath: resolvedPath,
      configDir: path.dirname(resolvedPath),
      warnings: localizedWarnings,
      fieldSources: collectFieldSources(config, "config")
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        ok: false,
        exists: true,
        configPath: resolvedPath,
        warnings: localizedWarnings,
        issue: buildConfigurationIssue(
          options.translator,
          "CONFIG_004",
          formatZodDetails(error)
        )
      };
    }

    return {
      ok: false,
      exists: true,
      configPath: resolvedPath,
      warnings: localizedWarnings,
      issue: buildConfigurationIssue(options.translator, "CONFIG_004", [
        error instanceof Error ? error.message : String(error)
      ])
    };
  }
}
