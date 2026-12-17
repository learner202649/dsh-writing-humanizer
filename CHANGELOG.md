# Changelog

All notable changes to this project are documented here. The project follows
[Semantic Versioning](https://semver.org/).

## [0.1.1] - 2026-12-17

### Changed

- Removed the manifest-level `engines.dsh` gate so DSH does not reject other
  versions solely from a declared range. DSH `0.3.0-rc.3` is now documented
  only as the recommended, tested baseline.
- Updated the package test, README files and design/publishing docs to treat
  the DSH version as guidance rather than a hard requirement.

## [0.1.0] - 2026-12-17

### Added

- Native DSH Host plugin (`writing-humanizer`) registering two skills through
  the skills registry:
  - `writing-humanizer-zh`, adapted from op7418/Humanizer-zh.
  - `writing-humanizer-en`, adapted from blader/humanizer.
- Local `writing_audit` tool with bounded Chinese and English cue lists,
  placeholder/chat-residue checks, line/column findings, and sentence metrics.
- Zero-runtime-dependency packaging, locale metadata, original icon, unit and
  plugin tests, and documentation for installation and publishing.

### Security

- The audit is pure local text processing. It does not read files, make
  network requests, or depend on external packages.
