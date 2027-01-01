import type { RuleDefinition } from "../../types";
import type { ScanInput } from "../../scanner/build-scan-input";

const LAST_VERIFIED = "2027-01-01";

export const privacyRules: RuleDefinition<ScanInput>[] = [
  {
    id: "PRIVACY_001",
    guideline: "5.1.1(i) Privacy Policies",
    category: "privacy",
    severity: "high",
    lastVerified: LAST_VERIFIED,
    titleKey: "issue.PRIVACY_001.title",
    messageKey: "issue.PRIVACY_001.message",
    fixKey: "issue.PRIVACY_001.fix",
    evaluate(input) {
      const hasKnownPolicySignal =
        input.isFieldKnown("privacy.policyUrl") || input.isFieldKnown("privacy.policyReachable");

      if (!hasKnownPolicySignal) {
        return { passed: true };
      }

      return !input.config.privacy.policyUrl || !input.config.privacy.policyReachable
        ? { passed: false }
        : { passed: true };
    }
  },
  {
    id: "PRIVACY_002",
    guideline: "5.1 Privacy",
    category: "privacy",
    severity: "high",
    lastVerified: LAST_VERIFIED,
    titleKey: "issue.PRIVACY_002.title",
    messageKey: "issue.PRIVACY_002.message",
    fixKey: "issue.PRIVACY_002.fix",
    evaluate(input) {
      return input.isFieldKnown("privacy.nutritionLabelComplete") &&
        !input.config.privacy.nutritionLabelComplete
        ? { passed: false }
        : { passed: true };
    }
  },
  {
    id: "PRIVACY_003",
    guideline: "5.1.2(i) Data Use and Sharing",
    category: "privacy",
    severity: "high",
    lastVerified: LAST_VERIFIED,
    titleKey: "issue.PRIVACY_003.title",
    messageKey: "issue.PRIVACY_003.message",
    fixKey: "issue.PRIVACY_003.fix",
    evaluate(input) {
      return input.config.privacy.trackingUsed &&
        !input.config.privacy.trackingUsageDescriptionPresent
        ? { passed: false }
        : { passed: true };
    }
  },
  {
    id: "PRIVACY_004",
    guideline: "5.1 Privacy",
    category: "privacy",
    severity: "high",
    lastVerified: LAST_VERIFIED,
    titleKey: "issue.PRIVACY_004.title",
    messageKey: "issue.PRIVACY_004.message",
    fixKey: "issue.PRIVACY_004.fix",
    evaluate(input) {
      return input.isFieldKnown("privacy.requiredReasonApisDeclared") &&
        !input.config.privacy.requiredReasonApisDeclared
        ? { passed: false }
        : { passed: true };
    }
  },
  {
    id: "PRIVACY_005",
    guideline: "5.1 Privacy",
    category: "privacy",
    severity: "medium",
    lastVerified: LAST_VERIFIED,
    titleKey: "issue.PRIVACY_005.title",
    messageKey: "issue.PRIVACY_005.message",
    fixKey: "issue.PRIVACY_005.fix",
    evaluate(input) {
      return input.isFieldKnown("privacy.dataCollectionMatchesLabel") &&
        !input.config.privacy.dataCollectionMatchesLabel
        ? { passed: false }
        : { passed: true };
    }
  },
  {
    id: "PRIVACY_006",
    guideline: "5.1.1(v) Account Sign-In",
    category: "privacy",
    severity: "high",
    lastVerified: LAST_VERIFIED,
    titleKey: "issue.PRIVACY_006.title",
    messageKey: "issue.PRIVACY_006.message",
    fixKey: "issue.PRIVACY_006.fix",
    evaluate(input) {
      return input.config.appCapabilities.accountCreationPresent &&
        input.isFieldExplicitlyFalse("appCapabilities.accountDeletionPresent")
        ? { passed: false }
        : { passed: true };
    }
  },
  {
    id: "PRIVACY_007",
    guideline: "5.1.2(i) Data Use and Sharing",
    category: "privacy",
    severity: "high",
    lastVerified: LAST_VERIFIED,
    titleKey: "issue.PRIVACY_007.title",
    messageKey: "issue.PRIVACY_007.message",
    fixKey: "issue.PRIVACY_007.fix",
    evaluate(input) {
      return input.config.privacy.thirdPartyAiSharing &&
        input.isFieldExplicitlyFalse("privacy.thirdPartyAiConsentPresent")
        ? { passed: false }
        : { passed: true };
    }
  }
];
