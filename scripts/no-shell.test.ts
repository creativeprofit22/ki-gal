import { expect, test } from "bun:test";
import { Glob } from "bun";
import { join, resolve } from "node:path";

// Process launches go through Bun.spawn with an argument array; nothing reaches a shell.
const root = resolve(import.meta.dir, "..");

const forbidden: [string, RegExp][] = [
  ["shell option", /\bshell\s*:/],
  ["exec()", /\bexec(Sync)?\s*\(/],
  ["cmd /c", /\bcmd(\.exe)?["',\s]+\/[ck]\b/i],
  ["sh -c", /\b(ba)?sh["',\s]+-c\b/],
  ["string-form spawn", /\bspawn(Sync)?\s*\(\s*["'`]/],
  ["child_process", /child_process/],
  ["Bun shell", /\bBun\.\$|\$`|import\s*\{[^}]*\$[^}]*\}\s*from\s*["']bun["']/],
];

async function sourceFiles(): Promise<string[]> {
  const files: string[] = [];
  for await (const raw of new Glob("{packages,scripts}/**/*.ts").scan(root)) {
    const rel = raw.replaceAll("\\", "/");
    if (rel.endsWith(".test.ts") || rel.includes("node_modules/")) continue;
    files.push(rel);
  }
  return files.sort();
}

test("the scan covers packages and scripts", async () => {
  expect(await sourceFiles()).toEqual(
    expect.arrayContaining(["scripts/budget.ts", "packages/core/src/index.ts"]),
  );
});

test("no source file hands a command line to a shell", async () => {
  const hits: string[] = [];
  for (const rel of await sourceFiles()) {
    const source = await Bun.file(join(root, rel)).text();
    for (const [name, pattern] of forbidden) if (pattern.test(source)) hits.push(`${rel}: ${name}`);
  }
  expect(hits).toEqual([]);
});

test("the patterns catch planted shell use", () => {
  const samples = [
    `spawn("ffmpeg -i x", { shell: true })`,
    `execSync("dir")`,
    `Bun.spawn(["cmd", "/c", name])`,
    `Bun.spawn(["sh", "-c", line])`,
    "Bun.spawnSync(`ffmpeg ${args}`)",
    `import { spawn } from "node:child_process"`,
    "await Bun.$`ls`",
  ];
  for (const sample of samples)
    expect(
      forbidden.some(([, p]) => p.test(sample)),
      sample,
    ).toBe(true);
  for (const good of [`Bun.spawn([exe, ...args])`, `Bun.spawnSync(["git", "diff"])`])
    expect(
      forbidden.some(([, p]) => p.test(good)),
      good,
    ).toBe(false);
});
