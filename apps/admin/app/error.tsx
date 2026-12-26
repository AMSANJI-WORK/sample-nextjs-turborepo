"use client";
import { Button } from "@kiln/ui";
import { messages, localeOf } from "@kiln/messages";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const m =
    messages[
      localeOf(
        typeof document === "undefined" ? "en" : document.documentElement.lang,
      )
    ];
  return (
    <main className="wrap">
      <h1>{m.error}</h1>
      <Button onClick={reset}>{m.retry}</Button>
    </main>
  );
}
