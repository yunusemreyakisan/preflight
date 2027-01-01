import type {
  Issue,
  MissingInput,
  RuleCategory,
  ScanResult,
  Translator
} from "../types";
import type { Tone } from "./theme";

export interface Finding {
  id: string;
  title: string;
  action: string;
  tone: Extract<Tone, "warn" | "fail">;
  category: RuleCategory;
  issue?: Issue;
}

// A failed rule and a missing input can describe the same gap. The rule wins
// because it carries the guideline and the fix.
const MISSING_INPUT_BY_RULE: Record<string, string> = {
  REVIEWER_001: "review.demoAccount",
  REVIEWER_002: "review.demoAccount",
  REVIEWER_003: "review.loginInstructions",
  REVIEWER_004: "review.contact"
};

function fromIssue(issue: Issue, tone: Finding["tone"]): Finding {
  return {
    id: issue.id,
    title: issue.title,
    action: issue.fix,
    tone,
    category: issue.category,
    issue
  };
}

function fromMissingInput(input: MissingInput, translator: Translator): Finding {
  return {
    id: input.key,
    title: translator.t("output.report.missing", { label: input.label }),
    action: input.message,
    tone: "warn",
    category: input.category
  };
}

export function collectFindings(result: ScanResult, translator: Translator): Finding[] {
  const issues = [...result.blocking_issues, ...result.warnings];
  const covered = new Set(issues.map((issue) => MISSING_INPUT_BY_RULE[issue.id]));

  return [
    ...result.blocking_issues.map((issue) => fromIssue(issue, "fail")),
    ...result.warnings.map((issue) => fromIssue(issue, "warn")),
    ...result.missing_inputs
      .filter((input) => !covered.has(input.key))
      .map((input) => fromMissingInput(input, translator))
  ];
}

export function countCategoryChecks(
  category: RuleCategory,
  result: ScanResult
): { verified: number; total: number } {
  const count = (checks: Array<{ category: RuleCategory }>) =>
    checks.filter((check) => check.category === category).length;
  const total =
    count(result.passed_checks) + count(result.blocking_issues) + count(result.warnings);

  return { verified: total - count(result.unverified_checks), total };
}

export function getCategoryTone(
  category: RuleCategory,
  result: ScanResult,
  findings: Finding[]
): Tone {
  const matches = findings.filter((finding) => finding.category === category);

  if (matches.length > 0) {
    return matches.some((finding) => finding.tone === "fail") ? "fail" : "warn";
  }

  const { verified, total } = countCategoryChecks(category, result);
  return total > 0 && verified === total ? "ok" : "skip";
}
