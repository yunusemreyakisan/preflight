import { getGuidelineUrl } from "../rules/guideline-links";
import type {
  ReviewReadinessReport,
  RuleDefinition,
  RuleVersionMetadata,
  ScanResult
} from "../types";

export function formatJsonReport(result: ScanResult): string {
  return JSON.stringify(result, null, 2);
}

export function formatReviewReadinessJson(reviewReadiness: ReviewReadinessReport): string {
  return JSON.stringify(reviewReadiness, null, 2);
}

export function formatRulesJson(
  rules: RuleDefinition<any>[],
  metadata: RuleVersionMetadata
): string {
  return JSON.stringify(
    {
      metadata,
      rules: rules.map((rule) => ({
        id: rule.id,
        guideline: rule.guideline,
        guideline_url: getGuidelineUrl(rule.guideline),
        category: rule.category,
        severity: rule.severity,
        lastVerified: rule.lastVerified
      }))
    },
    null,
    2
  );
}
