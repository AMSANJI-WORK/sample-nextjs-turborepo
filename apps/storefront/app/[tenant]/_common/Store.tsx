"use client";
import { useState } from "react";
import {
  Header,
  Price,
  Button,
  Select,
  Vessel,
  Dialog,
  ArrowLeft,
  ShoppingBag,
  Plus,
  Minus,
  X,
} from "@kiln/ui";
import { messages, numberOf, type Locale } from "@kiln/messages";
import { slug, type Product, type Tenant } from "@kiln/contracts";
import { useCart } from "./cart";

type Props = {
  lang: Locale;
  scope: Tenant;
  items: Product[];
  piece?: Product;
  admin: string;
  shop: string;
};

function Hero({ lang, scope }: { lang: Locale; scope: Tenant }) {
  const m = messages[lang];
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="tag">
          {m[scope]} &nbsp; / &nbsp; {m.season}
        </p>
        <h1>{m.title}</h1>
        <p className="muted">{m.subtitle}</p>
      </div>
      <div className="poster" aria-hidden="true">
        <div className="sun" />
        <div className="horizon" />
        <div className="tall">
          <Vessel shape="reel" color="#9a4025" />
        </div>
        <div className="wide">
          <Vessel shape="drop" color="#e2b974" />
        </div>
        <div className="short">
          <Vessel shape="loop" color="#374638" />
        </div>
      </div>
    </section>
  );
}

export function Store({ scope, lang, items, piece, admin, shop }: Props) {
  const m = messages[lang];
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState("featured");
  const { lines, notice, saving, checkout, update } = useCart(scope);
  const count = lines.reduce((s, l) => s + l.quantity, 0);
  const total = lines.reduce(
    (s, l) => s + l.quantity * (items.find((p) => p.id === l.id)?.price ?? 0),
    0,
  );
  const ordered =
    sort === "featured"
      ? items
      : [...items].sort(
          (a, b) => (a.price - b.price) * (sort === "lowest" ? 1 : -1),
        );
  const available = (p: Product) =>
    p.stock - (lines.find((line) => line.id === p.id)?.quantity ?? 0) > 0;
  function add(item: Product) {
    if (available(item)) update(item.id, 1);
    setOpen(true);
  }
  return (
    <>
      <Header lang={lang} scope={scope} admin={admin} shop={shop}>
        <Button className="bag" onClick={() => setOpen(true)}>
          <ShoppingBag size={16} />
          {m.bag} ({numberOf(count, lang)})
        </Button>
      </Header>
      <main className="wrap">
        {piece ? (
          <>
            <a href={"/" + scope} className="back">
              <ArrowLeft size={17} />
              {m.from}
            </a>
            <section className="detail">
              <div className="art">
                <Vessel color={piece.color} shape={piece.id} />
              </div>
              <div>
                <p className="tag">
                  {m[scope]} · {m.hand}
                </p>
                <h1>{m[piece.id]}</h1>
                <h2>
                  <Price amount={piece.price} lang={lang} />
                </h2>
                <p className="muted description">{m.detail}</p>
                <div className="row line">
                  <span>{m.color[slug.options.indexOf(piece.id)]}</span>
                  <span>
                    {m.height} · {numberOf(piece.height, lang)} {m.cm}
                  </span>
                </div>
                <Button
                  className="buy"
                  disabled={!piece.stock || saving}
                  onClick={() => add(piece)}
                >
                  {piece.stock ? (
                    <>
                      <ShoppingBag size={17} />
                      {available(piece) ? m.add : m.bag}
                    </>
                  ) : (
                    m.sold
                  )}
                </Button>
                <p className="muted">
                  {numberOf(piece.stock, lang)} {m.inStock}
                </p>
              </div>
            </section>
          </>
        ) : (
          <>
            <Hero lang={lang} scope={scope} />
            <div className="row collection">
              <h2>{m.collection}</h2>
              <Select
                lang={lang}
                value={sort}
                label={m.sort}
                options={{
                  featured: m.featured,
                  lowest: m.lowest,
                  highest: m.highest,
                }}
                onChange={setSort}
              />
            </div>
            <section
              aria-label={m.collection}
              className="products grid grid-cols-2 md:grid-cols-3"
            >
              {ordered.map((item) => (
                <article key={item.id}>
                  <a href={"/" + scope + "/products/" + item.id}>
                    <div className={"art art-" + item.id}>
                      <Vessel shape={item.id} color={item.color} />
                      {!item.stock ? (
                        <span className="badge">{m.sold}</span>
                      ) : item.stock <= 4 ? (
                        <span className="badge">{m.low}</span>
                      ) : null}
                    </div>
                    <div className="caption">
                      <div className="row">
                        <h3>{m[item.id]}</h3>
                        <Price amount={item.price} lang={lang} />
                      </div>
                      <p className="muted">
                        {m.color[slug.options.indexOf(item.id)]}
                      </p>
                    </div>
                  </a>
                  {item.stock > 0 && (
                    <button
                      className="quick icon"
                      aria-label={m.add + " · " + m[item.id]}
                      disabled={saving}
                      onClick={() => add(item)}
                    >
                      <Plus size={19} />
                    </button>
                  )}
                </article>
              ))}
            </section>
          </>
        )}
      </main>
      {open && (
        <Dialog
          lang={lang}
          title={m.bag + " (" + numberOf(count, lang) + ")"}
          onClose={() => setOpen(false)}
        >
          {notice && (
            <p role="status" className={notice === "paid" ? "notice" : "alert"}>
              {m[notice]}
            </p>
          )}
          {!lines.length && notice !== "paid" && (
            <p className="muted">{m.empty}</p>
          )}
          {lines.map((line) => {
            const p = items.find((i) => i.id === line.id)!;
            return (
              <div key={line.id} className="inline cartline">
                <div className="art">
                  <Vessel color={p.color} shape={p.id} />
                </div>
                <div className="grow">
                  <div className="row">
                    <strong>{m[p.id]}</strong>
                    <Price amount={p.price * line.quantity} lang={lang} />
                  </div>
                  <div className="row">
                    <div className="inline">
                      <button
                        className="icon"
                        aria-label={m.removeOne}
                        disabled={saving}
                        onClick={() => update(p.id, -1)}
                      >
                        <Minus size={16} />
                      </button>
                      {numberOf(line.quantity, lang)}
                      <button
                        className="icon"
                        aria-label={m.addOne}
                        disabled={saving || line.quantity >= p.stock}
                        onClick={() => update(p.id, 1)}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button
                      className="icon"
                      aria-label={m.remove}
                      disabled={saving}
                      onClick={() => update(p.id, -line.quantity)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                  {line.quantity > p.stock && (
                    <p className="alert">{m.soldout}</p>
                  )}
                </div>
              </div>
            );
          })}
          {lines.length > 0 && (
            <>
              <div className="row line">
                <strong>{m.total}</strong>
                <Price amount={total} lang={lang} />
              </div>
              <Button onClick={checkout} disabled={saving}>
                {saving ? m.saving : m.checkout}
              </Button>
              <small className="muted">{m.demo}</small>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
