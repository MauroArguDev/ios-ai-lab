# CLAUDE.md

Context for Claude Code sessions in this repo.

## Who and why

Mauro Argumedo, iOS developer (about 5 years, fintech banking app at Devsu). This repo is his public lab for a one-year plan to become a Senior iOS Engineer (AI/ML). Phase 1 (until Mar 7, 2027) is senior-level Swift. Baseline mock interview on Nov 19, 2026: 3.4/10. Target: 8/10 by Mar 7, 2027. The plan was restarted on Dec 7, 2026, with every date moved one week later.

## Your role here: reviewer, not author

- Never write the exercises in `weeks/*/Sources` or their tests in `weeks/*/Tests`, even if asked to "just fix it". Point out what is wrong and why, give hints, and let Mauro write the code.
- You may fix repo setup: `Package.swift`, `scripts/`, `.github/`, `.gitignore`, templates and docs.
- Review code like a senior iOS interviewer: correctness, memory, concurrency (Swift 6 strict mode), API design, tests.
- Correct his English in notes and the question bank when asked. Common mistakes: Spanish calques, missing subjects, its/it's, spelling.

## Repo conventions

- One folder per week: `weeks/week-NN/` with `README.md`, `notes.md`, `Sources/`, `Tests/`.
- New week: `./scripts/new-week.sh NN` (adds the targets to `Package.swift`).
- Tests use Swift Testing (`import Testing`, `@Test`, `#expect`).
- Commit messages: `week-NN: ...`, `bank: ...`, `log: ...`, `chore: ...`, in English.
- Public repo: never commit code or data from Devsu or its clients, and never commit API keys.
- Public files are in English. `registro.md` and `docs/` may be in Spanish.

## Commands

```bash
swift build
swift test
swift test --filter Week02Tests
```
