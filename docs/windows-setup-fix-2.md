# Windows setup correction 2 for Home Ledger Free 1.0.10

This server installation-only correction replaces the Unix-only `sh -c ...`
root `preinstall` hook in `package.json` with the cross-platform Node script
`scripts/verify-pnpm.mjs`. On a standard Windows 10 or Windows 11 PC without
`sh` installed, `pnpm install --frozen-lockfile` previously failed with
`'sh' is not recognized as an internal or external command`.

The corrected server archive is:
`home-ledger-free-v1.0.10-code_3-server-source-windows-setup-fix-2.zip`.
Use its own matching `.sha256` file; earlier checksums do not apply.

The Windows setup script attached to `free-v1.0.10` downloads this corrected
archive. Download a fresh copy of that script before retrying. Stop any running
server before reinstalling. The managed installation folder is reused; household
data is not reset. An installation that already completed needs no update.

The APK, Android app version and code, original release tag, original source
archives, `windows-setup-fix-1` archive, and Linux/macOS setup downloads are
unchanged. No APK rebuild is required.

Verification includes unit tests for `scripts/verify-pnpm.mjs` and a
Windows-hosted GitHub Actions run that strips `sh` from `PATH`, installs
project-local pnpm 10.26.1, runs `pnpm install --frozen-lockfile`, and builds
`@workspace/api-server`.
