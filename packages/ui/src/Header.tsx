"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Sun, Moon, ArrowUpRight } from "lucide-react";
import { messages, type Locale } from "@kiln/messages";
import { Select } from "./elements";
export function Header({
  lang,
  scope,
  admin,
  shop,
  editing = false,
  children,
}: {
  lang: Locale;
  scope: "ember" | "juniper";
  admin: string;
  shop: string;
  editing?: boolean;
  children?: ReactNode;
}) {
  const m = messages[lang];
  const [dark, setDark] = useState(false);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const offlineStatus = () => setOffline(!navigator.onLine);
    offlineStatus();
    window.addEventListener("online", offlineStatus);
    window.addEventListener("offline", offlineStatus);
    return () => {
      window.removeEventListener("online", offlineStatus);
      window.removeEventListener("offline", offlineStatus);
    };
  }, []);
  useEffect(() => {
    const current = localStorage.getItem("scheme") === "dark";
    document.documentElement.classList.toggle("dark", current);
    setDark(current);
  }, []);
  function toggle() {
    document.documentElement.classList.toggle("dark", !dark);
    localStorage.setItem("scheme", dark ? "light" : "dark");
    setDark(!dark);
  }
  const index = (s: string) =>
    editing ? admin + "/?studio=" + s : shop + "/" + s;
  return (
    <>
      <header>
        <nav className="wrap">
          <a href={index(scope)} className="wordmark" dir="ltr">
            <svg viewBox="0 0 42 38" aria-hidden="true">
              <path
                fill="currentColor"
                d="M1 22a20 20 0 0 1 40 0v15H30V22a9 9 0 0 0-18 0v15H1Z"
              />
              <circle cx="21" cy="30" r="6" fill="currentColor" />
            </svg>
            Kiln
          </a>
          <Select
            lang={lang}
            value={scope}
            options={{ ember: m.ember, juniper: m.juniper }}
            label={m.label}
            onChange={(s) => location.assign(index(s))}
          />
          <div className="actions">
            <a
              className="cross"
              href={editing ? shop + "/" + scope : admin + "/?studio=" + scope}
            >
              {editing ? m.view : m.manage}
              <ArrowUpRight size={16} />
            </a>
            <button
              className="language"
              onClick={() => {
                document.cookie =
                  "locale=" +
                  (lang === "en" ? "fa" : "en") +
                  "; path=/; SameSite=Lax";
                location.reload();
              }}
            >
              {m.language}
            </button>
            <button className="icon" aria-label={m.mode} onClick={toggle}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {children}
          </div>
        </nav>
      </header>
      {offline && (
        <div role="status" className="offline">
          {m.offline}
        </div>
      )}
    </>
  );
}
