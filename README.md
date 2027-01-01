<p align="center">
  <img src="assets/icon.svg" alt="" height="128">
</p>

<h1 align="center">Preflight</h1>

<p align="center">
  Catch App Store rejection risks before you submit.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@yakisan/preflight"><img alt="npm version" src="https://img.shields.io/npm/v/@yakisan/preflight?style=flat-square&label=npm&color=1f2328"></a>
  <a href="https://github.com/yunusemreyakisan/preflight/actions/workflows/ci.yml"><img alt="CI status" src="https://img.shields.io/github/actions/workflow/status/yunusemreyakisan/preflight/ci.yml?style=flat-square&label=ci"></a>
  <a href="https://hypercommit.com/preflight"><img alt="Hypercommit" src="https://img.shields.io/badge/Hypercommit-DB2475?style=flat-square"></a>
</p>

<p align="center">
  <sub>Native iOS · Flutter · React Native</sub>
</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
    <img alt="A Preflight scan that blocks a submission and lists three things to fix" src="assets/hero-light.svg">
  </picture>
</p>

<br>

<p align="center">
  <strong>Verdict first.</strong> See whether to submit, review, or stop, what to fix, and the Apple guideline behind it.<br>
  <strong>No setup.</strong> It reads your Xcode project, privacy manifest, StoreKit file, and screenshots.<br>
  <strong>Repeatable.</strong> 35 fixed rules. The same inputs always give the same result.<br>
  <strong>Ready for CI.</strong> Exit codes, JSON, baseline diffs, and GitHub annotations are built in.
</p>

<br>

## Installation

Run it from your app's root folder. Requires Node.js 20 or later.

```sh
npx @yakisan/preflight scan
```

Or install it globally:

```sh
npm install -g @yakisan/preflight
preflight scan
```

On the first run in a terminal, Preflight offers to connect to App Store Connect. To scan local files only, add `--skip-app-store-connect`.

## What it checks

| Area | Examples |
| --- | --- |
| **Reviewer access** | Demo account, login steps, contact details, region limits |
| **Completeness** | Placeholder content, broken flows, minimum iOS version |
| **Metadata** | Screenshots, name and keyword limits, competitor names, localizations |
| **Privacy** | Privacy policy, tracking, required reason APIs, account deletion, third-party AI |
| **Purchases** | Subscription terms, restore, free trials, external purchase links |
| **Content** | Age rating, moderation of user-generated content |

Rules were last checked against Apple's published requirements on January 1, 2027. Run `preflight rules` to see each rule and its guideline.

Some checks depend on facts that files can't show, such as whether users can delete their account. Preflight reports those as **not verified** until you add them to the [config file](#configuration). It doesn't judge design quality or content policy, and a clean result doesn't guarantee approval.

## Commands

| Command | Purpose |
| --- | --- |
| `preflight scan` | Scan the project and report submission risk |
| `preflight rules` | List all rules with their guidelines |
| `preflight init` | Create a config file to fill in |

Options for `scan`:

| Option | Effect |
| --- | --- |
| `--verbose` | Show evidence, unverified facts, suggested review notes, and App Store Connect details |
| `--json` | Print the full report as JSON |
| `--ci` | Print a short report with one finding per line |
| `--strict` | Treat medium risk as a failure |
| `--baseline <path>` | Show what changed since an earlier JSON report |
| `--annotations github` | Add findings to the GitHub Actions log |
| `--skip-app-store-connect` | Use local files only |
| `-c, --config <path>` | Use a config file from another location |

`--lang tr` switches the output to Turkish, and `--plain` turns off colors and symbols. Both work with every command.

## Continuous integration

```yaml
- name: Preflight
  run: npx @yakisan/preflight scan --ci --annotations github
```

| Exit code | Meaning |
| --- | --- |
| `0` | Low risk |
| `1` | Medium risk |
| `2` | High risk, a failed scan, or medium risk with `--strict` |

To report only what changed, save a report and compare against it later:

```sh
preflight scan --json > preflight-report.json
preflight scan --baseline preflight-report.json
```

## Configuration

The config file is optional. Use it for facts Preflight can't find in your project. Values you set here override what it detects.

```sh
npx @yakisan/preflight init
```

This creates `preflight.config.json` with every value set to `null`, which means not answered. Fill in what you know, and use `[]` for an empty list. For example:

```json
{
  "appCapabilities": {
    "loginRequired": true,
    "accountCreationPresent": true,
    "accountDeletionPresent": true
  },
  "review": {
    "demoAccount": {
      "username": "reviewer@example.com",
      "password": "password123"
    },
    "contact": {
      "name": "Release Team",
      "email": "mobile@example.com"
    },
    "notes": "Sign in with the demo account, then open Settings > Upgrade to see the paywall.",
    "loginInstructions": "Tap Sign In and use the demo account."
  },
  "privacy": {
    "policyUrl": "https://example.com/privacy",
    "thirdPartyAiSharing": false
  }
}
```

If the file contains real reviewer credentials, add it to `.gitignore`.

<details>
<summary>App Store Connect</summary>

<br>

When connected, Preflight compares your local values with review notes, metadata, screenshots, territories, and in-app purchases in App Store Connect.

Guided setup saves your key ID, issuer ID, and the path to your `.p8` key in `~/.config/preflight/app-store-connect.json`. It doesn't run in CI. There, set these environment variables, which also take priority over the saved file:

| Variable | Value |
| --- | --- |
| `ASC_ISSUER_ID` | Issuer ID |
| `ASC_KEY_ID` | Key ID |
| `ASC_PRIVATE_KEY` or `ASC_PRIVATE_KEY_PATH` | The key itself, or the path to it |
| `ASC_APP_ID` | Optional. Selects the app directly instead of by bundle ID |

</details>

<details>
<summary>Languages</summary>

<br>

English and Turkish are complete. `de`, `fr`, `es`, `it`, `pt-BR`, `ja`, `ko`, and `zh-CN` are partly translated and use English for the rest.

</details>

<details>
<summary>Build from source</summary>

<br>

```sh
git clone https://github.com/yunusemreyakisan/preflight && cd preflight
npm ci
npm run verify
```

`npm run render:hero` regenerates the image above from real scan output.

</details>

<br>

<p align="center">
  <sub><a href="LICENSE">MIT License</a> · Not affiliated with Apple.</sub>
</p>
