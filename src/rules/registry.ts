import { completenessRules } from "./completeness";
import { contentRules } from "./content";
import { createIssueFromRule, createPassedCheck, compareIssues } from "./helpers";
import { iapRules } from "./iap";
import { metadataRules } from "./metadata";
import { privacyRules } from "./privacy";
import { reviewerRules } from "./reviewer";
import { getMissingFields } from "./verification";
import type {
  Issue,
  PassedCheck,
  RuleDefinition,
  RuleVersionMetadata,
  Translator,
  UnverifiedCheck
} from "../types";
import type { ScanInput } from "../scanner/build-scan-input";

export const RULESET_METADATA: RuleVersionMetadata = {
  version: "2.1.0",
  lastVerified: "2027-01-01",
  remoteUpdatesAvailable: false
};

export const RULE_REGISTRY: RuleDefinition<ScanInput>[] = [
  ...reviewerRules,
  ...completenessRules,
  ...metadataRules,
  ...privacyRules,
  ...iapRules,
  ...contentRules
];

export interface RuleExecutionResult {
  blockingIssues: Issue[];
  warnings: Issue[];
  passedChecks: PassedCheck[];
  unverifiedChecks: UnverifiedCheck[];
}

export function evaluateRuleRegistry(
  input: ScanInput,
  translator: Translator
): RuleExecutionResult {
  const blockingIssues: Issue[] = [];
  const warnings: Issue[] = [];
  const passedChecks: PassedCheck[] = [];
  const unverifiedChecks: UnverifiedCheck[] = [];

  for (const rule of RULE_REGISTRY) {
    const result = rule.evaluate(input);

    if (result.passed) {
      passedChecks.push(createPassedCheck(rule, translator));
      const missingFields = getMissingFields(rule.id, input);

      if (missingFields.length > 0) {
        unverifiedChecks.push({
          id: rule.id,
          category: rule.category,
          missing_fields: missingFields
        });
      }

      continue;
    }

    const issue = createIssueFromRule(rule, result, translator);

    if (issue.severity === "high") {
      blockingIssues.push(issue);
    } else {
      warnings.push(issue);
    }
  }

  blockingIssues.sort(compareIssues);
  warnings.sort(compareIssues);
  passedChecks.sort((left, right) => left.id.localeCompare(right.id));

  return {
    blockingIssues,
    warnings,
    passedChecks,
    unverifiedChecks
  };
}

