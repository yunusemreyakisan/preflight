const REVIEW_GUIDELINES_URL = "https://developer.apple.com/app-store/review/guidelines/";

// Most lettered items have no anchor of their own on Apple's page.
const LETTERED_ANCHORS = new Set(["3.1.1a", "3.1.2c", "5.1.1v"]);

const OTHER_SOURCES: Record<string, string> = {
  "App Review Information":
    "https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/",
  "App Store Upload Requirements": "https://developer.apple.com/news/upcoming-requirements/",
  "Upcoming Upload Requirements": "https://developer.apple.com/app-store/submitting/"
};

/** Links "3.1.1(a) Other Purchase Methods" to the matching section on Apple's site. */
export function getGuidelineUrl(guideline: string): string | undefined {
  const section = guideline.match(/^(\d+(?:\.\d+)*)(?:\(([a-z]+)\))?/);

  if (!section) {
    return OTHER_SOURCES[guideline];
  }

  const [, number, letter] = section;
  const anchor = `${number}${letter ?? ""}`;
  return `${REVIEW_GUIDELINES_URL}#${LETTERED_ANCHORS.has(anchor) ? anchor : number}`;
}
