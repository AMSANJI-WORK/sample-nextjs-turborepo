import { describe, it, expect } from "vitest";
import { createStore } from "./store";

describe("tenant stock", () => {
  it("rejects stale checkout while preserving the other tenant", () => {
    const store = createStore();
    const line = { id: "arc", quantity: 1 } as const;
    const other = store.get("juniper", "arc");
    const first = store.get("ember", "arc");
    store.adjust("ember", "arc", { stock: 0, version: first.version });
    expect(() => store.checkout("ember", [line])).toThrow("SOLD_OUT");
    expect(store.get("juniper", "arc")).toEqual(other);
  });
});
it("checks every line before accepting an order", () => {
  const db = createStore();
  const before = db.get("ember", "arc");
  expect(() =>
    db.checkout("ember", [
      { id: "arc", quantity: 1 },
      { id: "flare", quantity: 1 },
    ]),
  ).toThrow("SOLD_OUT");
  expect(db.get("ember", "arc")).toEqual(before);
  expect(db.checkout("ember", [{ id: "arc", quantity: 2 }])).toEqual({
    total: 16800,
  });
  expect(db.list("ember")[0]?.stock).toBe(before.stock - 2);
});
it("keeps the first successful edit after a version conflict", () => {
  const db = createStore();
  const current = db.adjust("juniper", "arc", { version: 1, stock: 7 });
  expect(() => db.adjust("juniper", "arc", { version: 1, stock: 9 })).toThrow(
    "STALE_VERSION",
  );
  expect(db.get("juniper", "arc")).toEqual(current);
});
