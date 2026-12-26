import { cookies } from "next/headers";
import { localeOf } from "@kiln/messages";
import "./globals.css";
export const metadata = {
  title: "Kiln · Studio ceramics",
  description: "A small collection of hand-thrown stoneware.",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = localeOf((await cookies()).get("locale")?.value);
  return (
    <html lang={lang} dir={lang === "fa" ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
