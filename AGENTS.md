# AGENTS.md — ki-gal

- ki-gal is a domain-agnostic build kit: a boilerplate with a proven architecture, plus generators and checks that let a programmatic shape do the heavy lifting, for new builds and, later, ports.
- Stack: Bun + TypeScript 7, oxlint, oxfmt, zod. Proprietary (see `LICENSE`).
- What it is and what comes later: [docs/VISION.md](docs/VISION.md). One name per idea: [docs/CONTEXT.md](docs/CONTEXT.md).
- These rules exist so ki-gal never becomes a compliance machine: checks are cheap and targeted, the agent helps, it does not police.

## Principles (hard rules; breaking one is a bug)

- Fast: speed is a feature; see Speed below.
- Reliable: same behaviour every run; failures are loud and say how to fix them.
- Deterministic: the same input gives the same output, byte for byte.
- Lean: few files, few layers, small docs.
- Mean: minimal dependencies and moving parts; every dependency earns its place with a timing.
- Secure: secrets never logged or committed; no shell strings, argument arrays only.
- No over-engineering: build what the current phase needs, nothing speculative.
- Cheap in tokens: short tool descriptions, short results, no repeated context.
- Observable: plain log lines with timings (`generate done in 41 ms`), no dashboards.

## Criteria and what enforces them

Every principle that can be checked is a test or a bench, not a sentence. When a rule here becomes checkable, add the check and name it in this table. Fill the "Check" column as each one lands.

| Criterion                  | Check                                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Fast                       | `scripts/budget.ts` (test suite under 10 s); bench configs .gg/bench/test.json, .gg/bench/typecheck.json, .gg/bench/edit-loop.json |
| Light on memory            | bench peak memory: .gg/bench/harness.json, .gg/bench/generator.json                                                                |
| Lean and mean              | `packages/core/src/dependency-ban.test.ts`; bench install config .gg/bench/install.json for each new dependency                    |
| Secure                     | `scripts/no-shell.test.ts`; pre-commit secret scan (gitleaks in `.githooks/pre-commit`)                                            |
| Reliable and deterministic | old-versus-new harness; generator byte-identical test; bench failure count .gg/bench/flaky.json over repeated test runs            |
| Clean architecture         | `packages/core/src/boundary.test.ts`                                                                                               |
| No drift                   | enumeration tests (see Drift)                                                                                                      |
| Cheap in tokens (AX)       | benchmaxxxing agent mode (generator run)                                                                                           |

## Architecture (from ummea and supah-drivah)

- Contracts first: data shapes and definitions are zod schemas; types, JSON Schema and agent tool schemas come from them.
- Pure core: logic lives in `packages/core`, with no disk, network, processes or UI. The boundary test enforces it.
- Thin shell: input and output live outside the core, behind a small contract with a fake for tests.
- Registry over code: when many things share a shape, write one runner and one small definition per thing.
- Code generation only when a definition can't be plain data.

## Programmatic shapes

- First instance: build it by hand. Second: by hand, noting what differed. Third: extract the shape (definition, runner, generator if needed).
- A parameter is added only after two real instances needed different values. Levels, lowest first: values, choices from a fixed list, small code slots. Every parameter has a default and is checked by zod.
- If parameters start depending on each other, split the shape instead.
- Every shape ships with: the definition schema, the runner, a check that runs every instance, and its gaps as one-line entries in `docs/VISION.md`.
- Every speed-up or rewrite is proven with the old-versus-new harness: seeded random inputs, both versions, compared as JSON.

## Drift

- Lists that cross a boundary (TypeScript and another language, code and docs, process and process) come from one source: generate both sides, don't sync them.
- Where a side is hand-written, an enumeration test lists the ids on both sides and fails on any difference.
- Hand-maintained lists (such as a dependents map) get an enumeration test too.
- Don't test prose; turn a rule into a check when it becomes checkable.

## Gates

- A gate (an edit-time hook) is added only after an agent actually skipped the step it guards; name that occasion in a comment.
- A gate checks a precondition with a file read; it never runs builds or tests. Its refusal names the exact command to run next.
- Every gate is timed with `/bench`; a slow gate is a bug.

## Agent experience (AX)

- Agents are first-class users of tools, errors and docs.
- Tool and error text is short and names the fix. Results are short.
- Fixed-list choices over free strings; small schemas.
- Agent tools come from the same definitions as the human surfaces, so they can't drift.

## Sources (hard rule)

- Take patterns from ummea (`E:/Projects/ummea`), supah-drivah (`E:/Projects/supah-drivah`) and supah-crm's action registry (`E:/Projects/supah-crm`, `.gg/plans/action-registry.md`). Read them; never edit them.
- Take mechanics and shapes, not project-specific layers (uimaxxxing rules, video or CRM domain code).
- The old Rust and TypeScript video editor is a list of mistakes, not a source of structure: no gates-everywhere, no full-suite runs on every change, no scorecards or repair loops.

## Speed

- Pre-commit hook: a few seconds.
- Unit test suite: under 10 s; `bun run test` fails past it.
- Edit-to-test loop: under 20 s.
- A slow test is a bug: fix or split it, don't skip it.
- `/bench` measures more than speed: time, CPU, peak memory, failure counts, any number a command prints as `BENCH <name>=<n>`, and agent runs (success, tokens, estimated cost). Use the measure that fits the criterion.
- Every speed number comes from `/bench` (`bench run .gg/bench/<name>.json`; else `bun E:/Projects/benchmaxxxing/bin/bench.ts`). Quote its output as printed; never compute or round numbers yourself.
- Dev-loop configs live in `.gg/bench/`; the baseline goes in `docs/benchmarks/dev-loop.md`.
- Roadmap phases that touch a hot path (generators, harness, dev loop) put a `/bench` run in doneWhen; results go in `docs/benchmarks/`.

## Ports

- ki-gal runs no server today. If it ever needs a fixed port, reserve it in `E:/Projects/ports.json` under `ki-gal` first.

## No ceremony

- No evidence folders, no run archives in git.
- No per-feature check scripts unless they caught a real bug.
- Scratch, plans and run output go in git-ignored `.gg/`.
- Keep docs small: this file stays under 20 KB.

## Commands

- `bun install`: install dependencies.
- `bun run typecheck`, `bun run lint`, `bun run format` (writes), `bun run format:check`, `bun run test` (fails past 10 s).
- `bun run check`: the gate; runs typecheck, lint, format:check and test (also what CI runs).

## Git and CI

- Local `bun run check` is the gate; never wait for GitHub CI.
- Never commit with `--no-verify`.
- The pre-push hook checks only the workspaces a push touches, and everything when unsure.

## Roadmap

- When a phase meets every doneWhen item (checked locally, with evidence), mark it Done right away with `roadmap_status`; this is standing authorization, don't ask first.
- If an item can't be verified, report it and leave the phase open.
- Only version 1 items in `docs/VISION.md` become phases; later items stay there until the owner moves them.
- When drafting phases, add a research phase (`<AREA>-R<n>`) first only where the approach is unsettled (the open questions in `docs/VISION.md`). It runs `/steroids`, then `/research2` (decision mode), into `docs/research/<area>.md`, and answers one question. Skip it when existing research or code settles the approach.
