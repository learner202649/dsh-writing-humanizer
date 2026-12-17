# Changelog

All notable changes to this project are documented here. The project follows
[Semantic Versioning](https://semver.org/).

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
