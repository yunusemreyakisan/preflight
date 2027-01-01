// Renders assets/hero-{light,dark}.svg from real scan output.
// Run with: npm run render:hero
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.FORCE_COLOR = "1";

const CHAR_WIDTH = 9;
const LINE_HEIGHT = 23;
const PADDING = 30;
const TITLE_BAR = 44;
const COLUMNS = 84;

const THEMES = {
  light: {
    background: "#ffffff", border: "#d1d9e0", dots: "#d1d9e0", text: "#1f2328", dim: "#6e7781",
    31: "#cf222e", 32: "#1a7f37", 33: "#9a6700", 36: "#0969da"
  },
  dark: {
    background: "#0d1117", border: "#30363d", dots: "#30363d", text: "#e6edf3", dim: "#8b949e",
    31: "#ff7b72", 32: "#3fb950", 33: "#d29922", 36: "#58a6ff"
  }
} as const;

type HeroTheme = (typeof THEMES)[keyof typeof THEMES];

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderLine(line: string, y: number, theme: HeroTheme): string {
  const ansi = new RegExp(`${String.fromCharCode(27)}\\[(\\d+)m`);
  let color: string = theme.text;
  let bold = false;
  let column = 0;
  let svg = "";

  line.split(ansi).forEach((part, index) => {
    if (index % 2 === 1) {
      const code = Number(part);
      if (code === 1) bold = true;
      else if (code === 2) color = theme.dim;
      else if (code === 22) { bold = false; color = theme.text; }
      else if (code === 39) color = theme.text;
      else if (code in theme) color = theme[code as 31];
      return;
    }

    const text = part.trimStart();
    const start = column + part.length - text.length;
    const length = text.trimEnd().length;
    column += part.length;

    if (length > 0) {
      svg += `<text x="${PADDING + start * CHAR_WIDTH}" y="${y}" fill="${color}"${
        bold ? ' font-weight="600"' : ""
      } textLength="${length * CHAR_WIDTH}" xml:space="preserve">${escapeXml(text.trimEnd())}</text>`;
    }
  });

  return svg;
}

function renderSvg(lines: string[], theme: HeroTheme): string {
  const width = PADDING * 2 + COLUMNS * CHAR_WIDTH;
  const height = TITLE_BAR + lines.length * LINE_HEIGHT + PADDING;
  const dots = [0, 1, 2]
    .map((index) => `<circle cx="${24 + index * 20}" cy="23" r="6" fill="${theme.dots}"/>`)
    .join("");
  const body = lines
    .map((line, index) => renderLine(line, TITLE_BAR + 22 + index * LINE_HEIGHT, theme))
    .filter(Boolean)
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="15">
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${theme.background}" stroke="${theme.border}"/>
${dots}
${body}
</svg>
`;
}

function writeSampleProject(root: string): void {
  const xcodeproj = path.join(root, "Fieldnotes.xcodeproj");
  fs.mkdirSync(xcodeproj, { recursive: true });
  fs.writeFileSync(
    path.join(xcodeproj, "project.pbxproj"),
    "PRODUCT_BUNDLE_IDENTIFIER = com.example.fieldnotes;\nPRODUCT_NAME = Fieldnotes;\nIPHONEOS_DEPLOYMENT_TARGET = 14.0;\n"
  );
  fs.writeFileSync(
    path.join(root, "preflight.config.json"),
    JSON.stringify({
      appCapabilities: { accountCreationPresent: true, accountDeletionPresent: false },
      review: { contact: { name: "Release Team", email: "mobile@example.com" } }
    })
  );
}

async function main(): Promise<void> {
  // Imported late so chalk sees FORCE_COLOR.
  const { createTranslator, formatHumanScanReport, scanProject } = await import("../src");
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "preflight-hero-"));

  try {
    writeSampleProject(root);
    const result = await scanProject({ cwd: root, skipAppStoreConnect: true });
    const report = formatHumanScanReport(result, createTranslator("en"), {
      outputMode: "branded",
      columns: COLUMNS
    });
    const lines = ["  $ npx @yakisan/preflight scan", "", ...report.split("\n")];

    Object.entries(THEMES).forEach(([name, theme]) => {
      fs.writeFileSync(
        path.join(__dirname, "..", "assets", `hero-${name}.svg`),
        renderSvg(lines, theme)
      );
    });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

void main();
