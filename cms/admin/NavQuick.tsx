/* Top of the admin menu: logo and the screens people use most. */
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Payload } from "payload";

const I = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  board: "M4 4h5v16H4zM10 4h5v10h-5zM16 4h4v7h-4z",
  quote: "M4 5h16v11H8l-4 4z",
  web: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18",
};
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
    <path d={d} />
  </svg>
);

export async function NavQuick({ payload }: { payload: Payload }) {
  const [o, q] = await Promise.all([
    payload.count({ collection: "orders", where: { fulfilment: { equals: "new" } }, overrideAccess: true }).catch(() => ({ totalDocs: 0 })),
    payload.count({ collection: "quotes", where: { status: { equals: "new" } }, overrideAccess: true }).catch(() => ({ totalDocs: 0 })),
  ]);
  return (
    <div>
      <div className="zf-navbrand">
        <img src="/img/logo.svg" alt="Zabeel Feed" />
      </div>
      <nav className="zf-navquick" aria-label="Quick links">
        <Link href="/admin">
          <Icon d={I.home} /> Dashboard
        </Link>
        <Link href="/admin/orders-board">
          <Icon d={I.board} /> Order board {o.totalDocs > 0 && <b>{o.totalDocs}</b>}
        </Link>
        <Link href="/admin/quotes-board">
          <Icon d={I.quote} /> Quote board {q.totalDocs > 0 && <b>{q.totalDocs}</b>}
        </Link>
        <Link href="/admin/translations">
          <Icon d={I.web} /> Translations
        </Link>
        <a href="/" target="_blank" rel="noopener noreferrer">
          <Icon d={I.web} /> View website
        </a>
      </nav>
    </div>
  );
}
