import {
  ApiError,
  basket,
  receipt,
  request,
  type Basket,
  type Slug,
  type Tenant,
} from "@kiln/contracts";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
export function change(lines: Basket, id: Slug, delta: number): Basket {
  const current = lines.find((line) => line.id === id);
  if (!current) return delta > 0 ? [...lines, { id, quantity: delta }] : lines;
  return lines
    .map((line) =>
      line.id === id ? { ...line, quantity: line.quantity + delta } : line,
    )
    .filter((line) => line.quantity > 0);
}
export function useCart(scope: Tenant) {
  const key = "kiln-bag-" + scope;
  const [lines, setLines] = useState<Basket>([]);
  const [notice, setNotice] = useState<"paid" | "failed" | "stale" | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  useEffect(() => {
    try {
      const result = basket.safeParse(
        JSON.parse(localStorage.getItem(key) ?? "null"),
      );
      if (result.success) setLines(result.data);
    } catch {
      setNotice("failed");
    }
  }, [key]);
  function persist(next: Basket) {
    setLines(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setNotice("failed");
    }
  }
  function update(id: Slug, delta: number) {
    setNotice(null);
    persist(change(lines, id, delta));
  }
  async function checkout() {
    if (!lines.length || saving) return;
    setSaving(true);
    try {
      await request("/api/checkout/" + scope, receipt, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lines),
      });
      setNotice("paid");
      persist([]);
    } catch (error) {
      setNotice(
        error instanceof ApiError && error.code === "SOLD_OUT"
          ? "stale"
          : "failed",
      );
    } finally {
      setSaving(false);
      router.refresh();
    }
  }
  return { lines, notice, saving, checkout, update };
}
