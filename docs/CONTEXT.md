# Glossary

One name per idea, in code, docs, tool text and agent prompts. Add a row before using a new idea's name anywhere.

| Term         | Meaning                                                                                                        | Not                       |
| ------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Shape        | A pattern many things share, extracted after the third instance: definition schema, runner, checks.            | template, pattern         |
| Definition   | The small data entry for one thing of a shape (one integration, one command), checked by zod.                  | config, spec              |
| Parameter    | One field of a definition: a value, a choice from a fixed list, or a small code slot.                          | option, setting           |
| Registry     | The list of every definition of a shape, with unique ids.                                                      | catalog                   |
| Runner       | The one generic piece of code that executes any definition of a shape.                                         | engine, executor          |
| Generator    | Code that writes source files from definitions, used only when a definition can't be plain data.               | scaffolder, template      |
| Target       | The language or output a generator writes (TypeScript first).                                                  | backend                   |
| Harness      | The old-versus-new check: seeded random inputs through both versions, outputs compared as JSON.                | fuzzer, differential test |
| Criterion    | A non-functional requirement (fast, lean, secure...) with the check that enforces it.                          | rule, NFR                 |
| Check        | A test, bench or gate that enforces a criterion and fails loudly.                                              | validation                |
| Enumeration test | A test that lists the ids on two sides of a boundary and fails on any difference.                          | parity check              |
| Gate         | An edit-time hook that refuses work until a precondition is met; reads files only.                             | guard, policy             |
| Core         | `packages/core`: pure logic, no disk, network, processes or UI.                                                |                           |
| Shell        | Everything outside the core that does input and output, behind a contract with a fake.                         | adapter layer             |
| Fake         | A test stand-in for a shell contract, with no real system behind it.                                           | mock                      |
| Gap          | Something a shape can't express yet; one line in `docs/VISION.md`.                                             |                           |
| Retrofit     | Bringing an older build up to ki-gal's criteria and shapes.                                                    | migration                 |
| Port         | Moving a build to another target.                                                                              | rewrite                   |
