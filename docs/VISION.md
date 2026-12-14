# Vision

What ki-gal is, what version 1 builds, what waits, and what is still open. Roadmap phases come only from Version 1; the rest stays here until the owner moves it.

## The idea

Most builds rebuild the same things by hand, one at a time, with an agent. ki-gal lets a programmatic shape do the heavy lifting: build the first instance by hand, extract the shape at the third, then add each new thing as one small definition that a runner (or, where needed, a generator) turns into working, checked code. The same pieces later carry builds to other targets and bring older builds up to standard.

## Version 1

- The boilerplate: Bun + TypeScript 7 workspace with a pure core, a thin shell behind contracts with fakes, and the fast dev loop (check script, 10 s test budget, git hooks, change-only pre-push).
- Dev-loop benchmark baseline with `/bench`, in `docs/benchmarks/dev-loop.md`.
- Criteria checks: import boundary, dependency ban, no shell strings, secrets, test budget.
- The registry pattern: definition schema, registry with unique ids, runner, and descriptions that give agent tools and JSON Schema from the same definition.
- The harness: seeded random inputs generated from definition schemas, two versions compared as JSON (TypeScript only in version 1).
- Enumeration tests for every list that crosses a boundary.
- One shell contract with a fake: the generator writes files through it, so tests never touch the real disk.
- A reusable gate shape (path pattern, file-read precondition, refusal that names the next command), unused until an agent actually skips a step.
- One generator: "add a definition" (schema entry, test and wiring).
- Proof the kit works: a benchmaxxxing agent run comparing an agent adding definitions with and without the generator (success, tokens, estimated cost).

## Later, in rough order

1. Retrofit old builds: first run ki-gal's criteria checks on an old build as an audit; then a same-language port through the spec.
2. Port extractor: reads existing TypeScript into definitions. Proven first by a round trip: extract a TypeScript build, regenerate TypeScript, compare.
3. A second target (Rust): generated types from the same schemas; the harness gains a JSON-over-standard-input runner for other languages; function bodies ported one at a time, verified against the TypeScript original.
4. Build insight cards: small deterministic detectors that turn repeated work into a suggestion with one action (for example, "5 one-off edit scripts this week: make a generator", "tests went from 3 s to 8 s after this commit"). Git is the undo.
5. Connect `/unbox2` to the benchmark tool, so new ideas are tested, not just listed.
6. AX measurement beyond the generator: benchmaxxxing agent mode comparing tool and instruction variants by success, tokens and estimated cost.
7. Improvement loops: benchmaxxxing's loop mode (an agent edits allowed files, tests and bench decide, held-out items catch overfitting) as the evaluator for /unbox2 ideas.

## Settled decisions

- Stack: Bun + TypeScript 7, oxlint, oxfmt, zod (same as ummea; nothing to research).
- Licence: proprietary.
- Architecture: pure core, contracts with fakes, thin shell. ummea and supah-drivah reached it independently.
- Registry first, code generation only when a definition can't be data.
- Extract a shape at the third instance, not the first.
- Drift is prevented from day one, but only for lists that cross a boundary.
- Gates only after a real skipped step; file reads only.
- Research happens inside Roadmap phases for open questions, not up front.
- The old video editor is a list of mistakes, not a source.

## Open questions (each becomes one research phase when its phase comes up)

- Definition format: zod as the source of truth, or plain JSON Schema with zod derived from it.
- How a generator writes code: text templates, or edits to the syntax tree.
- How the harness talks to code in other languages (likely JSON over standard input and output; confirm before the Rust target).

## Lateral thinking

- Stays in `/unbox2` (`E:/Projects/outside-box-patterns/`), not in ki-gal.
- The idea: find the conflict, force far-apart combinations, then throw most ideas away with a cheap evaluator. Define the evaluator before generating ideas.
- How ki-gal connects: its harness and `/bench` configs are the evaluators; its insight cards (Later 4) feed `/unbox2 evolve`.
- Research to rely on, to verify before use: Si, Yang and Hashimoto (2024) on LLM research ideas (more novel, slightly less feasible, heavy repetition); Doshi and Hauser (2024, Science Advances) on AI help making work more alike; FunSearch and AlphaEvolve (DeepMind) on LLMs paired with automatic evaluators; TRIZ for conflict framing.

## Gaps

- None yet. One line per gap: what a shape can't express, where it was found.
