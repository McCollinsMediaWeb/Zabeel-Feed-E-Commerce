import Link from "next/link";
import type { Payload } from "payload";
import { ImportButton } from "./ImportButton";

const card: React.CSSProperties = { border: "1px solid var(--theme-elevation-150)", borderRadius: 8, padding: "16px 18px", textDecoration: "none", color: "inherit", display: "block" };

async function counts(payload: Payload) {
  const [orders, newOrders, quotes, products] = await Promise.all([
    payload.count({ collection: "orders" }),
    payload.count({ collection: "orders", where: { fulfilment: { equals: "new" } } }),
    payload.count({ collection: "quotes", where: { status: { equals: "new" } } }),
    payload.count({ collection: "products" }),
  ]);
  return { orders: orders.totalDocs, newOrders: newOrders.totalDocs, quotes: quotes.totalDocs, products: products.totalDocs };
}

export async function Welcome({ payload }: { payload: Payload }) {
  const c = await counts(payload).catch(() => ({ orders: 0, newOrders: 0, quotes: 0, products: 0 }));
  const tiles = [
    { href: "/admin/collections/orders?where[fulfilment][equals]=new", t: "New orders", v: c.newOrders },
    { href: "/admin/collections/quotes?where[status][equals]=new", t: "New quote requests", v: c.quotes },
    { href: "/admin/collections/orders", t: "All orders", v: c.orders },
    { href: "/admin/collections/products", t: "Products", v: c.products },
  ];
  const links = [
    { href: "/admin/globals/homepage", t: "Edit homepage", d: "Banner, sections, order, hide or show" },
    { href: "/admin/globals/settings", t: "Logo, colours and contact", d: "Brand, WhatsApp, animations" },
    { href: "/admin/globals/header", t: "Menu", d: "Header links and icons" },
    { href: "/admin/globals/footer", t: "Footer", d: "Links and footer sections" },
    { href: "/admin/globals/integrations", t: "Payments, delivery and CRM", d: "Network International, courier, CRM" },
    { href: "/", t: "View the website", d: "Opens the storefront" },
  ];
  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{ margin: "0 0 16px" }}>Welcome to the Zabeel Feed admin</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
        {tiles.map((x) => (
          <Link key={x.t} href={x.href} style={card}>
            <div style={{ fontSize: 30, fontWeight: 300 }}>{x.v}</div>
            <div style={{ fontSize: 13, opacity: 0.7 }}>{x.t}</div>
          </Link>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12, marginTop: 12 }}>
        {links.map((x) => (
          <Link key={x.t} href={x.href} style={card} target={x.href === "/" ? "_blank" : undefined}>
            <div style={{ fontWeight: 600 }}>{x.t}</div>
            <div style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>{x.d}</div>
          </Link>
        ))}
      </div>
      {c.products === 0 && <ImportButton />}
    </div>
  );
}
