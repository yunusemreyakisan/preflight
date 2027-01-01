/**
 * Every value starts as null, which means "not answered". Example values would
 * be read as facts and make unchecked rules look verified.
 */
export function createInitConfigTemplate(): string {
  const config = {
    submission: {
      primaryMarkets: null
    },
    appCapabilities: {
      loginRequired: null,
      accountCreationPresent: null,
      accountDeletionPresent: null,
      paywallPresent: null,
      paywallReachable: null,
      placeholderContentPresent: null,
      inaccessibleFeatures: null,
      brokenFlows: null,
      onboardingRequiresExternalDependency: null,
      regionRestricted: null,
      regionRestrictionNotes: null,
      vpnRequired: null,
      ugcPresent: null
    },
    review: {
      demoAccount: {
        username: null,
        password: null
      },
      contact: {
        name: null,
        email: null
      },
      notes: null,
      loginInstructions: null
    },
    metadata: {
      subtitle: null,
      description: null,
      keywords: null
    },
    privacy: {
      policyUrl: null,
      nutritionLabelComplete: null,
      dataCollectionMatchesLabel: null,
      requiredReasonApisDeclared: null,
      trackingUsed: null,
      thirdPartyAiSharing: null,
      thirdPartyAiConsentPresent: null
    },
    business: {
      hasIap: null,
      subscriptionTermsDisplayed: null,
      restorePurchasesPresent: null,
      offersFreeTrial: null,
      freeTrialTermsDisplayed: null,
      externalPaymentLinksPresent: null
    },
    content: {
      ageRatingDeclared: null,
      ageRatingRecommended: null,
      ugcModerationDeclared: null
    }
  };

  return `${JSON.stringify(config, null, 2)}\n`;
}
