"use client";
import {
  useEffect,
  useRef,
  useId,
  type ReactNode,
  type ComponentProps,
} from "react";
import { X, ChevronDown } from "lucide-react";
import { messages, type Locale } from "@kiln/messages";
export function cn(...names: (string | undefined | false)[]) {
  return names.filter(Boolean).join(" ");
}
export function Button({ className, ...props }: ComponentProps<"button">) {
  return (
    <button type="button" className={cn("button", className)} {...props} />
  );
}
export function Field({
  label,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="field">
      {label}
      <input {...props} />
    </label>
  );
}
export function Price({ amount, lang }: { amount: number; lang: Locale }) {
  return (
    <bdi>
      {new Intl.NumberFormat(lang, {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
      }).format(amount / 100)}
    </bdi>
  );
}
export function Dialog({
  title,
  children,
  onClose,
  lang,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  lang: Locale;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="sheet">
        <div className="row">
          <h2 id={id}>{title}</h2>
          <button
            aria-label={messages[lang].close}
            className="icon"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Table({
  headers,
  children,
}: {
  headers: string[];
  children: ReactNode;
}) {
  return (
    <div className="table-box">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
import { useState } from "react";
export function Select({
  value,
  options,
  label,
  lang,
  onChange,
}: {
  value: string;
  options: Record<string, string>;
  label: string;
  lang: Locale;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="select"
        aria-label={label + " · " + options[value]}
        onClick={() => setOpen(true)}
      >
        {options[value]} <ChevronDown size={15} />
      </button>
      {open && (
        <Dialog title={label} lang={lang} onClose={close}>
          {Object.entries(options).map(([k, v]) => (
            <button
              type="button"
              className="option"
              aria-pressed={k === value}
              key={k}
              onClick={() => {
                close();
                onChange(k);
              }}
            >
              {v}
            </button>
          ))}
        </Dialog>
      )}
    </>
  );
}
