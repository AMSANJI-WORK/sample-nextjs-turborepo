import { cookies } from "next/headers";
import { localeOf } from "@kiln/messages";
import { tenant } from "@kiln/contracts";
import { admin, shop } from "@kiln/config";
import { Inventory } from "./inventory/_common";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ studio?: string }>;
}) {
  const t = tenant.catch("ember").parse((await searchParams).studio);
  return (
    <Inventory
      scope={t}
      lang={localeOf((await cookies()).get("locale")?.value)}
      admin={admin}
      shop={shop}
    />
  );
}
