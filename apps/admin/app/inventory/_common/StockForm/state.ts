import type { Draft } from "./StockForm.types";
type Action =
  | { type: "edit"; value: string }
  | { type: "saved" | "conflict"; version: number }
  | { type: "bad" | "failed" };
export function reduceDraft(state: Draft, action: Action): Draft {
  switch (action.type) {
    case "edit":
      return { ...state, value: action.value, state: "idle" };
    case "saved":
    case "conflict":
      return { ...state, state: action.type, version: action.version };
    default:
      return { ...state, state: action.type };
  }
}
