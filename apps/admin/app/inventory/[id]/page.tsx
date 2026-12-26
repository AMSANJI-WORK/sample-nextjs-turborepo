import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { localeOf } from "@kiln/messages";
import { tenant, slug } from "@kiln/contracts";
import { admin, shop } from "@kiln/config";
import { Inventory } from "../_common";
export default async function Page({
  searchParams,
  params,
}: {
  searchParams: Promise<{ studio?: string }>;
  params: Promise<{ id: string }>;
}) {
  const t = tenant.catch("ember").parse((await searchParams).studio);
  const id = slug.safeParse((await params).id);
  if (!id.success) notFound();
  return (
    <Inventory
      id={id.data}
      scope={t}
      lang={localeOf((await cookies()).get("locale")?.value)}
      admin={admin}
      shop={shop}
    />
  );
}
