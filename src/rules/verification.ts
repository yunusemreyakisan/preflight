import type { ScanInput } from "../scanner/build-scan-input";

interface RuleInputs {
  /** Each group needs at least one known field. The first is the one to suggest. */
  groups: string[][];
  /** Fields that only matter when the flag before them is true. */
  whenTrue?: Array<[flag: string, field: string]>;
}

const DESCRIPTION = ["metadata.description", "metadata.localizations"];
const LOGIN = ["appCapabilities.loginRequired", "review.demoAccountRequired"];

/**
 * The facts each rule needs before a pass means something. A rule passes when
 * its inputs are unknown, so that result is reported as not verified.
 */
export const RULE_INPUTS: Record<string, RuleInputs> = {
  REVIEWER_001: { groups: [LOGIN] },
  REVIEWER_002: { groups: [LOGIN] },
  REVIEWER_003: { groups: [["appCapabilities.loginRequired"]] },
  REVIEWER_004: { groups: [] },
  REVIEWER_005: {
    groups: [["appCapabilities.regionRestricted"], ["appCapabilities.vpnRequired"]]
  },
  COMPLETE_001: { groups: [["appCapabilities.placeholderContentPresent"]] },
  COMPLETE_002: { groups: [["appCapabilities.inaccessibleFeatures"]] },
  COMPLETE_003: {
    groups: [["appCapabilities.paywallPresent"]],
    whenTrue: [["appCapabilities.paywallPresent", "appCapabilities.paywallReachable"]]
  },
  COMPLETE_004: { groups: [["appCapabilities.brokenFlows"]] },
  COMPLETE_005: { groups: [["appCapabilities.onboardingRequiresExternalDependency"]] },
  COMPLETE_006: { groups: [["submission.deploymentTarget"]] },
  COMPLETE_007: { groups: [["submission.deploymentTarget"]] },
  META_001: { groups: [["metadata.screenshots"]] },
  META_002: { groups: [["metadata.screenshots"]] },
  META_003: { groups: [DESCRIPTION] },
  META_004: { groups: [["app.name", "metadata.localizations"]] },
  META_005: { groups: [["metadata.subtitle", "metadata.localizations"]] },
  META_006: { groups: [["metadata.keywords", "metadata.localizations"]] },
  META_007: { groups: [DESCRIPTION] },
  META_008: { groups: [["submission.primaryMarkets", "metadata.primaryMarkets"]] },
  PRIVACY_001: { groups: [["privacy.policyUrl", "privacy.policyReachable"]] },
  PRIVACY_002: { groups: [["privacy.nutritionLabelComplete"]] },
  PRIVACY_003: { groups: [["privacy.trackingUsed"]] },
  PRIVACY_004: { groups: [["privacy.requiredReasonApisDeclared"]] },
  PRIVACY_005: { groups: [["privacy.dataCollectionMatchesLabel"]] },
  PRIVACY_006: {
    groups: [["appCapabilities.accountCreationPresent"]],
    whenTrue: [
      ["appCapabilities.accountCreationPresent", "appCapabilities.accountDeletionPresent"]
    ]
  },
  PRIVACY_007: {
    groups: [["privacy.thirdPartyAiSharing"]],
    whenTrue: [["privacy.thirdPartyAiSharing", "privacy.thirdPartyAiConsentPresent"]]
  },
  IAP_001: { groups: [["business.hasIap"]] },
  IAP_002: {
    groups: [["business.hasIap"]],
    whenTrue: [["business.hasIap", "business.subscriptionTermsDisplayed"]]
  },
  IAP_003: { groups: [["business.externalPaymentLinksPresent"]] },
  IAP_004: {
    groups: [["business.hasIap"]],
    whenTrue: [["business.hasIap", "business.restorePurchasesPresent"]]
  },
  IAP_005: {
    groups: [["business.hasIap"]],
    whenTrue: [
      ["business.hasIap", "business.offersFreeTrial"],
      ["business.offersFreeTrial", "business.freeTrialTermsDisplayed"]
    ]
  },
  CONTENT_001: { groups: [["content.ageRatingDeclared"], ["content.ageRatingRecommended"]] },
  CONTENT_002: {
    groups: [["appCapabilities.ugcPresent"]],
    whenTrue: [["appCapabilities.ugcPresent", "content.ugcModerationDeclared"]]
  },
  CONTENT_003: { groups: [["content.ageRatingDeclared"]] }
};

export function getMissingFields(ruleId: string, input: ScanInput): string[] {
  const inputs = RULE_INPUTS[ruleId];

  if (!inputs) {
    return [];
  }

  return [
    ...inputs.groups
      .filter((group) => !group.some((field) => input.isFieldKnown(field)))
      .map(([suggested]) => suggested),
    ...(inputs.whenTrue ?? [])
      .filter(([flag, field]) => input.getFieldValue(flag) === true && input.isFieldUnknown(field))
      .map(([, field]) => field)
  ];
}
