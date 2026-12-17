# Contributing

Thanks for considering a contribution.

## Ground rules

- Keep the plugin local, dependency-free and honest about what it can prove.
  Do not add an “AI probability”, detector bypass, hidden network call or
  automatic fabricated detail.
- Editing examples and cues should respect context and author voice. A rule
  that catches every occurrence of a common word is not a good rule.
- Do not change vendored upstream skill bodies without a deliberate upstream
  version bump and updated provenance.

## Changing audit rules

1. Edit `src/rules.js` (or the formatting in `src/audit.js`).
2. Add or update tests in `test/audit.test.js`, including a clean sample that
   should not trigger the new cue.
3. Run `npm test` with Node 20+.
4. If a rule changes the user-facing sample output in README, update both
   `README.md` and `README.zh.md`.

Messages should be written in both Chinese and English. Explanations should say
what to check rather than command a deletion. Avoid claims that a cue proves
AI authorship.

## Updating bundled skills

The two skill bodies are vendored MIT content:

- Chinese: [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh)
- English: [blader/humanizer](https://github.com/blader/humanizer)

Update the pinned commits and metadata in `scripts/update-upstream-skills.py`,
run it, then read the diff of `skills/*/SKILL.md` and `UPSTREAM.json`. Record
the change in `CHANGELOG.md`. Do not silently pull from `main`.

## Pull requests

- Keep changes focused; explain the user-visible effect and what you tested.
- Include environment information (DSH version, OS, Node version) for plugin
  API changes.
- By contributing you agree your changes are released under the MIT License.
