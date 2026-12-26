import {
  ApiError,
  slug,
  tenant,
  type Adjustment,
  type Basket,
  type Product,
  type Slug,
  type Tenant,
} from "@kiln/contracts";

export function createStore() {
  const items = new Map<string, Product>();
  // Both apps read through this cache, so one write can invalidate both views synchronously.
  const views = new Map<string, Product>();
  for (const t of tenant.options) {
    slug.options.forEach((id, i) =>
      items.set(`${t}/${id}`, {
        id,
        tenant: t,
        stock: [12, 4, 8, 2, 0, 9][i]! + (t === "juniper" ? 3 : 0),
        price:
          ([84, 126, 68, 92, 140, 109][i]! + (t === "juniper" ? 20 : 0)) * 100,
        color: [
          "#b94c2b",
          "#608895",
          "#d7ac69",
          "#44614a",
          "#a26673",
          "#594c43",
        ][i]!,
        height: [26, 31, 15, 20, 36, 24][i]!,
        version: 1,
      }),
    );
  }
  function get(t: Tenant, id: Slug) {
    const key = `${t}/${id}`;
    if (!views.has(key)) views.set(key, { ...items.get(key)! });
    return views.get(key)!;
  }
  function write(t: Tenant, id: Slug, stock: number) {
    const current = get(t, id);
    const key = `${t}/${id}`;
    items.set(key, { ...current, stock, version: current.version + 1 });
    views.delete(key);
  }
  function adjust(t: Tenant, id: Slug, patch: Adjustment) {
    if (get(t, id).version !== patch.version)
      throw new ApiError(409, "STALE_VERSION");
    write(t, id, patch.stock);
    return get(t, id);
  }
  function checkout(t: Tenant, lines: Basket) {
    // Validate all lines before mutating any of them. No await within this critical section.
    const snapshot = lines.map(({ id, quantity }) => ({
      item: get(t, id),
      quantity,
    }));
    if (snapshot.some(({ item, quantity }) => item.stock < quantity))
      throw new ApiError(409, "SOLD_OUT");
    for (const { item, quantity } of snapshot)
      write(t, item.id, item.stock - quantity);
    return {
      total: snapshot.reduce(
        (sum, { item, quantity }) => sum + item.price * quantity,
        0,
      ),
    };
  }
  return {
    get,
    adjust,
    checkout,
    list: (t: Tenant) => slug.options.map((id) => get(t, id)),
  };
}
