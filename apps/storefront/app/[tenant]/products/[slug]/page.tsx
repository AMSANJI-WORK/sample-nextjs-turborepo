import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { localeOf, messages } from "@kiln/messages";
import { catalog, tenant, slug, product, request } from "@kiln/contracts";
import { admin, shop, fixture } from "@kiln/config";
import { Store } from "../../_common";
type Context = { params: Promise<{ tenant: string; slug: string }> };
async function read({ params }: Context) {
  const path = await params;
  const scope = tenant.safeParse(path.tenant);
  const id = slug.safeParse(path.slug);
  if (!scope.success || !id.success) notFound();
  return {
    t: scope.data,
    id: id.data,
    lang: localeOf((await cookies()).get("locale")?.value),
  };
}
export async function generateMetadata(context: Context) {
  const { t, id, lang } = await read(context);
  return {
    title: messages[lang][id] + " · " + messages[lang][t] + " — Kiln",
    alternates: { canonical: shop + "/" + t + "/products/" + id },
  };
}
export default async function Page(context: Context) {
  const { t, id, lang } = await read(context);
  const [piece, items] = await Promise.all([
    request(fixture + "/" + t + "/" + id, product),
    request(fixture + "/" + t, catalog),
  ]);
  return (
    <Store
      key={t}
      items={items}
      piece={piece}
      scope={t}
      lang={lang}
      admin={admin}
      shop={shop}
    />
  );
}
