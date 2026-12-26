import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { localeOf } from "@kiln/messages";
import { catalog, tenant, request } from "@kiln/contracts";
import { admin, shop, fixture } from "@kiln/config";
import { Store } from "./_common";

export default async function Page({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const t = tenant.safeParse((await params).tenant);
  if (!t.success) notFound();
  const lang = localeOf((await cookies()).get("locale")?.value);
  const items = await request(fixture + "/" + t.data, catalog);
  return (
    <Store
      key={t.data}
      items={items}
      scope={t.data}
      lang={lang}
      admin={admin}
      shop={shop}
    />
  );
}
