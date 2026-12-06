# ios-ai-lab

My public lab on the way from iOS Developer to **Senior iOS Engineer (AI/ML)**.

I'm Mauro Argumedo, an iOS developer at Devsu working on a fintech banking app with 18,000+ active users. This repo tracks a one-year plan (November 2026 to November 2027): Swift at a senior level first, then on-device ML, LLM features and mobile system design.

Every exercise here is written by hand. AI only reviews.

## The plan

| Phase | Dates | Focus |
| --- | --- | --- |
| 1 | Nov 19, 2026 – Feb 28, 2027 | Senior-level Swift: memory, generics, concurrency, SwiftUI internals, architecture, testing |
| 2 | Mar 1 – May 30, 2027 | On-device ML (Create ML, Foundation Models, Vision, Core AI) and mobile system design |
| 3 | May 31 – Aug 29, 2027 | LLM features via API, a small backend, evals in CI |
| 4 | Aug 30 – Nov 28, 2027 | AI/ML specialization: MLX, quantization, fine-tuning, an open source package |

Progress is measured with weekly quizzes and mock interviews. Scores are logged in [registro.md](registro.md).

## What's inside

| Path | What it is |
| --- | --- |
| [`weeks/`](weeks) | One folder per week: goals, notes, exercises and tests |
| [`banco-preguntas.md`](banco-preguntas.md) | My senior Swift question bank, answered in my own words |
| [`registro.md`](registro.md) | Log of quiz, exam and mock interview scores |
| [`templates/`](templates) | Templates for each new week |
| [`docs/`](docs) | How this repo is organized and formatted |
| [`docs/tracker/`](docs/tracker) | Progress tracker for the plan: open `index.html` in a browser. Progress is saved only in that browser. Completing a day or saving a test score is checked against this repo on GitHub, so it needs an internet connection |

## Running the exercises

Requirements: Xcode 16 or later (Swift 6 toolchain).

```bash
swift build   # compile every week
swift test    # run every test
swift test --filter Week02Tests   # run one week
```

Or open `Package.swift` in Xcode and press `Cmd + U`.

The package uses Swift 6 language mode, so strict concurrency checking is on for every exercise.

The tracker has its own tests (Node 18 or later):

```bash
node --test docs/tracker/tests/*.test.js
```

## Progress

- [x] Week 1: baseline mock interview
- [ ] Week 2: value vs reference semantics, copy-on-write
- [ ] Week 3: memory, ARC, retain cycles
