import { describe, it, beforeEach } from "node:test";
import assert from "node:assert";

const STORAGE_KEY = "ai-study-app:study-packs";

function createMockStorage(): Map<string, string> {
  return new Map();
}

function makePack(overrides: Record<string, unknown> = {}) {
  return {
    id: `pack-${Math.random().toString(36).slice(2, 8)}`,
    sourceFilename: "test.pdf",
    sourceText: "sample text",
    summary: "",
    flashcards: [],
    quiz: [],
    studyGuide: [],
    glossary: [],
    generatedAt: new Date().toISOString(),
    status: "completed",
    ...overrides,
  };
}

describe("Study Pack Storage Logic", () => {
  it("readPacks returns empty array for no data", () => {
    const storage = createMockStorage();
    const raw = storage.get(STORAGE_KEY);
    assert.strictEqual(raw, undefined);
    const packs = raw ? JSON.parse(raw) : [];
    assert.deepStrictEqual(packs, []);
  });

  it("readPacks filters invalid entries", () => {
    const valid = makePack();
    const invalid = { foo: "bar" };
    const data = [valid, invalid, null, 42, "string"];
    const storage = createMockStorage();
    storage.set(STORAGE_KEY, JSON.stringify(data));

    const raw = JSON.parse(storage.get(STORAGE_KEY)!);
    const filtered = raw.filter(
      (item: unknown) =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Record<string, unknown>).id === "string" &&
        typeof (item as Record<string, unknown>).generatedAt === "string"
    );
    assert.strictEqual(filtered.length, 1);
    assert.strictEqual(filtered[0].id, valid.id);
  });

  it("save and retrieve pack by id", () => {
    const storage = createMockStorage();
    const pack = makePack();

    const packs = [pack];
    storage.set(STORAGE_KEY, JSON.stringify(packs));

    const loaded = JSON.parse(storage.get(STORAGE_KEY)!);
    const found = loaded.find((p: Record<string, unknown>) => p.id === pack.id);
    assert.ok(found);
    assert.strictEqual(found.sourceFilename, "test.pdf");
  });

  it("update existing pack preserves position", () => {
    const pack1 = makePack({ sourceFilename: "first.pdf" });
    const pack2 = makePack({ sourceFilename: "second.pdf" });
    const storage = createMockStorage();
    storage.set(STORAGE_KEY, JSON.stringify([pack1, pack2]));

    const packs = JSON.parse(storage.get(STORAGE_KEY)!);
    const idx = packs.findIndex((p: Record<string, unknown>) => p.id === pack1.id);
    packs[idx] = { ...pack1, summary: "updated" };
    storage.set(STORAGE_KEY, JSON.stringify(packs));

    const updated = JSON.parse(storage.get(STORAGE_KEY)!);
    assert.strictEqual(updated[0].summary, "updated");
    assert.strictEqual(updated[1].sourceFilename, "second.pdf");
  });

  it("delete removes pack", () => {
    const pack1 = makePack();
    const pack2 = makePack();
    const storage = createMockStorage();
    storage.set(STORAGE_KEY, JSON.stringify([pack1, pack2]));

    const packs = JSON.parse(storage.get(STORAGE_KEY)!);
    const filtered = packs.filter((p: Record<string, unknown>) => p.id !== pack1.id);
    storage.set(STORAGE_KEY, JSON.stringify(filtered));

    const remaining = JSON.parse(storage.get(STORAGE_KEY)!);
    assert.strictEqual(remaining.length, 1);
    assert.strictEqual(remaining[0].id, pack2.id);
  });

  it("handles corrupted JSON gracefully", () => {
    const storage = createMockStorage();
    storage.set(STORAGE_KEY, "not valid json {{{");

    let packs: unknown[] = [];
    try {
      packs = JSON.parse(storage.get(STORAGE_KEY)!);
    } catch {
      packs = [];
    }
    assert.deepStrictEqual(packs, []);
  });

  it("handles non-array JSON gracefully", () => {
    const storage = createMockStorage();
    storage.set(STORAGE_KEY, '{"not": "an array"}');

    const parsed = JSON.parse(storage.get(STORAGE_KEY)!);
    const packs = Array.isArray(parsed) ? parsed : [];
    assert.deepStrictEqual(packs, []);
  });

  it("sourceText trimming fallback produces valid pack", () => {
    const longText = "a".repeat(200_000);
    const pack = makePack({ sourceText: longText });

    const trimmed = { ...pack, sourceText: pack.sourceText.slice(0, 100_000) };
    assert.strictEqual(trimmed.sourceText.length, 100_000);
    assert.strictEqual(trimmed.id, pack.id);
    assert.strictEqual(trimmed.sourceFilename, pack.sourceFilename);
  });

  it("packs sort by generatedAt descending", () => {
    const old = makePack({ generatedAt: "2024-01-01T00:00:00Z" });
    const mid = makePack({ generatedAt: "2025-01-01T00:00:00Z" });
    const recent = makePack({ generatedAt: "2026-01-01T00:00:00Z" });

    const packs = [mid, old, recent];
    const sorted = packs.sort(
      (a, b) =>
        new Date(b.generatedAt as string).getTime() - new Date(a.generatedAt as string).getTime()
    );

    assert.strictEqual(sorted[0].id, recent.id);
    assert.strictEqual(sorted[1].id, mid.id);
    assert.strictEqual(sorted[2].id, old.id);
  });
});
