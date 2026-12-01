# Windows setup correction for Home Ledger Free 1.0.10

This server installation-only correction fixes npm rejecting the quoted
`"install"` command while installing the optional project-local pnpm dependency.
The installer now executes npm's JavaScript entry point using Node directly
instead of passing quoted arguments through the Windows command shell.

The corrected server archive is:
`home-ledger-free-v1.0.10-code_3-server-source-windows-setup-fix-1.zip`.
Use its own matching `.sha256` file; earlier checksums do not apply.

The Windows setup script attached to `free-v1.0.10` downloads this corrected
archive. Download a fresh copy of that script before retrying. Stop any running
server before reinstalling. The managed installation folder is reused; household
data is not reset. An installation that already completed needs no update.

The APK, Android app version and code, original release tag, original source
archives, and Linux/macOS setup downloads are unchanged. No APK rebuild is
required. This correction does not add scheduled Windows external-drive backups.

Verification includes command-level regression tests and a Windows-hosted check
that downloads pnpm 10.26.1 into an isolated path containing spaces and verifies
its version. This does not substitute for a complete Windows 10 desktop
installation and shortcut acceptance test.
