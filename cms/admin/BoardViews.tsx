/* Admin screens /admin/orders-board and /admin/quotes-board, inside the normal admin frame. */
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { DefaultTemplate } from "@payloadcms/next/templates";
import { SetStepNav } from "@payloadcms/ui";
import { Board } from "./Board";

function Frame({ props, label, kind }: { props: AdminViewServerProps; label: string; kind: "orders" | "quotes" }) {
  const { initPageResult, params, searchParams } = props;
  const { req, permissions, visibleEntities, locale } = initPageResult;
  const role = (req.user as { role?: string; collection?: string } | null);
  if (!role || role.collection !== "users") redirect("/admin/login");
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <SetStepNav nav={[{ label }]} />
      <div className="gutter--left gutter--right" style={{ paddingTop: 24 }}>
        <Board kind={kind} />
      </div>
    </DefaultTemplate>
  );
}

export function OrdersBoardView(props: AdminViewServerProps) {
  return <Frame props={props} label="Order board" kind="orders" />;
}
export function QuotesBoardView(props: AdminViewServerProps) {
  return <Frame props={props} label="Quote board" kind="quotes" />;
}
