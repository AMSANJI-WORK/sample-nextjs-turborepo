import { it, expect } from "vitest";
import { reduceDraft } from "./state";
it("preserves the draft when the server version changes", () => {
  const edit = reduceDraft(
    { value: "7", version: 1, state: "idle" },
    { type: "edit", value: "0" },
  );
  expect(reduceDraft(edit, { type: "conflict", version: 2 })).toEqual({
    value: "0",
    version: 2,
    state: "conflict",
  });
  expect(reduceDraft(edit, { type: "failed" }).state).toBe("failed");
});
