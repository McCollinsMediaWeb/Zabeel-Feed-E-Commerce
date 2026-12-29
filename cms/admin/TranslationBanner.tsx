"use client";
import { useEffect, useState } from "react";
import { useDocumentInfo, useLocale } from "@payloadcms/ui";
import { missingArabicFields } from "../translations";

export function TranslationBanner() {
  const { id, collectionSlug, globalSlug } = useDocumentInfo();
  const locale = useLocale();
  const entity = collectionSlug || globalSlug;
  const [missing, setMissing] = useState<string[] | null>(null);

  useEffect(() => {
    if (!entity) return;
    if (collectionSlug && !id) {
      setMissing(null);
      return;
    }
    const base = collectionSlug ? `/api/${collectionSlug}/${id}` : `/api/globals/${globalSlug}`;
    let cancelled = false;
    Promise.all([
      fetch(`${base}?locale=en&depth=0&fallback-locale=none`, { credentials: "include" }).then((r) => (r.ok ? r.json() : null)),
      fetch(`${base}?locale=ar&depth=0&fallback-locale=none`, { credentials: "include" }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([enDoc, arDoc]) => {
        if (!cancelled) setMissing(missingArabicFields(entity, enDoc, arDoc));
      })
      .catch(() => {
        if (!cancelled) setMissing(null);
      });
    return () => {
      cancelled = true;
    };
  }, [entity, collectionSlug, globalSlug, id, locale?.code]);

  if (!entity || (collectionSlug && !id) || missing === null) return null;

  const isAr = locale?.code === "ar";
  const ok = missing.length === 0;
  const switchHref = `?locale=${isAr ? "en" : "ar"}`;

  return (
    <div
      style={{
        marginBottom: 18,
        padding: "12px 16px",
        borderRadius: 6,
        border: `1px solid ${ok ? "#b7e4d3" : "#f3d19c"}`,
        background: ok ? "#f2fbf7" : "#fff9ef",
        color: ok ? "#0f5132" : "#664d03",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        fontSize: 13,
      }}
    >
      <div>
        <strong>{ok ? "Arabic translation complete" : `Missing Arabic translation (${missing.length})`}</strong>
        {!ok && <span style={{ marginLeft: 8 }}>{missing.join(", ")}</span>}
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 3 }}>
          Editing <strong>{isAr ? "Arabic (ar)" : "English (en)"}</strong>. Text fields are saved independently per locale; price, SKU, stock, slug and images are shared.
          {!ok && " Incomplete Arabic translations can be saved safely."}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <a
          href={switchHref}
          style={{
            padding: "6px 10px",
            borderRadius: 4,
            border: "1px solid currentColor",
            textDecoration: "none",
            fontWeight: 600,
            color: "inherit",
            whiteSpace: "nowrap",
          }}
        >
          Switch to {isAr ? "English" : "Arabic"}
        </a>
        <a href="/admin/translations" style={{ color: "inherit", textDecoration: "underline", fontSize: 12, whiteSpace: "nowrap" }}>
          All translations
        </a>
      </div>
    </div>
  );
}
