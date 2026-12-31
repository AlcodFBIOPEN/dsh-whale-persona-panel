# Security Policy

## Reporting a vulnerability

Please do not publish sensitive details in a public issue. Use GitHub's private vulnerability reporting for this repository:

https://github.com/AlcodFBIOPEN/dsh-whale-persona-panel/security/advisories/new

If private reporting is not available, open an issue that only describes the problem in general terms and ask for a private channel. Please include the affected version, the plugin configuration, and the steps needed to reproduce the problem.

## Scope

`dsh-whale-persona-panel` is a local DeepSeek Harness plugin. It:

- stores character cards, avatars, memory and settings in the local data directory (`~/.dsh/persona-panel` by default, configurable via `dataDir`);
- does not upload that data automatically;
- calls the public GitHub API and npm registry only for the update-watch feature you configure;
- syncs character cards into the local QQ bridge settings file only when `syncBridge: true` is set in the plugin configuration (off by default).

Reports about these behaviours, path handling, avatar upload handling, or the plugin's web routes are in scope. Vulnerabilities in DeepSeek Harness itself or in third-party plugins should be reported to their respective maintainers.

## Supported versions

Only the latest release on the default branch (`main`) receives security fixes.
