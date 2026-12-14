import { expect, test } from "bun:test";
import { toId } from "./index";

test("lowercases a name into a kebab-case id", () => {
  expect(toId("Hello World")).toBe("hello-world");
});

test("collapses punctuation and spaces and trims the ends", () => {
  expect(toId("  Video -- Editor!! v2  ")).toBe("video-editor-v2");
});

test("gives the same id for the same name", () => {
  expect(toId("Some Name")).toBe(toId("Some Name"));
});

test("throws when nothing is left", () => {
  expect(() => toId("--")).toThrow("toId: name has no letters or digits");
});
