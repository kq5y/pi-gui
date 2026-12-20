# kq5y fork

This fork keeps the original pi-gui UI and shared Pi settings and updates its
bundled Pi SDK independently of the upstream app's release schedule. The
current baseline is Pi 1.10.0. The original project's MIT license and credit
remain unchanged.

## Install

Download the Apple Silicon DMG from
[Releases](https://github.com/kq5y/pi-gui/releases). The build runs on GitHub-hosted
macOS and publishes the DMG only after typechecks, driver tests, the model
registry check, an Electron extension UI test and package validation pass.
The build is not Developer ID signed or notarized. macOS may prevent opening
it. Do not disable Gatekeeper system-wide. Verify SHA256SUMS.txt against the
downloaded DMG; the checksum does not substitute for Apple code signing.
The fork intentionally uses its own release feed and calendar/run-number
app version; that version is distinct from the embedded Pi SDK version.
For example, release tag `v2026.12.4+kq5y` and DMG
`pi-gui-kq5y-2026.12.4-arm64.dmg` identify this fork. The macOS bundle
retains the numeric version `2026.12.4` for compatibility. Check for Updates
only reads this fork's releases, accepts legacy calendar tags and compares the
numeric version. Download opens the release page; it does not install updates.

Install the separate private extension with an authenticated Git client:

```sh
pi install git:github.com/kq5y/pi-codex-subscription
```

After an extension update, use `pi update --extensions` and restart the GUI.
In Workbench, add the Codex Subscription view. Its runtime indicator identifies
the bundled SDK. The extension is not bundled in this public repository and no
account credentials are needed by build or maintenance jobs.

## Automation

- [Fork maintenance](https://github.com/kq5y/pi-gui/actions/workflows/fork-maintenance.yml)
  runs daily at 18:23 UTC or manually. It merges upstream main, pins both Pi
  packages to the stable npm version, regenerates the pnpm lockfile, and pushes
  only after the checks pass. It never force-pushes. Merge conflicts, failed
  tests or branch protection stop the run; resolve them in the fork before
  retrying.
- [Fork macOS DMG](https://github.com/kq5y/pi-gui/actions/workflows/fork-macos.yml)
  runs on pushes to main or manual dispatch. Successful builds publish to
  this fork's own Releases with a SHA256 checksum. CI does not contact real
  ChatGPT accounts.

GitHub may disable scheduled workflows on forks until Actions is enabled.
The default token is sufficient for ordinary repository changes, but GitHub
may reject pushes that modify workflow files or protected branches. If
necessary, add a repository-scoped secret `FORK_SYNC_TOKEN` with access to
Contents, Actions and Workflows; use a fine-grained token limited to this fork.
A normal push made with that token triggers the DMG workflow. With the default
GITHUB_TOKEN, maintenance explicitly dispatches CI and the DMG build because GitHub suppresses
most recursive workflow triggering. Keep the secret out of logs and files.

## Local update

```sh
corepack enable
node scripts/fork/pin-pi.mjs
pnpm install --no-frozen-lockfile
pnpm typecheck
pnpm --filter @pi-gui/pi-sdk-driver test
pnpm --dir apps/desktop run verify:runtime-model-registry
```

Actual account OAuth, quota display and Daybreak requests require an authorized
account and separate live verification.
