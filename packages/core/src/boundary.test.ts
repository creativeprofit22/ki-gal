import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { join, resolve, sep } from "node:path";

// Core stays pure: no disk, network, processes, other workspaces or UI.
const coreDir = resolve(import.meta.dir, "..");

// The two scanner tests must read files themselves, so they are the only exemptions.
const scanners = new Set(["boundary.test.ts", "dependency-ban.test.ts"]);

// Same extension set as dependency-ban.test.ts so no core file escapes either scan.
const CORE_GLOB = "src/**/*.{ts,tsx,mts,cts}";

const forbiddenPackages = [
  /^(node:)?fs(\/promises)?$/,
  /^(node:)?(http|https|http2|net|dgram|dns|tls)$/,
  /^(node:)?(child_process|worker_threads|cluster)$/,
  /^bun:(sqlite|ffi)$/,
  /^bun$/,
  /^(react|react-dom|preact|solid-js|svelte|vue)(\/|$)/,
  /^(styled-components|lit|framer-motion|motion|shadcn)(\/|$)/,
  /^(react|preact|solid)-/,
  /^lucide-/,
  /^@(radix-ui|mui|headlessui|emotion|chakra-ui|mantine|base-ui)\//,
  /^@(vue|sveltejs|solidjs)\//,
  /^@tanstack\/react-/,
];

const importPattern = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["']([^"']+)["']/g;

function forbiddenImports(source: string, fileDir: string): string[] {
  const hits: string[] = [];
  for (const match of source.matchAll(importPattern)) {
    const spec = match[1] ?? "";
    const leavesCore =
      spec.startsWith(".") && !(resolve(fileDir, spec) + sep).startsWith(coreDir + sep);
    const otherWorkspace =
      spec.startsWith("@ki-gal/") && spec !== "@ki-gal/core" && !spec.startsWith("@ki-gal/core/");
    if (leavesCore || otherWorkspace || forbiddenPackages.some((re) => re.test(spec))) {
      hits.push(spec);
    }
  }
  return hits;
}

async function coreFiles(): Promise<string[]> {
  const files: string[] = [];
  for await (const rel of new Glob(CORE_GLOB).scan(coreDir)) {
    const name = rel.replaceAll("\\", "/").split("/").pop() ?? "";
    if (!scanners.has(name)) files.push(rel.replaceAll("\\", "/"));
  }
  return files.sort();
}

describe("packages/core import boundary", () => {
  test("the scan finds core source", async () => {
    expect(await coreFiles()).toContain("src/index.ts");
    for (const ext of ["ts", "tsx", "mts", "cts"])
      expect(new Glob(CORE_GLOB).match(`src/a/b.${ext}`)).toBe(true);
  });

  test("the matcher flags planted bad imports and passes good ones", () => {
    const sample = [
      `import { readFileSync } from "node:fs";`,
      `import { readFile } from "fs/promises";`,
      `import http from "node:http";`,
      `const net = require("net");`,
      `import { spawn } from "node:child_process";`,
      `import { Worker } from "worker_threads";`,
      `import { Database } from "bun:sqlite";`,
      `import { Glob } from "bun";`,
      `import { x } from "@ki-gal/cli";`,
      `export * from "../../../scripts/budget";`,
      `import React from "react";`,
      `const ui = await import("lucide-react");`,
      `import { useQuery } from "@tanstack/react-query";`,
      `import { ok } from "./fine";`,
      `import { z } from "zod";`,
      `import { test } from "bun:test";`,
      `import { toId } from "@ki-gal/core";`,
    ].join("\n");
    expect(forbiddenImports(sample, join(coreDir, "src"))).toEqual([
      "node:fs",
      "fs/promises",
      "node:http",
      "net",
      "node:child_process",
      "worker_threads",
      "bun:sqlite",
      "bun",
      "@ki-gal/cli",
      "../../../scripts/budget",
      "react",
      "lucide-react",
      "@tanstack/react-query",
    ]);
  });

  test("no core file imports disk, network, processes, other workspaces or UI", async () => {
    const violations: string[] = [];
    for (const rel of await coreFiles()) {
      const file = join(coreDir, rel);
      const hits = forbiddenImports(await Bun.file(file).text(), resolve(file, ".."));
      violations.push(...hits.map((spec) => `${rel}: ${spec}`));
    }
    expect(violations).toEqual([]);
  });
});
