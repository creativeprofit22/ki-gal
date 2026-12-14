import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { dirname, join, resolve, sep } from "node:path";

// Core's only runtime dependency may be zod; adding one means editing this list on purpose.
const ALLOWED_RUNTIME = ["zod"];

// Same extension set as boundary.test.ts so no core file escapes either scan.
const CORE_GLOB = "**/*.{ts,tsx,mts,cts}";
const TEST_FILE = /\.test\.[cm]?[jt]sx?$/;

const srcDir = import.meta.dir;
const shipped: [string, string][] = [];
for await (const rel of new Glob(CORE_GLOB).scan(srcDir)) {
  if (TEST_FILE.test(rel)) continue;
  shipped.push([rel.replaceAll("\\", "/"), await Bun.file(join(srcDir, rel)).text()]);
}

// Drops block comments and whole-line `//` comments so prose about a ban is not a hit.
const stripComments = (code: string) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const BANNED_GLOBALS: [string, RegExp][] = [
  ["network fetch", /\bfetch\s*\(/],
  ["process global", /\bprocess\s*(\?\.|\.|\[)/],
  ["Bun global", /\bBun\s*(\?\.|\.|\[)/],
];

const importPattern = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["']([^"']+)["']/g;

function manifestProblems(manifest: Record<string, unknown>): string[] {
  const problems: string[] = [];
  const deps = Object.keys((manifest.dependencies as Record<string, string>) ?? {});
  for (const dep of deps) if (!ALLOWED_RUNTIME.includes(dep)) problems.push(`dependency ${dep}`);
  for (const key of ["peerDependencies", "optionalDependencies"])
    if (key in manifest) problems.push(key);
  return problems;
}

function outsideImports(rel: string, code: string): string[] {
  const hits: string[] = [];
  for (const match of stripComments(code).matchAll(importPattern)) {
    const spec = match[1] ?? "";
    const inside =
      spec.startsWith(".") &&
      (resolve(dirname(join(srcDir, rel)), spec) + sep).startsWith(srcDir + sep);
    if (!inside && !ALLOWED_RUNTIME.includes(spec)) hits.push(`${rel}: ${spec}`);
  }
  return hits;
}

function bannedGlobals(code: string): string[] {
  const clean = stripComments(code);
  return BANNED_GLOBALS.filter(([, re]) => re.test(clean)).map(([name]) => name);
}

describe("core dependency ban", () => {
  test("finds the package source", () => {
    expect(shipped.map(([rel]) => rel)).toContain("index.ts");
    for (const ext of ["ts", "tsx", "mts", "cts"]) {
      expect(new Glob(CORE_GLOB).match(`a/b.${ext}`)).toBe(true);
      expect(TEST_FILE.test(`a/b.test.${ext}`)).toBe(true);
    }
    expect(TEST_FILE.test("a/latest.ts")).toBe(false);
  });

  test(`runtime dependencies are only ${ALLOWED_RUNTIME.join(", ")}`, async () => {
    const manifest = await Bun.file(join(srcDir, "../package.json")).json();
    expect(manifestProblems(manifest)).toEqual([]);
  });

  test("source imports only allowed packages and files inside src", () => {
    expect(shipped.flatMap(([rel, code]) => outsideImports(rel, code))).toEqual([]);
  });

  test("source uses no fetch, process or Bun globals", () => {
    const hits = shipped.flatMap(([rel, code]) => bannedGlobals(code).map((n) => `${rel}: ${n}`));
    expect(hits).toEqual([]);
  });

  test("the checks catch planted bad examples", () => {
    expect(
      manifestProblems({ dependencies: { zod: "4.0.0", lodash: "4.17.21" }, peerDependencies: {} }),
    ).toEqual(["dependency lodash", "peerDependencies"]);
    expect(manifestProblems({ dependencies: { zod: "4.0.0" } })).toEqual([]);
    expect(
      outsideImports(
        "index.ts",
        [
          `import { readFileSync } from "node:fs";`,
          `import _ from "lodash";`,
          `import { x } from "../package.json";`,
          `import { z } from "zod";`,
          `import { y } from "./y";`,
          `// import { gone } from "lodash";`,
        ].join("\n"),
      ),
    ).toEqual(["index.ts: node:fs", "index.ts: lodash", "index.ts: ../package.json"]);
    expect(bannedGlobals(`await fetch("https://x")`)).toEqual(["network fetch"]);
    expect(bannedGlobals(`const key = process.env.KEY;`)).toEqual(["process global"]);
    expect(bannedGlobals(`Bun.file("x")`)).toEqual(["Bun global"]);
    expect(bannedGlobals(`// fetch("x") in a comment`)).toEqual([]);
  });
});
