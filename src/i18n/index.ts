import {
  SUPPORTED_LOCALES,
  type SupportedLocale,
  type TranslationVars,
  type Translator
} from "../types";

type MessageCatalog = Record<string, string>;

const englishMessages: MessageCatalog = {
  "language.en": "English",
  "language.tr": "Turkish",
  "language.de": "German",
  "language.fr": "French",
  "language.es": "Spanish",
  "language.it": "Italian",
  "language.pt-BR": "Brazilian Portuguese",
  "language.ja": "Japanese",
  "language.ko": "Korean",
  "language.zh-CN": "Simplified Chinese",

  "cli.description": "CI-grade App Store submission risk engine.",
  "cli.option.lang": "Output language",
  "cli.option.version": "Output the current version",
  "cli.option.config": "Path to an optional preflight override file",
  "cli.option.ci": "Emit concise CI-oriented output",
  "cli.option.json": "Emit JSON output",
  "cli.option.baseline": "Compare against a previous JSON scan report",
  "cli.option.annotations": "Emit workflow annotations (supported: github)",
  "cli.option.skipAppStoreConnect": "Skip App Store Connect API checks",
  "cli.option.plain": "Disable branded terminal formatting",
  "cli.option.strict": "Treat medium risk as a blocking failure",
  "cli.option.verbose": "Show evidence, suggested values, and full App Store Connect details",
  "cli.option.force": "Overwrite the target file if it already exists",
  "cli.option.output": "Output path for the generated override file",
  "cli.error.unexpected": "Preflight failed: {message}",
  "cli.error.baselineNotFound": "Baseline report was not found at `{path}`.",
  "cli.error.baselineUnreadable": "Baseline report could not be read from `{path}`.",
  "cli.error.baselineInvalidJson": "Baseline report at `{path}` is not valid JSON.",
  "cli.error.baselineInvalidShape":
    "Baseline report at `{path}` is not a valid Preflight JSON scan report.",
  "cli.error.annotationsUnsupported":
    "Unsupported annotations target `{target}`. Supported targets: github.",
  "cli.error.langFallback":
    "Unsupported language `{requested}`. Falling back to English.",

  "command.scan.description":
    "Run an auto-discovery-first submission risk scan with optional App Store Connect checks.",
  "command.rules.description": "List bundled active rules.",
  "command.rules.option.update":
    "Show bundled rule metadata and explain local update status.",
  "command.init.description": "Create an optional preflight override template.",

  "output.scan.title": "PREFLIGHT SCAN RESULTS",
  "output.reviewerPack.title": "Review readiness",
  "output.rules.title": "ACTIVE RULES",
  "output.riskLevel": "Risk Level",
  "output.riskScore": "Risk Score",
  "output.likelyReject": "Likely Reject",
  "output.primaryReason": "Primary Reason",
  "output.blockingIssues": "Blocking Issues",
  "output.warnings": "Warnings",
  "output.passed": "Passed",
  "output.none": "None",
  "output.configPath": "Override Config",
  "output.scannedAt": "Scanned At",
  "output.reviewerPack.status": "Review Readiness",
  "output.reviewerPack.missing": "Missing",
  "output.reviewerPack.notes": "Notes",
  "output.reviewerPack.generatedTemplate": "Suggested Review Notes",
  "output.reviewerPack.copyInstruction":
    "Review this before pasting into App Store Connect -> Review Notes",
  "output.reviewerPack.complete": "REVIEW READINESS IS COMPLETE",
  "output.reviewerPack.incomplete": "REVIEW READINESS IS INCOMPLETE",
  "output.configWarnings": "Config Warnings",
  "output.yes": "YES",
  "output.no": "NO",
  "output.complete": "COMPLETE",
  "output.incomplete": "INCOMPLETE",
  "output.brand.tagline": "App Store submission risk engine",
  "output.surface.title": "Submission Surface",
  "output.surface.reviewerPack": "Review Readiness",
  "output.surface.appStoreConnect": "App Store Connect",
  "output.surface.discovery": "Project Discovery",
  "output.surface.missingInputs": "Missing Human Inputs",
  "output.surface.config": "Config Health",
  "output.discovery.title": "Project Discovery",
  "output.discovery.projectType": "Project Type",
  "output.discovery.projectRoot": "Project Root",
  "output.discovery.iosRoot": "iOS Root",
  "output.discovery.sources": "Detected Sources",
  "output.discovery.evidence": "Discovery Evidence",
  "output.discovery.warnings": "Discovery Warnings",
  "output.missingInputs.title": "Missing Human Inputs",
  "output.baseline.title": "Baseline Diff",
  "output.baseline.comparedAgainst": "Compared Against",
  "output.baseline.scannedAt": "Baseline Scanned At",
  "output.baseline.new": "New Findings",
  "output.baseline.resolved": "Resolved Findings",
  "output.baseline.summaryLine": "{newCount} new / {resolvedCount} resolved",
  "output.baseline.noChanges":
    "No blocking issues, warnings, or missing inputs changed versus the baseline.",
  "output.baseline.blockingIssuesNew": "New Blocking Issues",
  "output.baseline.blockingIssuesResolved": "Resolved Blocking Issues",
  "output.baseline.warningsNew": "New Warnings",
  "output.baseline.warningsResolved": "Resolved Warnings",
  "output.baseline.missingInputsNew": "New Missing Inputs",
  "output.baseline.missingInputsResolved": "Resolved Missing Inputs",
  "output.source.config": "user-provided",
  "output.source.discovered": "detected",
  "output.source.app-store-connect": "App Store Connect",
  "output.source.default": "default",
  "output.source.missing": "missing",
  "output.appStoreConnect.title": "APP STORE CONNECT",
  "output.appStoreConnect.statusLabel": "App Store Connect",
  "output.appStoreConnect.connection": "Connection",
  "output.appStoreConnect.connection.connected": "CONNECTED",
  "output.appStoreConnect.connection.skipped": "SKIPPED",
  "output.appStoreConnect.connection.unavailable": "UNAVAILABLE",
  "output.appStoreConnect.appId": "App ID",
  "output.appStoreConnect.bundleId": "Bundle ID",
  "output.appStoreConnect.version": "Target Version",
  "output.appStoreConnect.versionSource.editable": "editable",
  "output.appStoreConnect.versionSource.latest-live": "latest live",
  "output.appStoreConnect.versionSource.latest-any": "latest available",
  "output.appStoreConnect.territories": "Available Territories",
  "output.appStoreConnect.appPriceSchedule": "App Price Schedule",
  "output.appStoreConnect.reviewAttachments": "Review Attachments",
  "output.appStoreConnect.summary": "Drift Summary",
  "output.appStoreConnect.summary.values": "value drifts",
  "output.appStoreConnect.summary.screenshots": "screenshot drifts",
  "output.appStoreConnect.summary.iaps": "IAP drifts",
  "output.appStoreConnect.valueChecks": "Value Checks",
  "output.appStoreConnect.screenshotChecks": "Screenshot Checks",
  "output.appStoreConnect.iapChecks": "IAP Checks",
  "output.appStoreConnect.warnings": "Warnings",
  "output.appStoreConnect.notes": "Notes",
  "output.appStoreConnect.missingEnv": "Missing Environment",
  "output.appStoreConnect.priceSchedule": "Price Schedule",
  "output.appStoreConnect.status.match": "MATCH",
  "output.appStoreConnect.status.mismatch": "MISMATCH",
  "output.appStoreConnect.status.remoteOnly": "REMOTE ONLY",
  "output.appStoreConnect.status.localOnly": "LOCAL ONLY",
  "output.report.risk": "risk {score}/100",
  "output.report.notRun": "Checks did not run",
  "output.report.toFixCount": "{count} to fix",
  "output.report.toFix": "To fix",
  "output.report.missing": "Missing: {label}",
  "output.report.followUps": "Next steps",
  "output.report.verboseHint": "Run with --verbose for evidence and suggested review notes.",
  "output.report.passedCount":
    "{count} passed",
  "output.report.unverifiedCount":
    "{count} not verified",
  "output.report.unverified":
    "Not verified (values to set in the config file)",
  "output.verdict.noIssues":
    "NO ISSUES FOUND",
  "nextStep.verify.title":
    "Verify {count} more checks",
  "nextStep.verify.init":
    "Run `npx @yakisan/preflight init` to create `{file}`, then fill in what Preflight could not find.",
  "nextStep.verify.fill":
    "Fill in the missing values in `{file}`. Run with `--verbose` to list them.",
  "output.init.fillHint":
    "Replace each `null` with your answer, using `[]` for an empty list, then run the scan again.",
  "output.verdict": "Verdict",
  "output.verdict.ready": "READY TO SUBMIT",
  "output.verdict.review": "REVIEW BEFORE SUBMIT",
  "output.verdict.block": "BLOCK THIS SUBMISSION",
  "output.issue.guideline": "Guideline",
  "output.issue.fix": "Fix",
  "output.issue.details": "Details",
  "output.coverageNote":
    "Preflight covers {ruleCount} deterministic rules. It does not evaluate content policy, design quality, or human-judgment guideline interpretations.",
  "output.passedCheckTitle": "Passed check: {id}",
  "output.issuesNone": "No blocking issues or warnings were found.",
  "output.nextSteps": "Next Steps",
  "output.nextSteps.none": "No follow-up actions are currently suggested.",
  "output.nextSteps.relatedIssues": "Related Issues",
  "output.nextSteps.paths": "Config Paths",
  "output.nextSteps.suggestedValue": "Suggested Value",
  "output.nextSteps.more": "...and {count} more suggested steps.",
  "output.nextSteps.priority.now": "NOW",
  "output.nextSteps.priority.soon": "SOON",
  "output.nextSteps.priority.later": "LATER",
  "output.updateAvailable.title": "Update Available",
  "output.updateAvailable.detail":
    "Preflight {latestVersion} is available. You're running {currentVersion}.",
  "output.updateAvailable.commandLabel": "Update with",
  "output.rule.version": "Bundled Rule Version",
  "output.rule.lastVerified": "Last Verified",
  "output.rule.remoteDeferred":
    "Remote rule sync is a post-MVP feature. This command reports bundled metadata only.",
  "output.rule.total": "{count} bundled rules",
  "output.rule.column.id": "ID",
  "output.rule.column.category": "Category",
  "output.rule.column.severity": "Severity",
  "output.rule.column.guideline": "Guideline",
  "output.rule.column.lastVerified": "Last Verified",
  "output.init.created": "Created optional override template `{path}`.",
  "output.init.exists":
    "Refusing to overwrite `{path}`. Re-run with `--force` to replace it.",
  "output.init.gitignoreHint":
    "Add `preflight.config.json` to `.gitignore` if you store real reviewer credentials.",
  "template.init.appName": "Example App",
  "template.init.loginInstructions":
    "1. Open app\n2. Tap Sign In\n3. Use the reviewer account above\n4. Open Settings -> Upgrade to review the paywall",
  "template.init.subtitle": "Release safety",
  "template.init.description":
    "Prevent avoidable App Store review issues before submission.",
  "nextStep.complete.title": "Complete {label}",
  "nextStep.issueFix.title": "Resolve {issueId}",
  "nextStep.config.title": "Review config warnings",
  "nextStep.appStoreConnect.setup.title": "Set up App Store Connect access",
  "nextStep.appStoreConnect.setup.env":
    "Missing environment values: {missingEnv}.",
  "nextStep.appStoreConnect.drift.title": "Review App Store Connect drift",
  "nextStep.appStoreConnect.drift.detail":
    "Reconcile {valueCount} value drifts, {screenshotCount} screenshot drifts, and {iapCount} IAP drifts before submission.",
  "nextStep.appStoreConnect.warnings.title": "Review App Store Connect warnings",
  "nextStep.suggested.demoAccount":
    "username: reviewer@example.com\npassword: password123",
  "nextStep.suggested.contact":
    "name: Release Team\nemail: mobile@example.com",

  "category.configuration": "Configuration",
  "category.reviewer-access": "Reviewer Access",
  "category.app-completeness": "App Completeness",
  "category.metadata": "Metadata",
  "category.privacy": "Privacy",
  "category.business-iap": "Business / IAP",
  "category.content": "Content / Age Rating",

  "projectType.native-ios": "Native iOS",
  "projectType.flutter-ios": "Flutter iOS",
  "projectType.react-native-ios": "React Native iOS",
  "projectType.unknown": "Unknown",

  "severity.high": "HIGH",
  "severity.medium": "MEDIUM",
  "severity.low": "LOW",

  "config.warning.legacyFlatAliases":
    "Flat alias fields were detected and normalized into the canonical config shape.",
  "config.warning.legacyNestedShape":
    "The legacy nested config shape is still supported. Keep it or migrate gradually.",

  "reviewerPack.item.demoAccount": "Demo account",
  "reviewerPack.item.reviewNotes": "Review notes",
  "reviewerPack.item.loginInstructions": "Login instructions",
  "reviewerPack.item.contact": "Reviewer contact",
  "reviewerPack.note.demoAccount":
    "Supply a stable review account with a username/email and password.",
  "reviewerPack.note.reviewNotes":
    "Add review notes that explain setup, credentials, and gated flows.",
  "reviewerPack.note.loginInstructions":
    "Explain how reviewers should sign in and reach the core features.",
  "reviewerPack.note.contact":
    "Add reviewer contact name and email for follow-up.",
  "reviewerPack.template.testAccount": "Test Account",
  "reviewerPack.template.email": "Email",
  "reviewerPack.template.password": "Password",
  "reviewerPack.template.loginSteps": "Login Steps",
  "reviewerPack.template.notes": "Notes",
  "reviewerPack.template.step1": "1. Open the app",
  "reviewerPack.template.step2": "2. Tap the sign-in entry point",
  "reviewerPack.template.step3": "3. Use the credentials provided above",
  "reviewerPack.template.step4":
    "4. Validate all features from the signed-in home screen",
  "reviewerPack.template.internetRequired": "Internet connection required",
  "reviewerPack.template.regionRestriction":
    "Region or VPN restriction: {value}",
  "reviewerPack.template.paywallPath":
    "Premium access path: {value}",
  "reviewerPack.template.noIap":
    "No in-app purchases are required to review core features",
  "appStoreConnect.note.credentialsMissing":
    "App Store Connect credentials are not configured. Run `preflight scan` in a local terminal once to complete guided setup, or provide ASC_ISSUER_ID, ASC_KEY_ID, and ASC_PRIVATE_KEY or ASC_PRIVATE_KEY_PATH.",
  "appStoreConnect.note.disabled": "App Store Connect checks were skipped by CLI flag.",
  "appStoreConnect.note.localPreparationFailed":
    "App Store Connect checks were skipped because local scan preparation failed.",
  "appStoreConnect.note.authenticated":
    "Authenticated with App Store Connect using environment credentials.",
  "appStoreConnect.note.authenticatedLocalConfig":
    "Authenticated with App Store Connect using saved local credentials.",
  "appStoreConnect.note.localConfigLoaded":
    "Loaded saved App Store Connect config from {path}.",
  "appStoreConnect.note.localConfigSaved":
    "Saved App Store Connect config to {path}.",
  "appStoreConnect.note.appResolved":
    "Resolved App Store Connect app {appId} for bundle ID {bundleId}.",
  "appStoreConnect.note.versionResolved":
    "Using version {version} [{state}] from {source}.",
  "appStoreConnect.warning.credentialsIncomplete":
    "App Store Connect credentials are incomplete. Provide ASC_ISSUER_ID, ASC_KEY_ID, and ASC_PRIVATE_KEY or ASC_PRIVATE_KEY_PATH.",
  "appStoreConnect.warning.localConfigUnreadable":
    "Saved App Store Connect config at {path} could not be read: {message}",
  "appStoreConnect.warning.localConfigInvalid":
    "Saved App Store Connect config at {path} is invalid: {message}",
  "appStoreConnect.warning.privateKeyNotFound":
    "The App Store Connect private key was not found at {path}.",
  "appStoreConnect.warning.savedKeyFix":
    "Restore the file or update `privateKeyPath` in {path}. To set up a new key, delete that config file and scan again in a terminal.",
  "appStoreConnect.warning.privateKeyUnreadable":
    "App Store Connect private key could not be read: {message}",
  "appStoreConnect.warning.bundleIdMissing":
    "No bundle ID was available to resolve the App Store Connect app. Set ASC_APP_ID or provide a bundle ID locally.",
  "appStoreConnect.warning.appNotFound":
    "The target app could not be found in App Store Connect.",
  "appStoreConnect.warning.surfaceUnavailable":
    "App Store Connect surface `{surface}` could not be loaded: {message}",
  "appStoreConnect.warning.fetchUnavailable":
    "Global fetch is not available in this runtime, so App Store Connect checks could not run.",
  "appStoreConnect.warning.setupUnavailableNonInteractive":
    "Interactive App Store Connect setup is only available in a local terminal. Run `preflight scan` locally once or set ASC_* environment variables.",
  "appStoreConnect.warning.setupIncomplete":
    "Interactive App Store Connect setup did not complete because one or more required values were empty.",
  "appStoreConnect.warning.setupCancelled":
    "Interactive App Store Connect setup was cancelled.",
  "appStoreConnect.warning.setupFailed":
    "Interactive App Store Connect setup failed: {message}",
  "appStoreConnect.warning.requestFailed":
    "App Store Connect request failed: {message}",
  "appStoreConnect.prompt.setupIntroOpened":
    "No App Store Connect credentials were found. The App Store Connect API Keys page was opened in your browser.\nCreate or download an API key, then enter the values below.\nSaved settings will be written to {path}.\nURL: {url}\n",
  "appStoreConnect.prompt.setupIntroManual":
    "No App Store Connect credentials were found. Open the App Store Connect API Keys page, create or download an API key, then enter the values below.\nSaved settings will be written to {path}.\nURL: {url}\n",
  "appStoreConnect.prompt.issuerId": "Issuer ID:",
  "appStoreConnect.prompt.keyId": "Key ID:",
  "appStoreConnect.prompt.privateKeyPath": "Path to the downloaded .p8 key:",
  "appStoreConnect.prompt.appId":
    "App ID (optional, press enter to resolve by bundle ID):",

  "missing.demoAccount.label": "Demo account",
  "missing.demoAccount.message":
    "Provide reviewer credentials so App Review can access the gated flow.",
  "missing.reviewNotes.label": "Review notes",
  "missing.reviewNotes.message":
    "Add review notes that explain setup, credentials, and gated flows.",
  "missing.loginInstructions.label": "Login instructions",
  "missing.loginInstructions.message":
    "Document how the reviewer should sign in and reach the core experience.",
  "missing.contact.label": "Reviewer contact",
  "missing.contact.message":
    "Add a release contact name and email for follow-up during review.",
  "missing.screenshots.label": "Screenshot assets",
  "missing.screenshots.message":
    "Provide screenshot paths in config or keep App Store screenshot assets in the repository.",
  "missing.privacyPolicy.label": "Privacy policy URL",
  "missing.privacyPolicy.message":
    "Add a privacy policy URL in the override config when it cannot be discovered locally.",
  "missing.nutritionLabel.label": "Privacy nutrition label status",
  "missing.nutritionLabel.message":
    "Confirm that the App Store privacy nutrition label is complete.",
  "missing.subscriptionTerms.label": "Subscription terms disclosure",
  "missing.subscriptionTerms.message":
    "Confirm that subscription terms are visible in the purchase flow.",
  "missing.restorePurchases.label": "Restore purchases action",
  "missing.restorePurchases.message":
    "Confirm that users can restore purchases from the app.",
  "missing.freeTrialTerms.label": "Free trial disclosure",
  "missing.freeTrialTerms.message":
    "Confirm that the free trial duration, renewal terms, and pricing are visible.",
  "missing.ugcModeration.label": "UGC moderation disclosure",
  "missing.ugcModeration.message":
    "Describe moderation/reporting controls for user-generated content.",

  "issue.CONFIG_001.title": "Preflight config file is missing",
  "issue.CONFIG_001.message":
    "Preflight cannot evaluate submission readiness because `preflight.config.json` was not found.",
  "issue.CONFIG_001.fix":
    "Create `preflight.config.json` in the project root or pass `--config <path>`.",
  "issue.CONFIG_002.title": "Preflight config could not be read",
  "issue.CONFIG_002.message":
    "A config file exists, but Preflight could not read it from disk.",
  "issue.CONFIG_002.fix":
    "Verify file permissions and ensure the config path is accessible.",
  "issue.CONFIG_003.title": "Preflight config JSON is invalid",
  "issue.CONFIG_003.message":
    "The config file could not be parsed as valid JSON.",
  "issue.CONFIG_003.fix": "Fix the JSON syntax and run the scan again.",
  "issue.CONFIG_004.title": "Preflight config schema is invalid",
  "issue.CONFIG_004.message":
    "The override config is present, but one or more values are malformed or unsupported.",
  "issue.CONFIG_004.fix":
    "Update the override file to match the documented schema and re-run the scan.",
  "issue.DISCOVERY_001.title": "No supported iOS project was discovered",
  "issue.DISCOVERY_001.message":
    "Preflight could not find a native iOS, Flutter iOS, or React Native iOS project at `{path}`.",
  "issue.DISCOVERY_001.fix":
    "Run Preflight from the mobile app root or point it at a supported iOS project directory.",
  "discovery.warning.configFallback":
    "No supported local iOS project was discovered. Continuing with config-only inputs.",
  "discovery.warning.notDownloaded":
    "These files are in iCloud and could not be downloaded, so they were not checked: {files}. In Finder, right-click the project folder, choose Download Now, then scan again.",
  "discovery.warning.pbxprojUnreadable":
    "The Xcode project file exists, but `project.pbxproj` could not be read.",

  "issue.REVIEWER_001.title": "Demo account is missing",
  "issue.REVIEWER_001.message":
    "The app requires reviewer access, but no demo account was provided.",
  "issue.REVIEWER_001.fix":
    "Add `review.demoAccount.username` and `review.demoAccount.password`, or the flat `demoEmail` and `demoPassword` aliases.",
  "issue.REVIEWER_002.title": "Demo credentials format is invalid",
  "issue.REVIEWER_002.message":
    "The demo credentials are incomplete or malformed for App Review.",
  "issue.REVIEWER_002.fix":
    "Provide a non-empty username/email and password for the demo account.",
  "issue.REVIEWER_003.title": "Login flow is not documented",
  "issue.REVIEWER_003.message":
    "Login-required apps must explain how reviewers should sign in.",
  "issue.REVIEWER_003.fix":
    "Add login steps in `review.loginInstructions` or mention them clearly in `review.notes`.",
  "issue.REVIEWER_004.title": "Reviewer contact information is incomplete",
  "issue.REVIEWER_004.message":
    "App Review does not have a complete contact name and email for follow-up.",
  "issue.REVIEWER_004.fix":
    "Populate `review.contact.name` and `review.contact.email`.",
  "issue.REVIEWER_005.title": "Region or VPN restrictions are undocumented",
  "issue.REVIEWER_005.message":
    "The config marks region or VPN restrictions, but the review notes do not explain them.",
  "issue.REVIEWER_005.fix":
    "Describe the region restriction or VPN dependency in the review notes.",

  "issue.COMPLETE_001.title": "Placeholder content is enabled",
  "issue.COMPLETE_001.message":
    "The app is marked as using placeholder or demo content.",
  "issue.COMPLETE_001.fix":
    "Ship production-ready content or declare a fully functional reviewer-safe demo dataset.",
  "issue.COMPLETE_002.title": "Some declared features are inaccessible",
  "issue.COMPLETE_002.message":
    "One or more declared features are marked as inaccessible.",
  "issue.COMPLETE_002.fix":
    "Remove inaccessible features from the release or make them reachable for review.",
  "issue.COMPLETE_003.title": "Paywall is not reachable",
  "issue.COMPLETE_003.message":
    "The app includes a paywall, but reviewers cannot reliably reach it.",
  "issue.COMPLETE_003.fix":
    "Make the paywall reachable with the demo account and document the access path.",
  "issue.COMPLETE_004.title": "Broken navigation flows are declared",
  "issue.COMPLETE_004.message":
    "The config reports broken flows that would block feature validation.",
  "issue.COMPLETE_004.fix":
    "Fix or remove the broken flows before submission.",
  "issue.COMPLETE_005.title": "Onboarding depends on an external dependency",
  "issue.COMPLETE_005.message":
    "Onboarding cannot be completed without an external dependency.",
  "issue.COMPLETE_005.fix":
    "Provide a reviewer-safe path that completes onboarding without manual external setup.",

  "issue.META_001.title": "Required screenshot device coverage is incomplete",
  "issue.META_001.message":
    "The configured screenshot set does not cover every required device type.",
  "issue.META_001.fix":
    "Add screenshot assets for each required device type.",
  "issue.META_002.title":
    "Screenshot files are missing or over the limit",
  "issue.META_002.message":
    "App Store Connect accepts 1 to 10 screenshots per device size and localization.",
  "issue.META_002.fix":
    "Provide 1 to 10 screenshots for each device size and localization.",
  "issue.META_003.title": "Description references a competitor",
  "issue.META_003.message":
    "The description mentions competitor brand names.",
  "issue.META_003.fix":
    "Remove competitor references from App Store descriptions.",
  "issue.META_004.title": "Title exceeds 30 characters",
  "issue.META_004.message":
    "At least one app title exceeds the App Store title limit.",
  "issue.META_004.fix": "Keep every title within 30 characters.",
  "issue.META_005.title": "Subtitle exceeds 30 characters",
  "issue.META_005.message":
    "At least one subtitle exceeds the App Store subtitle limit.",
  "issue.META_005.fix": "Keep every subtitle within 30 characters.",
  "issue.META_006.title":
    "Keywords exceed 100 bytes",
  "issue.META_006.message":
    "At least one keyword field exceeds the 100-byte App Store limit. Accented and non-Latin characters use more than one byte.",
  "issue.META_006.fix":
    "Keep each keyword string at or below 100 bytes.",
  "issue.META_007.title": "Pricing claims appear in the description",
  "issue.META_007.message":
    "The description contains pricing or promotional claims that increase rejection risk.",
  "issue.META_007.fix":
    "Remove pricing claims from App Store descriptions.",
  "issue.META_008.title": "Localization coverage is incomplete",
  "issue.META_008.message":
    "Primary markets are missing matching metadata localizations.",
  "issue.META_008.fix":
    "Add localized metadata for each primary market.",

  "issue.PRIVACY_001.title": "Privacy policy URL is missing or unreachable",
  "issue.PRIVACY_001.message":
    "The privacy policy URL is absent, invalid, or marked unreachable.",
  "issue.PRIVACY_001.fix":
    "Provide a valid privacy policy URL and confirm it is reachable.",
  "issue.PRIVACY_002.title": "Privacy nutrition label is incomplete",
  "issue.PRIVACY_002.message":
    "The config indicates the privacy nutrition label is incomplete.",
  "issue.PRIVACY_002.fix":
    "Complete the App Store privacy nutrition label before submission.",
  "issue.PRIVACY_003.title": "Tracking usage description is missing",
  "issue.PRIVACY_003.message":
    "Tracking is enabled, but the required usage description is missing.",
  "issue.PRIVACY_003.fix":
    "Add `NSUserTrackingUsageDescription` and confirm it is present.",
  "issue.PRIVACY_004.title": "Required reason APIs are not declared",
  "issue.PRIVACY_004.message":
    "The privacy manifest does not declare required reason APIs.",
  "issue.PRIVACY_004.fix":
    "Declare required reason APIs in the privacy manifest.",
  "issue.PRIVACY_005.title":
    "Data collection does not match the nutrition label",
  "issue.PRIVACY_005.message":
    "The config indicates data collection does not match the declared nutrition label.",
  "issue.PRIVACY_005.fix":
    "Align the collected data with the nutrition label disclosures.",

  "issue.IAP_001.title": "IAP products are not reviewer-accessible",
  "issue.IAP_001.message":
    "At least one in-app purchase cannot be reached by the reviewer.",
  "issue.IAP_001.fix":
    "Make every declared IAP reachable from the review build and document the access path.",
  "issue.IAP_002.title": "Subscription terms are not displayed",
  "issue.IAP_002.message":
    "Subscription products exist, but the required terms are not displayed.",
  "issue.IAP_002.fix":
    "Display subscription terms clearly in the paywall or purchase flow.",
  "issue.IAP_003.title": "External payment links are present",
  "issue.IAP_003.message":
    "External purchase links are allowed on the United States storefront. Other storefronts need an approved entitlement.",
  "issue.IAP_003.fix":
    "Limit external purchase links to the United States storefront, or request the StoreKit External Purchase Link Entitlement for eligible regions.",
  "issue.IAP_004.title": "Restore purchases is missing",
  "issue.IAP_004.message":
    "In-app purchases are enabled, but restore purchases is not available.",
  "issue.IAP_004.fix": "Add a restore purchases action for users.",
  "issue.IAP_005.title": "Free trial terms are incomplete",
  "issue.IAP_005.message":
    "A free trial is offered, but the disclosure terms are incomplete.",
  "issue.IAP_005.fix":
    "Show the free trial duration, renewal terms, and pricing clearly.",

  "issue.CONTENT_001.title": "Age rating does not match the content",
  "issue.CONTENT_001.message":
    "The declared age rating is lower than the recommended content rating.",
  "issue.CONTENT_001.fix":
    "Raise the App Store age rating or reduce the sensitive content.",
  "issue.CONTENT_002.title": "UGC moderation is not declared",
  "issue.CONTENT_002.message":
    "User-generated content, including AI-generated content, is present, but moderation is not declared.",
  "issue.CONTENT_002.fix":
    "Provide content filtering, reporting, user blocking, and published contact information.",

  "issue.COMPLETE_006.title":
    "Deployment target is below iOS 13",
  "issue.COMPLETE_006.message":
    "App Store Connect rejects uploads that target a version earlier than iOS 13.",
  "issue.COMPLETE_006.fix":
    "Raise `IPHONEOS_DEPLOYMENT_TARGET` to 13.0 or later. Use 15.0 to also meet the April 2027 requirement.",
  "issue.COMPLETE_007.title":
    "Deployment target must be iOS 15 from April 2027",
  "issue.COMPLETE_007.message":
    "Starting April 2027, uploads must target iOS 15 or later and use the iOS 27 SDK or later.",
  "issue.COMPLETE_007.fix":
    "Plan to raise `IPHONEOS_DEPLOYMENT_TARGET` to 15.0 or later.",
  "issue.PRIVACY_006.title":
    "In-app account deletion is missing",
  "issue.PRIVACY_006.message":
    "Apps that support account creation must also offer account deletion within the app.",
  "issue.PRIVACY_006.fix":
    "Add an account deletion option inside the app.",
  "issue.PRIVACY_007.title":
    "Consent for third-party AI sharing is missing",
  "issue.PRIVACY_007.message":
    "Personal data is shared with third-party AI without explicit permission.",
  "issue.PRIVACY_007.fix":
    "Disclose the sharing and obtain explicit permission before sending personal data.",
  "issue.CONTENT_003.title":
    "Age rating uses a retired value",
  "issue.CONTENT_003.message":
    "The current global App Store ratings are 4+, 9+, 13+, 16+, and 18+.",
  "issue.CONTENT_003.fix":
    "Answer the updated age rating questions in App Store Connect and declare the new rating."
};

const turkishMessages: MessageCatalog = {
  "language.en": "İngilizce",
  "language.tr": "Türkçe",
  "language.de": "Almanca",
  "language.fr": "Fransızca",
  "language.es": "İspanyolca",
  "language.it": "İtalyanca",
  "language.pt-BR": "Brezilya Portekizcesi",
  "language.ja": "Japonca",
  "language.ko": "Korece",
  "language.zh-CN": "Basitleştirilmiş Çince",

  "cli.description": "CI seviyesi App Store gönderim risk motoru.",
  "cli.option.lang": "Çıktı dili",
  "cli.option.version": "Mevcut sürümü yazdır",
  "cli.option.config": "Opsiyonel preflight override dosya yolu",
  "cli.option.ci": "Kısa CI çıktıları üret",
  "cli.option.json": "JSON çıktı üret",
  "cli.option.baseline": "Önceki JSON tarama raporuyla karşılaştır",
  "cli.option.annotations": "Workflow annotation çıktıları üret (desteklenen: github)",
  "cli.option.skipAppStoreConnect": "App Store Connect API kontrollerini atla",
  "cli.option.plain": "Branded terminal biçimini kapat",
  "cli.option.strict": "Orta riski engelleyici hata say",
  "cli.option.verbose": "Kanıtları, önerilen değerleri ve tüm App Store Connect ayrıntılarını göster",
  "cli.option.force": "Hedef dosya varsa üstüne yaz",
  "cli.option.output": "Üretilecek override dosya yolu",
  "cli.error.unexpected": "Preflight başarısız oldu: {message}",
  "cli.error.baselineNotFound": "Baseline raporu `{path}` konumunda bulunamadı.",
  "cli.error.baselineUnreadable": "Baseline raporu `{path}` konumundan okunamadı.",
  "cli.error.baselineInvalidJson":
    "`{path}` konumundaki baseline raporu geçerli JSON değil.",
  "cli.error.baselineInvalidShape":
    "`{path}` konumundaki baseline raporu geçerli bir Preflight JSON tarama raporu değil.",
  "cli.error.annotationsUnsupported":
    "Desteklenmeyen annotations hedefi `{target}`. Desteklenen hedefler: github.",
  "cli.error.langFallback":
    "Desteklenmeyen dil `{requested}`. İngilizceye dönülüyor.",

  "command.scan.description":
    "Projeyi otomatik keşfeder ve gönderim riskini tarar; App Store Connect kontrolleri opsiyoneldir.",
  "command.rules.description": "Paketle gelen aktif kuralları listele.",
  "command.rules.option.update":
    "Paketli kural metadata bilgisini ve güncelleme durumunu göster.",
  "command.init.description": "Opsiyonel preflight override şablonu oluştur.",

  "output.scan.title": "PREFLIGHT TARAMA SONUÇLARI",
  "output.reviewerPack.title": "Review readiness",
  "output.rules.title": "AKTİF KURALLAR",
  "output.riskLevel": "Risk Seviyesi",
  "output.riskScore": "Risk Skoru",
  "output.likelyReject": "Muhtemel Red",
  "output.primaryReason": "Ana Neden",
  "output.blockingIssues": "Engelleyici Sorunlar",
  "output.warnings": "Uyarılar",
  "output.passed": "Geçenler",
  "output.none": "Yok",
  "output.configPath": "Override Config",
  "output.scannedAt": "Tarama Zamanı",
  "output.reviewerPack.status": "Review Readiness",
  "output.reviewerPack.missing": "Eksikler",
  "output.reviewerPack.notes": "Notlar",
  "output.reviewerPack.generatedTemplate": "Önerilen Review Notes",
  "output.reviewerPack.copyInstruction":
    "Bunu App Store Connect -> Review Notes alanına yapıştırmadan önce kontrol edin",
  "output.reviewerPack.complete": "REVIEW READINESS TAM",
  "output.reviewerPack.incomplete": "REVIEW READINESS EKSİK",
  "output.configWarnings": "Config Uyarıları",
  "output.yes": "EVET",
  "output.no": "HAYIR",
  "output.complete": "TAM",
  "output.incomplete": "EKSİK",
  "output.brand.tagline": "App Store gönderim risk motoru",
  "output.surface.title": "Gönderim Yüzeyi",
  "output.surface.reviewerPack": "Review Readiness",
  "output.surface.appStoreConnect": "App Store Connect",
  "output.surface.discovery": "Proje Keşfi",
  "output.surface.missingInputs": "Eksik Insan Girdileri",
  "output.surface.config": "Config Sağlığı",
  "output.discovery.title": "Proje Keşfi",
  "output.discovery.projectType": "Proje Tipi",
  "output.discovery.projectRoot": "Proje Kökü",
  "output.discovery.iosRoot": "iOS Kökü",
  "output.discovery.sources": "Tespit Edilen Kaynaklar",
  "output.discovery.evidence": "Keşif Kanıtları",
  "output.discovery.warnings": "Keşif Uyarıları",
  "output.missingInputs.title": "Eksik Insan Girdileri",
  "output.baseline.title": "Baseline Farkı",
  "output.baseline.comparedAgainst": "Karşılaştırılan Rapor",
  "output.baseline.scannedAt": "Baseline Tarama Zamanı",
  "output.baseline.new": "Yeni Bulgular",
  "output.baseline.resolved": "Çözülen Bulgular",
  "output.baseline.summaryLine": "{newCount} yeni / {resolvedCount} çözüldü",
  "output.baseline.noChanges":
    "Baseline'e göre blocking issue, warning veya missing input değişmedi.",
  "output.baseline.blockingIssuesNew": "Yeni Blocking Issues",
  "output.baseline.blockingIssuesResolved": "Çözülen Blocking Issues",
  "output.baseline.warningsNew": "Yeni Warnings",
  "output.baseline.warningsResolved": "Çözülen Warnings",
  "output.baseline.missingInputsNew": "Yeni Missing Inputs",
  "output.baseline.missingInputsResolved": "Çözülen Missing Inputs",
  "output.source.config": "kullanıcı",
  "output.source.discovered": "tespit",
  "output.source.app-store-connect": "App Store Connect",
  "output.source.default": "varsayılan",
  "output.source.missing": "eksik",
  "output.appStoreConnect.title": "APP STORE CONNECT",
  "output.appStoreConnect.statusLabel": "App Store Connect",
  "output.appStoreConnect.connection": "Bağlantı",
  "output.appStoreConnect.connection.connected": "BAĞLI",
  "output.appStoreConnect.connection.skipped": "ATLANDI",
  "output.appStoreConnect.connection.unavailable": "ERİŞİLEMİYOR",
  "output.appStoreConnect.appId": "App ID",
  "output.appStoreConnect.bundleId": "Bundle ID",
  "output.appStoreConnect.version": "Hedef Sürüm",
  "output.appStoreConnect.versionSource.editable": "düzenlenebilir",
  "output.appStoreConnect.versionSource.latest-live": "son canlı",
  "output.appStoreConnect.versionSource.latest-any": "son mevcut",
  "output.appStoreConnect.territories": "Açık Bölgeler",
  "output.appStoreConnect.appPriceSchedule": "Uygulama Fiyat Takvimi",
  "output.appStoreConnect.reviewAttachments": "Review Ekleri",
  "output.appStoreConnect.summary": "Drift Özeti",
  "output.appStoreConnect.summary.values": "alan drift",
  "output.appStoreConnect.summary.screenshots": "screenshot drift",
  "output.appStoreConnect.summary.iaps": "IAP drift",
  "output.appStoreConnect.valueChecks": "Alan Kontrolleri",
  "output.appStoreConnect.screenshotChecks": "Screenshot Kontrolleri",
  "output.appStoreConnect.iapChecks": "IAP Kontrolleri",
  "output.appStoreConnect.warnings": "Uyarılar",
  "output.appStoreConnect.notes": "Notlar",
  "output.appStoreConnect.missingEnv": "Eksik Ortam Değişkenleri",
  "output.appStoreConnect.priceSchedule": "Fiyat Takvimi",
  "output.appStoreConnect.status.match": "EŞLEŞTİ",
  "output.appStoreConnect.status.mismatch": "FARKLI",
  "output.appStoreConnect.status.remoteOnly": "SADECE REMOTE",
  "output.appStoreConnect.status.localOnly": "SADECE LOCAL",
  "output.report.risk": "risk {score}/100",
  "output.report.notRun": "Kontroller çalışmadı",
  "output.report.toFixCount": "{count} düzeltilecek",
  "output.report.toFix": "Düzeltilecekler",
  "output.report.missing": "Eksik: {label}",
  "output.report.followUps": "Sonraki adımlar",
  "output.report.verboseHint": "Kanıtlar ve önerilen review notes için --verbose ile çalıştırın.",
  "output.report.passedCount":
    "{count} geçti",
  "output.report.unverifiedCount":
    "{count} doğrulanamadı",
  "output.report.unverified":
    "Doğrulanamayanlar (config dosyasında girilecek değerler)",
  "output.verdict.noIssues":
    "SORUN BULUNMADI",
  "nextStep.verify.title":
    "{count} kontrolü daha doğrulayın",
  "nextStep.verify.init":
    "`npx @yakisan/preflight init` ile `{file}` dosyasını oluşturun, sonra Preflight'ın bulamadığı bilgileri doldurun.",
  "nextStep.verify.fill":
    "`{file}` dosyasındaki eksik değerleri doldurun. Listelemek için `--verbose` ile çalıştırın.",
  "output.init.fillHint":
    "Her `null` yerine yanıtınızı yazın, boş liste için `[]` kullanın, sonra taramayı tekrar çalıştırın.",
  "output.verdict": "Karar",
  "output.verdict.ready": "GÖNDERİME HAZIR",
  "output.verdict.review": "GÖNDERMEDEN ÖNCE GÖZDEN GEÇİR",
  "output.verdict.block": "BU GÖNDERİMİ DURDUR",
  "output.issue.guideline": "Guideline",
  "output.issue.fix": "Düzeltme",
  "output.issue.details": "Detaylar",
  "output.coverageNote":
    "Preflight {ruleCount} deterministik kuralı kapsar. İçerik politikası, tasarım kalitesi veya insan yorumu gerektiren guideline yorumlarını değerlendirmez.",
  "output.passedCheckTitle": "Geçen kontrol: {id}",
  "output.issuesNone": "Engelleyici sorun veya uyarı bulunmadı.",
  "output.nextSteps": "Sonraki Adımlar",
  "output.nextSteps.none": "Şu anda önerilen ek bir aksiyon yok.",
  "output.nextSteps.relatedIssues": "İlgili Issue'lar",
  "output.nextSteps.paths": "Config Yolları",
  "output.nextSteps.suggestedValue": "Önerilen Değer",
  "output.nextSteps.more": "...ve {count} ek önerilen adım daha var.",
  "output.nextSteps.priority.now": "ŞİMDİ",
  "output.nextSteps.priority.soon": "YAKINDA",
  "output.nextSteps.priority.later": "DAHA SONRA",
  "output.updateAvailable.title": "Yeni Sürüm Var",
  "output.updateAvailable.detail":
    "Preflight {latestVersion} sürümü hazır. Şu anda {currentVersion} kullanıyorsunuz.",
  "output.updateAvailable.commandLabel": "Güncelle",
  "output.rule.version": "Paketli Kural Sürümü",
  "output.rule.lastVerified": "Son Doğrulama",
  "output.rule.remoteDeferred":
    "Uzak kural senkronizasyonu post-MVP özelliğidir. Bu komut sadece paketli metadata raporlar.",
  "output.rule.total": "{count} paketli kural",
  "output.rule.column.id": "ID",
  "output.rule.column.category": "Kategori",
  "output.rule.column.severity": "Seviye",
  "output.rule.column.guideline": "Guideline",
  "output.rule.column.lastVerified": "Son Doğrulama",
  "output.init.created": "Opsiyonel override şablonu `{path}` oluşturuldu.",
  "output.init.exists":
    "`{path}` zaten var. Üzerine yazmak için `--force` ile tekrar çalıştırın.",
  "output.init.gitignoreHint":
    "Gerçek reviewer bilgileri kullanacaksanız `preflight.config.json` dosyasını `.gitignore`'a ekleyin.",
  "template.init.appName": "Örnek Uygulama",
  "template.init.loginInstructions":
    "1. Uygulamayı açın\n2. Sign In düğmesine basın\n3. Yukarıdaki test hesabını kullanın\n4. Settings -> Upgrade yoluyla paywall ekranına gidin",
  "template.init.subtitle": "Yayın güvenliği",
  "template.init.description":
    "Gönderim öncesinde önlenebilir App Store review sorunlarını yakalayın.",
  "nextStep.complete.title": "{label} alanını tamamla",
  "nextStep.issueFix.title": "{issueId} sorununu çöz",
  "nextStep.config.title": "Config warning'lerini gözden geçir",
  "nextStep.appStoreConnect.setup.title": "App Store Connect erişimini kur",
  "nextStep.appStoreConnect.setup.env":
    "Eksik environment değerleri: {missingEnv}.",
  "nextStep.appStoreConnect.drift.title": "App Store Connect farklarını incele",
  "nextStep.appStoreConnect.drift.detail":
    "Gönderimden önce {valueCount} değer farkını, {screenshotCount} screenshot farkını ve {iapCount} IAP farkını uzlaştır.",
  "nextStep.appStoreConnect.warnings.title": "App Store Connect warning'lerini incele",
  "nextStep.suggested.demoAccount":
    "username: reviewer@example.com\npassword: password123",
  "nextStep.suggested.contact":
    "name: Yayın Ekibi\nemail: mobile@example.com",

  "category.configuration": "Yapılandırma",
  "category.reviewer-access": "Reviewer Erişimi",
  "category.app-completeness": "Uygulama Bütünlüğü",
  "category.metadata": "Metadata",
  "category.privacy": "Gizlilik",
  "category.business-iap": "Ticari / IAP",
  "category.content": "İçerik / Yaş Sınırı",

  "projectType.native-ios": "Native iOS",
  "projectType.flutter-ios": "Flutter iOS",
  "projectType.react-native-ios": "React Native iOS",
  "projectType.unknown": "Bilinmiyor",

  "severity.high": "YÜKSEK",
  "severity.medium": "ORTA",
  "severity.low": "DÜŞÜK",

  "config.warning.legacyFlatAliases":
    "Düz alias alanları bulundu ve canonical config yapısına normalize edildi.",
  "config.warning.legacyNestedShape":
    "Eski nested config yapısı hâlâ destekleniyor. Olduğu gibi kullanabilir veya aşamalı geçiş yapabilirsiniz.",

  "reviewerPack.item.demoAccount": "Demo hesabı",
  "reviewerPack.item.reviewNotes": "Review notes",
  "reviewerPack.item.loginInstructions": "Giriş talimatları",
  "reviewerPack.item.contact": "Reviewer iletişim bilgisi",
  "reviewerPack.note.demoAccount":
    "Kullanıcı/e-posta ve şifre içeren sabit bir review hesabı sağlayın.",
  "reviewerPack.note.reviewNotes":
    "Kurulum, kimlik bilgileri ve kapılı akışlar için review notes ekleyin.",
  "reviewerPack.note.loginInstructions":
    "Reviewer'ın nasıl giriş yapacağını ve ana özelliklere nasıl ulaşacağını açıklayın.",
  "reviewerPack.note.contact":
    "Takip için reviewer iletişim ismi ve e-postası ekleyin.",
  "reviewerPack.template.testAccount": "Test Hesabı",
  "reviewerPack.template.email": "E-posta",
  "reviewerPack.template.password": "Şifre",
  "reviewerPack.template.loginSteps": "Giriş Adımları",
  "reviewerPack.template.notes": "Notlar",
  "reviewerPack.template.step1": "1. Uygulamayı açın",
  "reviewerPack.template.step2": "2. Giriş noktasına dokunun",
  "reviewerPack.template.step3": "3. Yukarıdaki bilgileri kullanın",
  "reviewerPack.template.step4":
    "4. Giriş yapılan ana ekrandan tüm özellikleri doğrulayın",
  "reviewerPack.template.internetRequired": "İnternet bağlantısı gerekiyor",
  "reviewerPack.template.regionRestriction":
    "Bölge veya VPN kısıtı: {value}",
  "reviewerPack.template.paywallPath": "Premium erişim yolu: {value}",
  "reviewerPack.template.noIap":
    "Ana özellikleri incelemek için uygulama içi satın alım gerekmez",
  "appStoreConnect.note.credentialsMissing":
    "App Store Connect kimlik bilgileri ayarlı değil. Kılavuzlu kurulumu tamamlamak için `preflight scan` komutunu yerel terminalde bir kez çalıştırın veya ASC_ISSUER_ID, ASC_KEY_ID ve ASC_PRIVATE_KEY ya da ASC_PRIVATE_KEY_PATH sağlayın.",
  "appStoreConnect.note.disabled":
    "App Store Connect kontrolleri CLI bayrağı ile atlandı.",
  "appStoreConnect.note.localPreparationFailed":
    "Yerel hazırlık başarısız olduğu için App Store Connect kontrolleri atlandı.",
  "appStoreConnect.note.authenticated":
    "App Store Connect'e environment kimlik bilgileriyle bağlanıldı.",
  "appStoreConnect.note.authenticatedLocalConfig":
    "App Store Connect'e kaydedilmiş yerel kimlik bilgileriyle bağlanıldı.",
  "appStoreConnect.note.localConfigLoaded":
    "Kaydedilmiş App Store Connect ayarı {path} konumundan yüklendi.",
  "appStoreConnect.note.localConfigSaved":
    "App Store Connect ayarı {path} konumuna kaydedildi.",
  "appStoreConnect.warning.credentialsIncomplete":
    "App Store Connect kimlik bilgileri eksik. ASC_ISSUER_ID, ASC_KEY_ID ve ASC_PRIVATE_KEY veya ASC_PRIVATE_KEY_PATH sağlayın.",
  "appStoreConnect.warning.localConfigUnreadable":
    "{path} konumundaki kaydedilmiş App Store Connect ayarı okunamadı: {message}",
  "appStoreConnect.warning.localConfigInvalid":
    "{path} konumundaki kaydedilmiş App Store Connect ayarı geçersiz: {message}",
  "appStoreConnect.warning.privateKeyNotFound":
    "App Store Connect private key {path} konumunda bulunamadı.",
  "appStoreConnect.warning.savedKeyFix":
    "Dosyayı geri koyun veya {path} içindeki `privateKeyPath` değerini güncelleyin. Yeni bir key kurmak için bu config dosyasını silip terminalde tekrar tarayın.",
  "appStoreConnect.warning.privateKeyUnreadable":
    "App Store Connect private key okunamadı: {message}",
  "appStoreConnect.warning.bundleIdMissing":
    "App Store Connect uygulamasını çözecek bundle ID bulunamadı. ASC_APP_ID tanımlayın veya bundle ID'yi yerelde sağlayın.",
  "appStoreConnect.warning.appNotFound":
    "Hedef uygulama App Store Connect üzerinde bulunamadı.",
  "appStoreConnect.warning.surfaceUnavailable":
    "App Store Connect yüzeyi `{surface}` yüklenemedi: {message}",
  "appStoreConnect.warning.fetchUnavailable":
    "Bu çalışma zamanında global fetch yok; App Store Connect kontrolleri çalışamadı.",
  "appStoreConnect.warning.setupUnavailableNonInteractive":
    "Etkileşimli App Store Connect kurulumu sadece yerel terminalde kullanılabilir. `preflight scan` komutunu yerelde bir kez çalıştırın veya ASC_* environment değişkenlerini ayarlayın.",
  "appStoreConnect.warning.setupIncomplete":
    "Etkileşimli App Store Connect kurulumu gerekli alanlardan biri boş olduğu için tamamlanamadı.",
  "appStoreConnect.warning.setupCancelled":
    "Etkileşimli App Store Connect kurulumu iptal edildi.",
  "appStoreConnect.warning.setupFailed":
    "Etkileşimli App Store Connect kurulumu başarısız oldu: {message}",
  "appStoreConnect.warning.requestFailed":
    "App Store Connect isteği başarısız oldu: {message}",
  "appStoreConnect.prompt.setupIntroOpened":
    "App Store Connect kimlik bilgileri bulunamadı. App Store Connect API Keys sayfası tarayıcıda açıldı.\nBir API key oluşturun veya indirin, sonra aşağıdaki bilgileri girin.\nAyarlar {path} konumuna kaydedilecek.\nURL: {url}\n",
  "appStoreConnect.prompt.setupIntroManual":
    "App Store Connect kimlik bilgileri bulunamadı. App Store Connect API Keys sayfasını açın, bir API key oluşturun veya indirin, sonra aşağıdaki bilgileri girin.\nAyarlar {path} konumuna kaydedilecek.\nURL: {url}\n",
  "appStoreConnect.prompt.issuerId": "Issuer ID:",
  "appStoreConnect.prompt.keyId": "Key ID:",
  "appStoreConnect.prompt.privateKeyPath": "İndirilen .p8 key dosyasının yolu:",
  "appStoreConnect.prompt.appId":
    "App ID (opsiyonel, bundle ID ile çözülmesi için boş bırakın):",

  "missing.demoAccount.label": "Demo hesabı",
  "missing.demoAccount.message":
    "Reviewer'ın kapılı akışlara girebilmesi için test kimlik bilgilerini ekleyin.",
  "missing.reviewNotes.label": "Review notes",
  "missing.reviewNotes.message":
    "Kurulum, kimlik bilgileri ve kapılı akışlar için review notes ekleyin.",
  "missing.loginInstructions.label": "Giriş talimatları",
  "missing.loginInstructions.message":
    "Reviewer'ın nasıl giriş yapacağını ve ana deneyime nasıl ulaşacağını yazın.",
  "missing.contact.label": "Reviewer iletişim bilgisi",
  "missing.contact.message":
    "Review sırasında takip için yayın iletişim ismi ve e-postası ekleyin.",
  "missing.screenshots.label": "Screenshot assetleri",
  "missing.screenshots.message":
    "Screenshot yollarını config'te verin veya App Store screenshot assetlerini repository içinde tutun.",
  "missing.privacyPolicy.label": "Gizlilik politikası URL'si",
  "missing.privacyPolicy.message":
    "Yerelde keşfedilemiyorsa override config içinde gizlilik politikası URL'si ekleyin.",
  "missing.nutritionLabel.label": "Privacy nutrition label durumu",
  "missing.nutritionLabel.message":
    "App Store privacy nutrition label'ın tamamlandığını doğrulayın.",
  "missing.subscriptionTerms.label": "Subscription koşulları bildirimi",
  "missing.subscriptionTerms.message":
    "Subscription koşullarının satın alma akışı içinde göründüğünü doğrulayın.",
  "missing.restorePurchases.label": "Restore purchases aksiyonu",
  "missing.restorePurchases.message":
    "Kullanıcıların satın alımları uygulama içinden restore edebildiğini doğrulayın.",
  "missing.freeTrialTerms.label": "Free trial bildirimi",
  "missing.freeTrialTerms.message":
    "Free trial süresi, yenileme koşulları ve ücret bilgisinin göründüğünü doğrulayın.",
  "missing.ugcModeration.label": "UGC moderasyon bildirimi",
  "missing.ugcModeration.message":
    "Kullanıcı üretimli içerik için moderasyon ve raporlama kontrollerini açıklayın.",

  "issue.CONFIG_001.title": "Preflight config dosyası eksik",
  "issue.CONFIG_001.message":
    "Preflight `preflight.config.json` bulunamadığı için gönderim hazırlığını değerlendiremiyor.",
  "issue.CONFIG_001.fix":
    "Proje kökünde `preflight.config.json` oluşturun veya `--config <path>` geçin.",
  "issue.CONFIG_002.title": "Preflight config dosyası okunamadı",
  "issue.CONFIG_002.message":
    "Bir config dosyası var ancak Preflight diskte okuyamadı.",
  "issue.CONFIG_002.fix":
    "Dosya izinlerini ve config yolunun erişilebilir olduğunu doğrulayın.",
  "issue.CONFIG_003.title": "Preflight config JSON'ı geçersiz",
  "issue.CONFIG_003.message":
    "Config dosyası geçerli JSON olarak parse edilemedi.",
  "issue.CONFIG_003.fix":
    "JSON yazımını düzeltin ve taramayı tekrar çalıştırın.",
  "issue.CONFIG_004.title": "Preflight config şeması geçersiz",
  "issue.CONFIG_004.message":
    "Override config var ancak bir veya daha fazla değer hatalı ya da desteklenmiyor.",
  "issue.CONFIG_004.fix":
    "Override dosyasını dokümante edilen şemaya göre güncelleyip yeniden çalıştırın.",
  "issue.DISCOVERY_001.title": "Desteklenen bir iOS projesi keşfedilemedi",
  "issue.DISCOVERY_001.message":
    "Preflight `{path}` içinde native iOS, Flutter iOS veya React Native iOS projesi bulamadı.",
  "issue.DISCOVERY_001.fix":
    "Preflight'i mobil uygulama kökünden çalıştırın veya desteklenen bir iOS proje dizinine yönlendirin.",
  "discovery.warning.configFallback":
    "Desteklenen yerel bir iOS projesi keşfedilemedi. Tarama sadece config girdileriyle sürdürülüyor.",
  "discovery.warning.notDownloaded":
    "Bu dosyalar iCloud'da ve indirilemedi, bu yüzden kontrol edilmedi: {files}. Finder'da proje klasörüne sağ tıklayıp Şimdi İndir'i seçin, sonra tekrar tarayın.",
  "discovery.warning.pbxprojUnreadable":
    "Xcode proje dosyası var ancak `project.pbxproj` okunamadı.",

  "issue.REVIEWER_001.title": "Demo hesabı eksik",
  "issue.REVIEWER_001.message":
    "Uygulama reviewer erişimi gerektiriyor ancak demo hesabı verilmedi.",
  "issue.REVIEWER_001.fix":
    "`review.demoAccount.username` ve `review.demoAccount.password` alanlarını veya düz `demoEmail` ve `demoPassword` aliaslarını ekleyin.",
  "issue.REVIEWER_002.title": "Demo kimlik bilgisi formatı geçersiz",
  "issue.REVIEWER_002.message":
    "Demo kimlik bilgileri eksik veya App Review için hatalı formatta.",
  "issue.REVIEWER_002.fix":
    "Demo hesabı için boş olmayan bir kullanıcı/e-posta ve şifre verin.",
  "issue.REVIEWER_003.title": "Giriş akışı dokümante edilmemiş",
  "issue.REVIEWER_003.message":
    "Giriş gerektiren uygulamalar reviewer'ın nasıl oturum açacağını açıklamalıdır.",
  "issue.REVIEWER_003.fix":
    "Giriş adımlarını `review.loginInstructions` alanına ekleyin veya `review.notes` içinde açıkça anlatın.",
  "issue.REVIEWER_004.title": "Reviewer iletişim bilgileri eksik",
  "issue.REVIEWER_004.message":
    "Takip için App Review tarafında tam isim ve e-posta yok.",
  "issue.REVIEWER_004.fix":
    "`review.contact.name` ve `review.contact.email` alanlarını doldurun.",
  "issue.REVIEWER_005.title": "Bölge veya VPN kısıtları dokümante edilmemiş",
  "issue.REVIEWER_005.message":
    "Config bölge veya VPN kısıtı işaretliyor ancak review notes bunu açıklamıyor.",
  "issue.REVIEWER_005.fix":
    "Bölge kısıtını veya VPN bağımlılığını review notes içinde açıklayın.",

  "issue.COMPLETE_001.title": "Placeholder içerik açık",
  "issue.COMPLETE_001.message":
    "Uygulama placeholder veya demo içeriği kullanıyor olarak işaretlenmiş.",
  "issue.COMPLETE_001.fix":
    "Prod hazır içerik gönderin veya reviewer-safe tam işlevli bir demo veri seti belirtin.",
  "issue.COMPLETE_002.title": "Bazı ilan edilen özelliklere erişilemiyor",
  "issue.COMPLETE_002.message":
    "Bir veya daha fazla ilan edilen özellik erişilemez olarak işaretli.",
  "issue.COMPLETE_002.fix":
    "Erişilemeyen özellikleri sürümden çıkarın veya review için erişilebilir hâle getirin.",
  "issue.COMPLETE_003.title": "Paywall'a ulaşılamıyor",
  "issue.COMPLETE_003.message":
    "Uygulamada paywall var ancak reviewer buna güvenilir şekilde ulaşamıyor.",
  "issue.COMPLETE_003.fix":
    "Demo hesap ile paywall'a erişim sağlayın ve yolu dokümante edin.",
  "issue.COMPLETE_004.title": "Kırık navigasyon akışları beyan edilmiş",
  "issue.COMPLETE_004.message":
    "Config özellik doğrulamasını engelleyecek kırık akışlar raporluyor.",
  "issue.COMPLETE_004.fix":
    "Gönderim öncesi kırık akışları düzeltin veya kaldırın.",
  "issue.COMPLETE_005.title": "Onboarding harici bir bağımlılığa bağlı",
  "issue.COMPLETE_005.message":
    "Onboarding harici bir bağımlılık olmadan tamamlanamıyor.",
  "issue.COMPLETE_005.fix":
    "Harici manuel kurulum gerektirmeyen reviewer-safe bir onboarding yolu sağlayın.",

  "issue.META_001.title": "Zorunlu screenshot cihaz kapsamı eksik",
  "issue.META_001.message":
    "Yapılandırılan screenshot seti zorunlu her cihaz tipini kapsamıyor.",
  "issue.META_001.fix":
    "Her zorunlu cihaz tipi için screenshot ekleyin.",
  "issue.META_002.title":
    "Screenshot dosyaları eksik veya sınırın üzerinde",
  "issue.META_002.message":
    "App Store Connect, cihaz boyutu ve dil başına 1-10 screenshot kabul eder.",
  "issue.META_002.fix":
    "Her cihaz boyutu ve dil için 1-10 screenshot sağlayın.",
  "issue.META_003.title": "Açıklama rakip referansı içeriyor",
  "issue.META_003.message":
    "Açıklama rakip marka isimleri içeriyor.",
  "issue.META_003.fix":
    "App Store açıklamalarından rakip referanslarını kaldırın.",
  "issue.META_004.title": "Başlık 30 karakteri aşıyor",
  "issue.META_004.message":
    "En az bir uygulama başlığı App Store başlık limitini aşıyor.",
  "issue.META_004.fix": "Tüm başlıkları 30 karakter içinde tutun.",
  "issue.META_005.title": "Alt başlık 30 karakteri aşıyor",
  "issue.META_005.message":
    "En az bir alt başlık App Store alt başlık limitini aşıyor.",
  "issue.META_005.fix": "Tüm alt başlıkları 30 karakter içinde tutun.",
  "issue.META_006.title":
    "Anahtar kelimeler 100 baytı aşıyor",
  "issue.META_006.message":
    "En az bir anahtar kelime alanı 100 baytlık App Store sınırını aşıyor. Aksanlı ve Latin dışı karakterler birden fazla bayt kaplar.",
  "issue.META_006.fix":
    "Her anahtar kelime dizisini en fazla 100 baytta tutun.",
  "issue.META_007.title": "Açıklamada fiyat iddiaları var",
  "issue.META_007.message":
    "Açıklama red riskini artıran fiyat veya promosyon iddiaları içeriyor.",
  "issue.META_007.fix":
    "App Store açıklamalarından fiyat iddialarını kaldırın.",
  "issue.META_008.title": "Lokalizasyon kapsamı eksik",
  "issue.META_008.message":
    "Birincil pazarlar için eşleşen metadata lokalizasyonları eksik.",
  "issue.META_008.fix":
    "Her birincil pazar için lokalize metadata ekleyin.",

  "issue.PRIVACY_001.title": "Gizlilik politikası URL'si eksik veya erişilemez",
  "issue.PRIVACY_001.message":
    "Gizlilik politikası URL'si eksik, geçersiz veya erişilemez olarak işaretlenmiş.",
  "issue.PRIVACY_001.fix":
    "Geçerli bir gizlilik politikası URL'si verin ve erişilebilir olduğunu doğrulayın.",
  "issue.PRIVACY_002.title": "Privacy nutrition label eksik",
  "issue.PRIVACY_002.message":
    "Config privacy nutrition label'ın tamamlanmadığını belirtiyor.",
  "issue.PRIVACY_002.fix":
    "Gönderim öncesi App Store privacy nutrition label'ı tamamlayın.",
  "issue.PRIVACY_003.title": "Tracking kullanım açıklaması eksik",
  "issue.PRIVACY_003.message":
    "Tracking açık ancak gerekli kullanım açıklaması eksik.",
  "issue.PRIVACY_003.fix":
    "`NSUserTrackingUsageDescription` ekleyin ve mevcut olduğunu doğrulayın.",
  "issue.PRIVACY_004.title": "Required reason API'ler beyan edilmemiş",
  "issue.PRIVACY_004.message":
    "Privacy manifest gerekli reason API'leri beyan etmiyor.",
  "issue.PRIVACY_004.fix":
    "Privacy manifest içinde required reason API'leri beyan edin.",
  "issue.PRIVACY_005.title":
    "Veri toplama nutrition label ile uyuşmuyor",
  "issue.PRIVACY_005.message":
    "Config veri toplamanın beyan edilen nutrition label ile eşleşmediğini gösteriyor.",
  "issue.PRIVACY_005.fix":
    "Toplanan veriyi nutrition label beyanlarıyla hizalayın.",

  "issue.IAP_001.title": "IAP ürünleri reviewer tarafından erişilemez",
  "issue.IAP_001.message":
    "En az bir uygulama içi satın alım reviewer tarafından ulaşılamaz durumda.",
  "issue.IAP_001.fix":
    "Her ilan edilen IAP'i review build içinde erişilebilir hâle getirin ve yolu dokümante edin.",
  "issue.IAP_002.title": "Subscription koşulları gösterilmiyor",
  "issue.IAP_002.message":
    "Subscription ürünleri var ancak gerekli koşullar gösterilmiyor.",
  "issue.IAP_002.fix":
    "Subscription koşullarını paywall veya satın alma akışında açıkça gösterin.",
  "issue.IAP_003.title": "Harici ödeme linkleri mevcut",
  "issue.IAP_003.message":
    "Harici ödeme linkleri ABD mağazasında serbesttir. Diğer mağazalarda onaylı bir entitlement gerekir.",
  "issue.IAP_003.fix":
    "Harici ödeme linklerini ABD mağazasıyla sınırlayın veya uygun bölgeler için StoreKit External Purchase Link Entitlement başvurusu yapın.",
  "issue.IAP_004.title": "Restore purchases eksik",
  "issue.IAP_004.message":
    "Uygulama içi satın alım açık ancak restore purchases mevcut değil.",
  "issue.IAP_004.fix": "Kullanıcılar için restore purchases aksiyonu ekleyin.",
  "issue.IAP_005.title": "Free trial koşulları eksik",
  "issue.IAP_005.message":
    "Free trial sunuluyor ancak açıklama koşulları eksik.",
  "issue.IAP_005.fix":
    "Free trial süresi, yenileme koşulları ve ücreti açıkça gösterin.",

  "issue.CONTENT_001.title": "Yaş sınırı içerikle uyuşmuyor",
  "issue.CONTENT_001.message":
    "Beyan edilen yaş sınırı önerilen içerik derecesinden daha düşük.",
  "issue.CONTENT_001.fix":
    "App Store yaş sınırını yükseltin veya hassas içeriği azaltın.",
  "issue.CONTENT_002.title": "UGC moderasyonu beyan edilmemiş",
  "issue.CONTENT_002.message":
    "Yapay zekâ ile üretilenler dahil kullanıcı üretimli içerik var ancak moderasyon beyan edilmemiş.",
  "issue.CONTENT_002.fix":
    "İçerik filtreleme, şikâyet, kullanıcı engelleme ve açık iletişim bilgisi sağlayın.",

  "issue.COMPLETE_006.title":
    "Deployment target iOS 13'ün altında",
  "issue.COMPLETE_006.message":
    "App Store Connect, iOS 13'ten eski sürümleri hedefleyen yüklemeleri reddeder.",
  "issue.COMPLETE_006.fix":
    "`IPHONEOS_DEPLOYMENT_TARGET` değerini 13.0 veya üstüne çıkarın. Nisan 2027 şartı için 15.0 kullanın.",
  "issue.COMPLETE_007.title":
    "Deployment target Nisan 2027'den itibaren iOS 15 olmalı",
  "issue.COMPLETE_007.message":
    "Nisan 2027'den itibaren yüklemeler iOS 15 veya üstünü hedeflemeli ve iOS 27 SDK veya üstünü kullanmalıdır.",
  "issue.COMPLETE_007.fix":
    "`IPHONEOS_DEPLOYMENT_TARGET` değerini 15.0 veya üstüne çıkarmayı planlayın.",
  "issue.PRIVACY_006.title":
    "Uygulama içi hesap silme eksik",
  "issue.PRIVACY_006.message":
    "Hesap oluşturmayı destekleyen uygulamalar, uygulama içinde hesap silme de sunmalıdır.",
  "issue.PRIVACY_006.fix":
    "Uygulama içine hesap silme seçeneği ekleyin.",
  "issue.PRIVACY_007.title":
    "Üçüncü taraf yapay zekâ paylaşımı için izin eksik",
  "issue.PRIVACY_007.message":
    "Kişisel veriler açık izin olmadan üçüncü taraf yapay zekâ ile paylaşılıyor.",
  "issue.PRIVACY_007.fix":
    "Paylaşımı açıklayın ve kişisel veri göndermeden önce açık izin alın.",
  "issue.CONTENT_003.title":
    "Yaş sınırı artık kullanılmayan bir değer",
  "issue.CONTENT_003.message":
    "Güncel global App Store yaş sınırları 4+, 9+, 13+, 16+ ve 18+.",
  "issue.CONTENT_003.fix":
    "App Store Connect'te güncellenen yaş sınırı sorularını yanıtlayın ve yeni değeri beyan edin."
};

const germanMessages: MessageCatalog = {
  "cli.description": "CI-taugliche Risikoanalyse fuer App-Store-Einreichungen.",
  "cli.option.lang": "Ausgabesprache",
  "command.scan.description":
    "Einen auto-discovery-first Risiko-Scan mit optionalen App-Store-Connect-Pruefungen ausfuehren.",
  "command.rules.description": "Gebundelte aktive Regeln auflisten.",
  "command.init.description": "Eine optionale Preflight-Override-Vorlage erstellen.",
  "output.scan.title": "PREFLIGHT SCAN-ERGEBNISSE",
  "output.reviewerPack.title": "REVIEW READINESS",
  "output.rules.title": "AKTIVE REGELN",
  "output.riskLevel": "Risikostufe",
  "output.riskScore": "Risiko-Score",
  "output.likelyReject": "Wahrscheinliche Ablehnung",
  "output.blockingIssues": "Blockierende Probleme",
  "output.warnings": "Warnungen",
  "output.passed": "Bestanden",
  "output.complete": "VOLLSTAENDIG",
  "output.incomplete": "UNVOLLSTAENDIG",
  "output.yes": "JA",
  "output.no": "NEIN"
};

const frenchMessages: MessageCatalog = {
  "cli.description": "Moteur de risque pour soumission App Store integre au CI.",
  "cli.option.lang": "Langue de sortie",
  "command.scan.description":
    "Executer une analyse auto-discovery-first du risque avec controles App Store Connect optionnels.",
  "command.rules.description": "Lister les regles actives embarquees.",
  "command.init.description": "Creer un modele optionnel d'override Preflight.",
  "output.scan.title": "RESULTATS PREFLIGHT",
  "output.reviewerPack.title": "REVIEW READINESS",
  "output.rules.title": "REGLES ACTIVES",
  "output.riskLevel": "Niveau de risque",
  "output.riskScore": "Score de risque",
  "output.likelyReject": "Rejet probable",
  "output.blockingIssues": "Problemes bloquants",
  "output.warnings": "Avertissements",
  "output.passed": "Valide",
  "output.complete": "COMPLET",
  "output.incomplete": "INCOMPLET",
  "output.yes": "OUI",
  "output.no": "NON"
};

const spanishMessages: MessageCatalog = {
  "cli.description": "Motor de riesgo para envios al App Store integrado en CI.",
  "cli.option.lang": "Idioma de salida",
  "command.scan.description":
    "Ejecutar un analisis auto-discovery-first de riesgo con comprobaciones opcionales de App Store Connect.",
  "command.rules.description": "Listar las reglas activas incluidas.",
  "command.init.description": "Crear una plantilla opcional de override para Preflight.",
  "output.scan.title": "RESULTADOS DE PREFLIGHT",
  "output.reviewerPack.title": "REVIEW READINESS",
  "output.rules.title": "REGLAS ACTIVAS",
  "output.riskLevel": "Nivel de riesgo",
  "output.riskScore": "Puntuacion de riesgo",
  "output.likelyReject": "Rechazo probable",
  "output.blockingIssues": "Problemas bloqueantes",
  "output.warnings": "Advertencias",
  "output.passed": "Aprobadas",
  "output.complete": "COMPLETO",
  "output.incomplete": "INCOMPLETO",
  "output.yes": "SI",
  "output.no": "NO"
};

const italianMessages: MessageCatalog = {
  "cli.description": "Motore di rischio per submission App Store integrato nel CI.",
  "cli.option.lang": "Lingua di output",
  "command.scan.description":
    "Esegui una scansione auto-discovery-first del rischio con controlli opzionali di App Store Connect.",
  "command.rules.description": "Elenca le regole attive incluse.",
  "command.init.description": "Crea un modello opzionale di override Preflight.",
  "output.scan.title": "RISULTATI PREFLIGHT",
  "output.reviewerPack.title": "REVIEW READINESS",
  "output.rules.title": "REGOLE ATTIVE",
  "output.riskLevel": "Livello di rischio",
  "output.riskScore": "Punteggio di rischio",
  "output.likelyReject": "Rifiuto probabile",
  "output.blockingIssues": "Problemi bloccanti",
  "output.warnings": "Avvisi",
  "output.passed": "Superati",
  "output.complete": "COMPLETO",
  "output.incomplete": "INCOMPLETO",
  "output.yes": "SI",
  "output.no": "NO"
};

const portugueseMessages: MessageCatalog = {
  "cli.description": "Motor de risco para envio ao App Store integrado ao CI.",
  "cli.option.lang": "Idioma de saida",
  "command.scan.description":
    "Executar uma analise auto-discovery-first de risco com verificacoes opcionais do App Store Connect.",
  "command.rules.description": "Listar as regras ativas embarcadas.",
  "command.init.description": "Criar um modelo opcional de override do Preflight.",
  "output.scan.title": "RESULTADOS DO PREFLIGHT",
  "output.reviewerPack.title": "REVIEW READINESS",
  "output.rules.title": "REGRAS ATIVAS",
  "output.riskLevel": "Nivel de risco",
  "output.riskScore": "Pontuacao de risco",
  "output.likelyReject": "Rejeicao provavel",
  "output.blockingIssues": "Problemas bloqueadores",
  "output.warnings": "Avisos",
  "output.passed": "Aprovados",
  "output.complete": "COMPLETO",
  "output.incomplete": "INCOMPLETO",
  "output.yes": "SIM",
  "output.no": "NAO"
};

const japaneseMessages: MessageCatalog = {
  "cli.description": "CI tonogo App Store shutsugan risk engine.",
  "cli.option.lang": "Shutsuryoku gengo",
  "command.scan.description":
    "Auto-discovery-first no risk scan to optional App Store Connect checks de jikkou",
  "command.rules.description": "Bundled active rules o ichiran",
  "command.init.description": "Opshon no Preflight override template o sakusei",
  "output.scan.title": "PREFLIGHT SCAN RESULTS",
  "output.reviewerPack.title": "REVIEW READINESS",
  "output.rules.title": "ACTIVE RULES",
  "output.riskLevel": "Risk Level",
  "output.riskScore": "Risk Score",
  "output.likelyReject": "Likely Reject",
  "output.blockingIssues": "Blocking Issues",
  "output.warnings": "Warnings",
  "output.passed": "Passed",
  "output.complete": "COMPLETE",
  "output.incomplete": "INCOMPLETE",
  "output.yes": "YES",
  "output.no": "NO"
};

const koreanMessages: MessageCatalog = {
  "cli.description": "CI tonghap App Store submit risk engine.",
  "cli.option.lang": "Chulryeok eoneo",
  "command.scan.description":
    "Auto-discovery-first risk scan mit optional App Store Connect checks silhaeng",
  "command.rules.description": "Bundled active rules moglog pyo si",
  "command.init.description": "Seontaekjeok Preflight override template saengseong",
  "output.scan.title": "PREFLIGHT SCAN RESULTS",
  "output.reviewerPack.title": "REVIEW READINESS",
  "output.rules.title": "ACTIVE RULES",
  "output.riskLevel": "Risk Level",
  "output.riskScore": "Risk Score",
  "output.likelyReject": "Likely Reject",
  "output.blockingIssues": "Blocking Issues",
  "output.warnings": "Warnings",
  "output.passed": "Passed",
  "output.complete": "COMPLETE",
  "output.incomplete": "INCOMPLETE",
  "output.yes": "YES",
  "output.no": "NO"
};

const chineseMessages: MessageCatalog = {
  "cli.description": "Ji cheng CI de App Store tijiao fengxian yinqing.",
  "cli.option.lang": "Shuchu yuyan",
  "command.scan.description":
    "Yunxing auto-discovery-first fengxian saomiao bing zhichi kexuan App Store Connect jiancha",
  "command.rules.description": "Liechu neizhi de huoyue guize",
  "command.init.description": "Chuangjian kexuan de Preflight override muban",
  "output.scan.title": "PREFLIGHT SCAN RESULTS",
  "output.reviewerPack.title": "REVIEW READINESS",
  "output.rules.title": "ACTIVE RULES",
  "output.riskLevel": "Risk Level",
  "output.riskScore": "Risk Score",
  "output.likelyReject": "Likely Reject",
  "output.blockingIssues": "Blocking Issues",
  "output.warnings": "Warnings",
  "output.passed": "Passed",
  "output.complete": "COMPLETE",
  "output.incomplete": "INCOMPLETE",
  "output.yes": "YES",
  "output.no": "NO"
};

const messageCatalogs: Record<SupportedLocale, MessageCatalog> = {
  en: englishMessages,
  tr: turkishMessages,
  de: germanMessages,
  fr: frenchMessages,
  es: spanishMessages,
  it: italianMessages,
  "pt-BR": portugueseMessages,
  ja: japaneseMessages,
  ko: koreanMessages,
  "zh-CN": chineseMessages
};

const localeAliases: Record<string, SupportedLocale> = {
  en: "en",
  "en-us": "en",
  "en-gb": "en",
  tr: "tr",
  "tr-tr": "tr",
  de: "de",
  "de-de": "de",
  fr: "fr",
  "fr-fr": "fr",
  es: "es",
  "es-es": "es",
  it: "it",
  "it-it": "it",
  pt: "pt-BR",
  "pt-br": "pt-BR",
  ja: "ja",
  "ja-jp": "ja",
  ko: "ko",
  "ko-kr": "ko",
  zh: "zh-CN",
  "zh-cn": "zh-CN"
};

function interpolate(template: string, vars: TranslationVars = {}): string {
  return template.replace(/\{([^}]+)\}/g, (_, key: string) => {
    const value = vars[key];
    return value === undefined ? `{${key}}` : String(value);
  });
}

export function resolveLocale(input?: string): SupportedLocale {
  if (!input) {
    return "en";
  }

  const normalized = input.trim().toLowerCase();

  return localeAliases[normalized] ?? "en";
}

export function resolveLocaleFromArgv(
  argv: string[],
  envLocale?: string
): SupportedLocale {
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--lang" && argv[index + 1]) {
      return resolveLocale(argv[index + 1]);
    }

    if (token.startsWith("--lang=")) {
      return resolveLocale(token.slice("--lang=".length));
    }
  }

  return resolveLocale(envLocale);
}

export function isSupportedLocale(input?: string): input is SupportedLocale {
  return SUPPORTED_LOCALES.includes(input as SupportedLocale);
}

export function getLocaleCatalog(locale: SupportedLocale): MessageCatalog {
  return {
    ...englishMessages,
    ...messageCatalogs[locale]
  };
}

export function createTranslator(locale: SupportedLocale): Translator {
  const catalog = getLocaleCatalog(locale);

  return {
    locale,
    t(key, vars) {
      return interpolate(catalog[key] ?? englishMessages[key] ?? key, vars);
    }
  };
}
