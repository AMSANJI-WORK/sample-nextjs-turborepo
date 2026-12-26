"use client";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { messages, numberOf, type Locale } from "@kiln/messages";
import {
  Table,
  Vessel,
  Button,
  Price,
  ArrowLeft,
  Header,
  ArrowUpRight,
} from "@kiln/ui";
import { type Slug, type Tenant } from "./schemas";
import { usePiece, useCatalog } from "./hooks";
import { StockForm } from "./StockForm";
type Scope = { scope: Tenant; lang: Locale };
function Overview({ scope, lang }: Scope) {
  const { data, refetch, isError } = useCatalog(scope);
  const [search, setSearch] = useState("");
  const m = messages[lang];
  if (isError) return <Button onClick={() => refetch()}>{m.retry}</Button>;
  if (!data) return <progress aria-label={m.manage} />;
  const list = data.filter((item) =>
    m[item.id].toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <>
      <p className="tag">
        {m[scope]} / {m.label}
      </p>
      <h1>{m.manage}</h1>
      <div className="stats">
        <div>
          {m.units}
          <strong>
            {numberOf(
              data.reduce((sum, p) => sum + p.stock, 0),
              lang,
            )}
          </strong>
        </div>
        <div>
          {m.low}
          <strong>
            {numberOf(data.filter((p) => p.stock <= 4).length, lang)}
          </strong>
        </div>
        <div>
          {m.value}
          <strong>
            <Price
              amount={data.reduce((sum, p) => sum + p.stock * p.price, 0)}
              lang={lang}
            />
          </strong>
        </div>
      </div>
      <div className="row filters">
        <h2>{m.products}</h2>
        <input
          className="search"
          type="search"
          aria-label={m.search}
          placeholder={m.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {list.length ? (
        <Table headers={[m.piece, m.price, m.quantity, m.edit]}>
          {list.map((p) => (
            <tr key={p.id}>
              <td>
                <div className="inline">
                  <div className="art">
                    <Vessel shape={p.id} color={p.color} />
                  </div>
                  {m[p.id]}
                </div>
              </td>
              <td>
                <Price amount={p.price} lang={lang} />
              </td>
              <td>
                <span className={p.stock <= 4 ? "alert" : "ok"}>
                  {numberOf(p.stock, lang)}
                </span>
              </td>
              <td>
                <a
                  className="inline"
                  href={"/inventory/" + p.id + "?studio=" + scope}
                >
                  {m.edit}
                  <ArrowUpRight size={16} />
                </a>
              </td>
            </tr>
          ))}
        </Table>
      ) : (
        <p>{m.none}</p>
      )}
    </>
  );
}
function Detail({ scope, lang, id }: { id: Slug } & Scope) {
  const m = messages[lang];
  const { data, refetch, isError } = usePiece(scope, id);
  if (!data)
    return isError ? (
      <Button onClick={() => refetch()}>{m.retry}</Button>
    ) : (
      <progress aria-label={m.edit} />
    );
  return (
    <>
      <a className="back" href={"/?studio=" + scope}>
        <ArrowLeft size={16} />
        {m.manage}
      </a>
      <div className="editor">
        <div className="art">
          <Vessel color={data.color} shape={data.id} />
        </div>
        <div>
          <p className="tag">{m.edit}</p>
          <h1>{m[data.id]}</h1>
          <p className="muted">
            {numberOf(data.stock, lang)} {m.inStock} · {m.memo}
          </p>
          <StockForm lang={lang} item={data} />
        </div>
      </div>
    </>
  );
}
export function Inventory({
  scope,
  lang,
  id,
  admin,
  shop,
}: { admin: string; shop: string; id?: Slug } & Scope) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: 15000 } },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <Header admin={admin} shop={shop} lang={lang} editing scope={scope} />
      <main className="wrap">
        {id ? (
          <Detail key={scope + id} id={id} scope={scope} lang={lang} />
        ) : (
          <Overview scope={scope} lang={lang} />
        )}
      </main>
    </QueryClientProvider>
  );
}
