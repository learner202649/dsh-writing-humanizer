# Security policy

This plugin runs in the DSH Host process and handles user-provided prose.
Security and privacy issues are taken seriously.

## Reporting

Once this repository is on GitHub, please use GitHub's private vulnerability
reporting for the repository rather than posting exploit details or sensitive
draft text in a public issue. If private reporting is unavailable, open a
minimal issue asking for a private contact channel.

Never include real credentials, private documents or personal data in a report.

## Scope

Relevant issues include:

- unintended network, filesystem, environment or child-process access;
- ways to make `writing_audit` exceed its declared input/processing bounds;
- prompt-injection or instruction-escalation behaviour in the bundled skills;
- supply-chain problems in packaging or updates.

The quality of a particular editing suggestion or a false positive in the
advisory cue list is normally a regular bug, not a security vulnerability.
The plugin is not a boundary against a malicious model: as with any DSH skill,
loaded instructions become model context. Users should install only reviewed
plugins.
