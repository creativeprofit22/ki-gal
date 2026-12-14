# Dev-loop benchmarks

Baseline for the dev loop, measured with `/bench` (`bun E:/Projects/benchmaxxxing/bin/bench.ts run .gg/bench/<name>.json`; `bench` is not on PATH here). Numbers are pasted exactly as `/bench` printed them.

- Date: 2026-12-14.
- Machine: Intel Core i7-8700, GTX 1080, Windows 10 Pro (10.0.19045); the repo sits on `E:`, a spinning hard disk.
- Bun 1.4.5, TypeScript 7.0.2.

## Method

- Each config except `check.json` races `base` against `yours`. `base` runs in `KIGAL_BASE_DIR` (default: this repo), so this baseline is the same tree raced against itself. To check a change for slowdowns, point `KIGAL_BASE_DIR` at a checkout of the older commit.
- The older checkout needs `bun install --minimum-release-age=172800` first (`tsc` lives in `node_modules`): `git worktree add ../ki-gal-base <commit> && (cd ../ki-gal-base && bun install --minimum-release-age=172800)`, then `KIGAL_BASE_DIR=../ki-gal-base bun E:/Projects/benchmaxxxing/bin/bench.ts run .gg/bench/typecheck.json`. `edit-loop.json` can only compare against commits that contain `scripts/edit-timing.ts`.
- [`test.json`](../../.gg/bench/test.json): `bun test --parallel` (what `bun run test` runs, without the budget wrapper), wall time.
- [`check.json`](../../.gg/bench/check.json): the exception; it races `bun-test` (`bun test --parallel`) against `check` (`bun run check`) in this tree, wall time, to show what the full gate costs over the tests alone. It has no `base` and ignores `KIGAL_BASE_DIR`.
- [`typecheck.json`](../../.gg/bench/typecheck.json): `bun run typecheck`, wall time. `incremental` is on, so this is a warm-cache typecheck.
- [`edit-loop.json`](../../.gg/bench/edit-loop.json): `bun scripts/edit-timing.ts packages/core/src/index.ts` appends a comment to the file, times `bun run typecheck` then `bun test --parallel`, restores the file and prints `BENCH editLoopMs=` (plus `typecheckMs` and `testMs`).
- [`install.json`](../../.gg/bench/install.json): `bun install --frozen-lockfile` on a warm cache, wall time.
- [`flaky.json`](../../.gg/bench/flaky.json): `bun test --parallel` for both, with `onFailure: "count"`, so a failed run is counted instead of stopping the race; the "Runs that worked" table shows any flaky test.
- `timeoutFactor` is 20 on every config: with bench's default of 5, slow spinning-disk runs went past the time limit in ummea.

## Budgets (AGENTS.md Speed)

- Tests under 10 s: met (`test` 357 ms).
- Edit-to-test under 20 s: met (`edit-loop` 780 ms).
- Flaky: every run worked (base 13 of 13, yours 10 of 10).

## test

```text
bench: comparing yours with base, up to 30 runs, seed 1
**yours and base are the same speed: any difference is under 18% (sure).**

🟢 = yours better · ⚪ = about even · 🔴 = yours worse · ❔ = not sure. "67% less" means yours needs 33 where the other needs 100.

## ⚡ Time

| Item | yours | vs base |
|---|---|---|
| All items (tested) | 357 ms | ⚪ about even |
| all | 357 ms | ⚪ about even (base 364 ms) |

Only the first row is a tested answer; the item rows compare medians and are information only.

## 📊 Other readings (information only)

| Reading | base | yours |
|---|---|---|
| CPU time | 500 ms | 500 ms |
| Peak memory | 223 MB | 224 MB |

Stopped after 12 of 30 runs.
136 runs re-done because the machine was busy. 24 runs skipped because the machine stayed busy.
exit=0
```

## typecheck

```text
bench: comparing yours with base, up to 30 runs, seed 1
**yours and base are the same speed: any difference is under 19% (sure).**

🟢 = yours better · ⚪ = about even · 🔴 = yours worse · ❔ = not sure. "67% less" means yours needs 33 where the other needs 100.

## ⚡ Time

| Item | yours | vs base |
|---|---|---|
| All items (tested) | 454 ms | ⚪ about even |
| all | 454 ms | ⚪ about even (base 461 ms) |

Only the first row is a tested answer; the item rows compare medians and are information only.

## 📊 Other readings (information only)

| Reading | base | yours |
|---|---|---|
| CPU time | 1.07 s | 1 s |
| Peak memory | 186 MB | 179 MB |

Stopped after 14 of 30 runs.
18 runs re-done because the machine was busy.
exit=0
```

## check

```text
bench: comparing check with bun-test, up to 10 runs, seed 1
**No clear answer: check is between 284% slower and 238% slower than bun-test (not sure).**

🟢 = check better · ⚪ = about even · 🔴 = check worse · ❔ = not sure. "67% less" means check needs 33 where the other needs 100.

## ⚡ Time

| Item | check | vs bun-test |
|---|---|---|
| All items (tested) | 1.17 s | ❔ not sure (−284 to −238%) |
| all | 1.17 s | 🔴 **261% more** (bun-test 325 ms) |

Only the first row is a tested answer; the item rows compare medians and are information only.

## 📊 Other readings (information only)

| Reading | bun-test | check |
|---|---|---|
| CPU time | 453 ms | 1.86 s |
| Peak memory | 218 MB | 301 MB |

Stopped after 9 of 10 runs.
37 runs re-done because the machine was busy. 4 runs skipped because the machine stayed busy.
exit=0
```

## edit-loop

```text
bench: comparing yours with base, up to 20 runs, seed 1
**No clear answer: yours is between 15% higher and 8.5% lower on editLoopMs than base (not sure).**

🟢 = yours better · ⚪ = about even · 🔴 = yours worse · ❔ = not sure. "67% less" means yours needs 33 where the other needs 100.

## ⚡ editLoopMs

| Item | yours | vs base |
|---|---|---|
| All items (tested) | 780 ms | ❔ not sure (−15 to 8.5%) |
| packages/core/src/index.ts | 780 ms | ⚪ about even (base 799 ms) |

Only the first row is a tested answer; the item rows compare medians and are information only.

## 📊 Other readings (information only)

| Reading | base | yours |
|---|---|---|
| Wall time | 875 ms | 846 ms |
| CPU time | 1.61 s | 1.61 s |
| Peak memory | 248 MB | 255 MB |
| typecheckMs | 464 ms | 456 ms |
| testMs | 313 ms | 314 ms |

Stopped after 20 of 20 runs.
21 runs re-done because the machine was busy.
exit=0
```

## install

```text
bench: comparing yours with base, up to 20 runs, seed 1
**yours and base are the same speed: any difference is under 7.5% (sure).**

🟢 = yours better · ⚪ = about even · 🔴 = yours worse · ❔ = not sure. "67% less" means yours needs 33 where the other needs 100.

## ⚡ Time

| Item | yours | vs base |
|---|---|---|
| All items (tested) | 111 ms | ⚪ about even |
| all | 111 ms | ⚪ about even (base 115 ms) |

Only the first row is a tested answer; the item rows compare medians and are information only.

## 📊 Other readings (information only)

| Reading | base | yours |
|---|---|---|
| CPU time | 109 ms | 109 ms |
| Peak memory | 37 MB | 37 MB |

Stopped after 19 of 20 runs.
17 runs re-done because the machine was busy.
exit=0
```

## flaky

```text
bench: comparing yours with base, up to 20 runs, seed 1
**yours and base are the same speed: any difference is under 12% (sure).**

🟢 = yours better · ⚪ = about even · 🔴 = yours worse · ❔ = not sure. "67% less" means yours needs 33 where the other needs 100.

## ⚡ Time

| Item | yours | vs base |
|---|---|---|
| All items (tested) | 345 ms | ⚪ about even |
| all | 345 ms | ⚪ about even (base 364 ms) |

Only the first row is a tested answer; the item rows compare medians and are information only.

## ✅ Runs that worked

| Item | base | yours |
|---|---|---|
| all | ✅ 13 of 13 | ✅ 10 of 10 |
| 🏆 Score | 13 of 13 | 10 of 10 |

## 📊 Other readings (information only)

| Reading | base | yours |
|---|---|---|
| CPU time | 484 ms | 469 ms |
| Peak memory | 226 MB | 214 MB |

Stopped after 10 of 20 runs.
38 runs re-done because the machine was busy. 6 runs skipped because the machine stayed busy.
exit=0
```
