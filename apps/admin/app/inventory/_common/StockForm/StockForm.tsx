"use client";
import { useReducer } from "react";
import { Button, Field } from "@kiln/ui";
import { messages } from "@kiln/messages";
import { ApiError } from "@kiln/contracts";
import { useStockMutation, usePiece } from "../hooks";
import { adjustment } from "../schemas";
import type { StockFormProps } from "./StockForm.types";
import { reduceDraft } from "./state";
export function StockForm({ item, lang }: StockFormProps) {
  const [draft, dispatch] = useReducer(reduceDraft, {
    value: String(item.stock),
    state: "idle",
    version: item.version,
  });
  const m = messages[lang];
  const mutation = useStockMutation(item.tenant, item.id);
  const { refetch } = usePiece(item.tenant, item.id);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const patch = adjustment.safeParse({
      stock: Number(draft.value),
      version: draft.version,
    });
    if (!patch.success || !/^\d+$/.test(draft.value)) {
      dispatch({ type: "bad" });
      return;
    }
    try {
      const next = await mutation.mutateAsync(patch.data);
      dispatch({ type: "saved", version: next.version });
    } catch (err) {
      if (err instanceof ApiError && err.code === "STALE_VERSION") {
        const fresh = await refetch();
        if (fresh.data) {
          dispatch({ type: "conflict", version: fresh.data.version });
          return;
        }
      }
      dispatch({ type: "failed" });
    }
  }
  return (
    <form className="stock-form" onSubmit={submit}>
      <Field
        label={m.quantity}
        inputMode="numeric"
        value={draft.value}
        disabled={mutation.isPending}
        onChange={(event) =>
          dispatch({ type: "edit", value: event.target.value })
        }
      />
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? m.saving : m.save}
      </Button>
      {draft.state !== "idle" && (
        <p role="status" className={draft.state === "saved" ? "ok" : "alert"}>
          {m[draft.state]}
        </p>
      )}
    </form>
  );
}
