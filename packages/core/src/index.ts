// Turns a name into a stable kebab-case id: same name, same id.
export function toId(name: string): string {
  const id = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (id === "") throw new Error("toId: name has no letters or digits");
  return id;
}
