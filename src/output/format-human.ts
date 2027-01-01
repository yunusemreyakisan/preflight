import fs from "node:fs";
import path from "node:path";

import { RULESET_METADATA } from "../rules/registry";
import type { CliUpdateInfo } from "../updates/check-for-cli-update";
import type {
  AppStoreConnectComparisonStatus,
  AppStoreConnectReport,
  BaselineComparison,
  HumanOutputMode,
  ReviewReadinessReport,
  RiskLevel,
  RuleCategory,
  RuleDefinition,
  ScanResult,
  Translator
} from "../types";
import { PREFLIGHT_VERSION } from "../version";
import {
  collectFindings,
  countCategoryChecks,
  getCategoryTone,
  type Finding
} from "./findings";
import { createTheme, wrapText, type Theme, type Tone } from "./theme";

interface HumanOutputOptions {
  plain?: boolean;
  outputMode?: HumanOutputMode;
  columns?: number;
}

const CATEGORY_ORDER: RuleCategory[] = [
  "reviewer-access",
  "app-completeness",
  "metadata",
  "privacy",
  "business-iap",
  "content"
];

const VERDICTS: Record<RiskLevel, { key: string; tone: Tone }> = {
  LOW: { key: "output.verdict.ready", tone: "ok" },
  MEDIUM: { key: "output.verdict.review", tone: "warn" },
  HIGH: { key: "output.verdict.block", tone: "fail" }
};

const COMPARISON_KEYS: Record<AppStoreConnectComparisonStatus, string> = {
  match: "output.appStoreConnect.status.match",
  mismatch: "output.appStoreConnect.status.mismatch",
  "remote-only": "output.appStoreConnect.status.remoteOnly",
  "local-only": "output.appStoreConnect.status.localOnly"
};

function renderHeader(theme: Theme, details: Array<string | undefined>): string {
  const suffix = details.filter(Boolean).join(" · ");

  return `  ${theme.style("brand", "preflight")} ${theme.style(
    "muted",
    PREFLIGHT_VERSION
  )}${suffix ? `   ${suffix}` : ""}`;
}

function renderSection(title: string, body: string[], theme: Theme): string[] {
  return body.length > 0 ? ["", `  ${theme.style("strong", title)}`, ...body] : [];
}

function renderFields(
  rows: Array<[label: string, value: string | undefined]>,
  theme: Theme
): string[] {
  const visible = rows.filter((row): row is [string, string] => Boolean(row[1]));
  const width = Math.max(0, ...visible.map(([label]) => label.length));

  return visible.map(
    ([label, value]) => `  ${theme.style("muted", label.padEnd(width))}  ${value}`
  );
}

function renderBullets(items: string[], theme: Theme): string[] {
  return items.flatMap((item) => {
    const [first, ...rest] = wrapText(item, 4, theme);
    return [`  ${theme.style("muted", "-")} ${first.trimStart()}`, ...rest];
  });
}

function displayPath(target: string, root: string): string {
  const relative = path.relative(root, target);
  return relative && !relative.startsWith("..") && !path.isAbsolute(relative)
    ? relative
    : target;
}

function getVerdict(result: ScanResult): { key: string; tone: Tone } {
  // "Ready" would overstate a scan that could not check everything.
  return result.risk_level === "LOW" && result.unverified_checks.length > 0
    ? { key: "output.verdict.noIssues", tone: "ok" }
    : VERDICTS[result.risk_level];
}

function summarizeChecks(
  result: ScanResult,
  findings: Finding[],
  translator: Translator
): string {
  const unverified = result.unverified_checks.length;
  const parts = [
    result.passed_checks.length === 0
      ? translator.t("output.report.notRun")
      : translator.t("output.report.passedCount", {
          count: result.passed_checks.length - unverified
        })
  ];

  if (unverified > 0) {
    parts.push(translator.t("output.report.unverifiedCount", { count: unverified }));
  }

  if (findings.length > 0) {
    parts.push(translator.t("output.report.toFixCount", { count: findings.length }));
  }

  return parts.join(" · ");
}

function collectFollowUps(result: ScanResult): string[] {
  const steps = result.next_steps
    .filter(
      (step) =>
        step.kind === "app-store-connect-followup" ||
        step.kind === "config-followup" ||
        step.kind === "verification-followup"
    )
    .map((step) => `${step.title}: ${step.detail}`);

  return [...steps, ...result.discovery.warnings];
}

function countDrift(report: AppStoreConnectReport): {
  values: number;
  screenshots: number;
  iaps: number;
} {
  const { summary } = report;

  return {
    values:
      summary.value_mismatches + summary.value_remote_only + summary.value_local_only,
    screenshots:
      summary.screenshot_mismatches +
      summary.screenshot_remote_only +
      summary.screenshot_local_only,
    iaps: summary.iap_mismatches + summary.iap_remote_only + summary.iap_local_only
  };
}

function getAppStoreConnectTone(report: AppStoreConnectReport): Tone {
  if (report.status === "skipped") {
    return "skip";
  }

  const drift = countDrift(report);
  const hasDrift = drift.values + drift.screenshots + drift.iaps > 0;

  return report.status === "connected" && !hasDrift && report.warnings.length === 0
    ? "ok"
    : "warn";
}

function renderFinding(
  finding: Finding,
  result: ScanResult,
  translator: Translator,
  theme: Theme,
  verbose: boolean
): string[] {
  const lines = [
    `  ${theme.symbol(finding.tone)} ${finding.title}  ${theme.style("muted", finding.id)}`,
    ...wrapText(finding.action, 4, theme, "muted")
  ];

  // Rule details name the exact values at fault, so they are always shown.
  finding.issue?.details?.forEach((detail) =>
    lines.push(...wrapText(`- ${detail}`, 4, theme))
  );

  if (finding.issue?.guideline_url) {
    lines.push(`    ${theme.style("muted", finding.issue.guideline_url)}`);
  }

  if (!verbose) {
    return lines;
  }

  if (finding.issue) {
    lines.push(
      ...wrapText(finding.issue.message, 4, theme),
      `    ${theme.style("muted", translator.t("output.issue.guideline"))} ${finding.issue.guideline}`
    );
  }

  const step = result.next_steps.find(
    (candidate) =>
      candidate.id === `issue-fix:${finding.id}` ||
      candidate.id === `missing-input:${finding.id}`
  );

  // The suggested review notes have their own section.
  if (step?.suggested_value && finding.id !== "review.notes") {
    lines.push(
      `    ${theme.style("muted", translator.t("output.nextSteps.suggestedValue"))}`,
      ...step.suggested_value.split("\n").map((line) => `      ${line}`)
    );
  }

  return lines;
}

function renderStatusStrip(
  result: ScanResult,
  findings: Finding[],
  translator: Translator,
  theme: Theme
): string[] {
  const items: Array<{ tone: Tone; label: string }> = CATEGORY_ORDER.map((category) => {
    const { verified, total } = countCategoryChecks(category, result);
    const label = translator.t(`category.${category}`);

    return {
      tone: getCategoryTone(category, result, findings),
      label: verified === total ? label : `${label} ${verified}/${total}`
    };
  });

  items.push({
    tone: getAppStoreConnectTone(result.app_store_connect),
    label: "App Store Connect"
  });

  const symbolWidth = theme.mode === "plain" ? 4 : 1;
  const columnWidth = Math.max(...items.map(({ label }) => label.length)) + symbolWidth + 4;
  const columns = Math.max(1, Math.min(3, Math.floor((theme.width - 2) / columnWidth)));
  const lines: string[] = [];

  for (let index = 0; index < items.length; index += columns) {
    const cells = items.slice(index, index + columns).map(({ tone, label }) => {
      const symbol = theme.symbol(tone);
      const padding = theme.mode === "plain" ? " ".repeat(symbolWidth - symbol.length) : "";
      const text = tone === "skip" ? theme.style("muted", label) : label;
      return `${symbol}${padding} ${text}${" ".repeat(
        Math.max(0, columnWidth - symbolWidth - 1 - label.length)
      )}`;
    });
    lines.push(`  ${cells.join("")}`.trimEnd());
  }

  return lines;
}

function renderUnverified(
  result: ScanResult,
  translator: Translator,
  theme: Theme
): string[] {
  const rows = CATEGORY_ORDER.flatMap((category) => {
    const fields = new Set(
      result.unverified_checks
        .filter((check) => check.category === category)
        .flatMap((check) => check.missing_fields)
    );

    return fields.size > 0
      ? [
          `  ${theme.style("muted", translator.t(`category.${category}`))}`,
          ...[...fields].map((field) => `    ${field}`)
        ]
      : [];
  });

  return renderSection(translator.t("output.report.unverified"), rows, theme);
}

function getBaselineRows(
  baseline: BaselineComparison,
  translator: Translator
): Array<[label: string, value: string]> {
  const rows: Array<[key: string, values: string[]]> = [
    ["blockingIssuesNew", baseline.blocking_issues.new_ids],
    ["blockingIssuesResolved", baseline.blocking_issues.resolved_ids],
    ["warningsNew", baseline.warnings.new_ids],
    ["warningsResolved", baseline.warnings.resolved_ids],
    ["missingInputsNew", baseline.missing_inputs.new_keys],
    ["missingInputsResolved", baseline.missing_inputs.resolved_keys]
  ];

  return rows
    .filter(([, values]) => values.length > 0)
    .map(([key, values]) => [translator.t(`output.baseline.${key}`), values.join(", ")]);
}

function renderBaseline(
  baseline: BaselineComparison,
  translator: Translator,
  theme: Theme,
  verbose: boolean
): string[] {
  const title = `${translator.t("output.baseline.title")}  ${translator.t(
    "output.baseline.summaryLine",
    {
      newCount: baseline.summary.new_items,
      resolvedCount: baseline.summary.resolved_items
    }
  )}`;
  const rows = getBaselineRows(baseline, translator);

  if (verbose) {
    rows.push([translator.t("output.baseline.comparedAgainst"), baseline.path]);

    if (baseline.baseline_scanned_at) {
      rows.push([translator.t("output.baseline.scannedAt"), baseline.baseline_scanned_at]);
    }
  }

  return ["", `  ${theme.style("strong", title)}`, ...renderFields(rows, theme)];
}

function renderReadinessItems(
  report: ReviewReadinessReport,
  translator: Translator,
  theme: Theme
): string[] {
  return report.items.map((item) => {
    const source = item.source
      ? `  ${theme.style("muted", translator.t(`output.source.${item.source}`))}`
      : "";
    const value = item.value ? `: ${item.value}` : "";
    return `  ${theme.symbol(item.status === "pass" ? "ok" : "fail")} ${item.label}${value}${source}`;
  });
}

function renderSuggestedNotes(
  report: ReviewReadinessReport,
  translator: Translator,
  theme: Theme
): string[] {
  if (!report.suggestedReviewNotes) {
    return [];
  }

  return renderSection(
    translator.t("output.reviewerPack.generatedTemplate"),
    [
      ...wrapText(translator.t("output.reviewerPack.copyInstruction"), 2, theme, "muted"),
      "",
      // Unindented so the block can be copied as is.
      report.suggestedReviewNotes
    ],
    theme
  );
}

function renderDiscovery(
  result: ScanResult,
  translator: Translator,
  theme: Theme
): string[] {
  const { discovery } = result;
  const relative = (target: string) => displayPath(target, discovery.project_root);

  return [
    ...renderSection(
      translator.t("output.discovery.title"),
      renderFields(
        [
          [translator.t("output.discovery.projectRoot"), discovery.project_root],
          [
            translator.t("output.discovery.iosRoot"),
            discovery.ios_root ? relative(discovery.ios_root) : undefined
          ],
          [
            translator.t("output.configPath"),
            fs.existsSync(result.config_path) ? relative(result.config_path) : undefined
          ],
          [translator.t("output.scannedAt"), result.scanned_at]
        ],
        theme
      ),
      theme
    ),
    ...renderSection(
      translator.t("output.discovery.sources"),
      renderBullets(discovery.sources.map(relative), theme),
      theme
    ),
    ...renderSection(
      translator.t("output.discovery.evidence"),
      discovery.evidence.flatMap((entry) => [
        `  ${entry.key}${entry.value ? ` = ${entry.value}` : ""}`,
        `    ${theme.style(
          "muted",
          `${relative(entry.source)}${entry.detail ? ` (${entry.detail})` : ""}`
        )}`
      ]),
      theme
    )
  ];
}

function renderAppStoreConnect(
  report: AppStoreConnectReport,
  translator: Translator,
  theme: Theme
): string[] {
  const t = (key: string) => translator.t(`output.appStoreConnect.${key}`);
  const yesNo = (value: boolean | undefined) =>
    value === undefined ? undefined : translator.t(value ? "output.yes" : "output.no");
  const comparisonTone = (status: AppStoreConnectComparisonStatus): Tone =>
    status === "match" ? "ok" : "warn";
  const drift = countDrift(report);
  const version = [
    report.version_string,
    report.version_state ? `[${report.version_state}]` : undefined,
    report.version_source ? t(`versionSource.${report.version_source}`) : undefined
  ]
    .filter(Boolean)
    .join(" ");

  const overview = [
    ...renderFields(
      [
        [t("connection"), t(`connection.${report.status}`)],
        [t("bundleId"), report.bundle_id],
        [t("appId"), report.app_id],
        [t("version"), version],
        [t("territories"), report.available_territories.join(", ")],
        [t("appPriceSchedule"), yesNo(report.has_app_price_schedule)],
        [
          t("reviewAttachments"),
          report.review_attachment_count === undefined
            ? undefined
            : String(report.review_attachment_count)
        ],
        [
          t("summary"),
          report.status === "connected"
            ? [
                `${drift.values} ${t("summary.values")}`,
                `${drift.screenshots} ${t("summary.screenshots")}`,
                `${drift.iaps} ${t("summary.iaps")}`
              ].join(" · ")
            : undefined
        ],
        [t("missingEnv"), report.missing_env.join(", ")]
      ],
      theme
    ),
    ...renderBullets([...report.warnings, ...report.notes], theme)
  ];

  const values = report.value_checks.flatMap((check) => [
    `  ${theme.symbol(comparisonTone(check.status))} ${check.label}: ${translator.t(COMPARISON_KEYS[check.status])}`,
    ...(check.local_value
      ? wrapText(`local   ${check.local_value}`, 4, theme, "muted")
      : []),
    ...(check.remote_value
      ? wrapText(`remote  ${check.remote_value}`, 4, theme, "muted")
      : [])
  ]);

  const screenshots = report.screenshot_checks.map(
    (check) =>
      `  ${theme.symbol(comparisonTone(check.status))} ${check.locale} / ${check.device_type}: ${check.local_count} local, ${check.remote_count} remote`
  );

  const iaps = report.iap_checks.flatMap((check) => {
    const state = check.remote_state ? ` [${check.remote_state}]` : "";
    const lines = [
      `  ${theme.symbol(comparisonTone(check.status))} ${check.product_id}: ${translator.t(COMPARISON_KEYS[check.status])}`
    ];

    if (check.local_display_name || check.remote_display_name || check.remote_state) {
      lines.push(
        ...wrapText(
          [
            `local   ${check.local_display_name ?? "-"}`,
            `remote  ${check.remote_display_name ?? "-"}${state}`,
            `${t("priceSchedule")}: ${yesNo(check.has_price_schedule) ?? "-"}`
          ].join("\n"),
          4,
          theme,
          "muted"
        )
      );
    }

    return lines;
  });

  return [
    ...renderSection("App Store Connect", overview, theme),
    ...renderSection(t("valueChecks"), values, theme),
    ...renderSection(t("screenshotChecks"), screenshots, theme),
    ...renderSection(t("iapChecks"), iaps, theme)
  ];
}

function formatCiScanReport(result: ScanResult, translator: Translator): string {
  const theme = createTheme({ outputMode: "plain" });
  const findings = collectFindings(result, translator);
  const lines = [
    `${result.risk_level} (${result.risk_score}/100) ${translator.t(getVerdict(result).key)}`,
    summarizeChecks(result, findings, translator),
    ...findings.flatMap((finding) => [
      `${theme.symbol(finding.tone)} ${finding.id} ${finding.title}: ${finding.action}`,
      ...(finding.issue?.details ?? []).map((detail) => `  - ${detail}`)
    ]),
    ...collectFollowUps(result).map((note) => `NOTE ${note}`),
    `App Store Connect: ${translator.t(
      `output.appStoreConnect.connection.${result.app_store_connect.status}`
    )}`
  ];

  if (result.baseline) {
    lines.push(
      `${translator.t("output.baseline.title")}: ${translator.t("output.baseline.summaryLine", {
        newCount: result.baseline.summary.new_items,
        resolvedCount: result.baseline.summary.resolved_items
      })}`,
      ...getBaselineRows(result.baseline, translator).map(
        ([label, value]) => `${label}: ${value}`
      )
    );
  }

  return lines.join("\n");
}

export function formatHumanScanReport(
  result: ScanResult,
  translator: Translator,
  options: HumanOutputOptions & { ci?: boolean; verbose?: boolean } = {}
): string {
  if (options.ci) {
    return formatCiScanReport(result, translator);
  }

  const theme = createTheme(options);
  const verbose = options.verbose ?? false;
  const findings = collectFindings(result, translator);
  const verdict = getVerdict(result);
  const appName = result.discovery.evidence
    .filter((entry) => entry.key === "app.name")
    .at(-1)?.value;
  const projectType =
    result.discovery.project_type === "unknown"
      ? undefined
      : translator.t(`projectType.${result.discovery.project_type}`);

  const lines = [
    renderHeader(theme, [appName, projectType]),
    "",
    `  ${theme.symbol(verdict.tone)} ${theme.style(
      "strong",
      theme.style(verdict.tone, translator.t(verdict.key))
    )}   ${translator.t("output.report.risk", { score: result.risk_score })}`,
    ...wrapText(summarizeChecks(result, findings, translator), 4, theme, "muted")
  ];

  if (findings.length > 0) {
    lines.push("", `  ${theme.style("strong", translator.t("output.report.toFix"))}`);
    findings.forEach((finding, index) => {
      if (verbose && index > 0) {
        lines.push("");
      }
      lines.push(...renderFinding(finding, result, translator, theme, verbose));
    });
  }

  lines.push(
    ...renderSection(
      translator.t("output.report.followUps"),
      renderBullets(collectFollowUps(result), theme),
      theme
    )
  );

  if (result.baseline) {
    lines.push(...renderBaseline(result.baseline, translator, theme, verbose));
  }

  // With no evaluated rules every entry would read "skipped".
  if (result.passed_checks.length > 0) {
    lines.push("", ...renderStatusStrip(result, findings, translator, theme));
  }

  if (!verbose) {
    lines.push("", ...wrapText(translator.t("output.report.verboseHint"), 2, theme, "muted"));
    return lines.join("\n");
  }

  lines.push(
    ...renderUnverified(result, translator, theme),
    ...renderSection(
      translator.t("output.reviewerPack.title"),
      renderReadinessItems(result.review_readiness, translator, theme),
      theme
    ),
    ...renderSuggestedNotes(result.review_readiness, translator, theme),
    ...renderDiscovery(result, translator, theme),
    ...renderAppStoreConnect(result.app_store_connect, translator, theme),
    "",
    ...wrapText(result.rule_coverage_note, 2, theme, "muted")
  );

  return lines.join("\n");
}

export function formatScanUpdateNotice(
  update: CliUpdateInfo,
  translator: Translator,
  options: HumanOutputOptions & { ci?: boolean } = {}
): string {
  const title = translator.t("output.updateAvailable.title");
  const detail = translator.t("output.updateAvailable.detail", {
    currentVersion: update.currentVersion,
    latestVersion: update.latestVersion
  });
  const commandLabel = translator.t("output.updateAvailable.commandLabel");

  if (options.ci) {
    return `${title}: ${detail}\n${commandLabel}: ${update.updateCommand}`;
  }

  const theme = createTheme(options);

  return [
    `  ${theme.style("strong", title)}`,
    ...wrapText(detail, 2, theme),
    `  ${theme.style("muted", commandLabel)} ${update.updateCommand}`
  ].join("\n");
}

export function formatHumanReviewReadiness(
  reviewReadiness: ReviewReadinessReport,
  translator: Translator,
  options: HumanOutputOptions = {}
): string {
  const theme = createTheme(options);
  const complete = reviewReadiness.status === "complete";
  const tone: Tone = complete ? "ok" : "fail";

  return [
    renderHeader(theme, []),
    "",
    `  ${theme.symbol(tone)} ${theme.style(
      tone,
      translator.t(
        complete ? "output.reviewerPack.complete" : "output.reviewerPack.incomplete"
      )
    )}`,
    "",
    ...renderReadinessItems(reviewReadiness, translator, theme),
    ...renderSection(
      translator.t("output.reviewerPack.notes"),
      renderBullets(reviewReadiness.notes, theme),
      theme
    ),
    ...renderSuggestedNotes(reviewReadiness, translator, theme)
  ].join("\n");
}

export function formatRulesTable(
  rules: RuleDefinition<any>[],
  translator: Translator,
  options: HumanOutputOptions & { includeMetadata?: boolean } = {}
): string {
  const theme = createTheme(options);
  const idWidth = Math.max(0, ...rules.map((rule) => rule.id.length));
  const severityWidth = Math.max(
    0,
    ...rules.map((rule) => translator.t(`severity.${rule.severity}`).length)
  );
  const lines = [
    renderHeader(theme, [translator.t("output.rule.total", { count: rules.length })])
  ];

  if (options.includeMetadata) {
    lines.push(
      "",
      ...renderFields(
        [
          [translator.t("output.rule.version"), RULESET_METADATA.version],
          [translator.t("output.rule.lastVerified"), RULESET_METADATA.lastVerified]
        ],
        theme
      ),
      ...wrapText(translator.t("output.rule.remoteDeferred"), 2, theme, "muted")
    );
  }

  new Set(rules.map((rule) => rule.category)).forEach((category) => {
    lines.push(
      ...renderSection(
        translator.t(`category.${category}`),
        rules
          .filter((rule) => rule.category === category)
          .flatMap((rule) => {
            const severity = translator.t(`severity.${rule.severity}`);
            const severityTone: Tone =
              rule.severity === "high" ? "fail" : rule.severity === "medium" ? "warn" : "skip";
            return [
              `  ${rule.id.padEnd(idWidth)}  ${theme.style(
                severityTone,
                severity.padEnd(severityWidth)
              )}  ${translator.t(rule.titleKey)}`,
              `  ${" ".repeat(idWidth + severityWidth + 4)}${theme.style("muted", rule.guideline)}`
            ];
          }),
        theme
      )
    );
  });

  return lines.join("\n");
}
