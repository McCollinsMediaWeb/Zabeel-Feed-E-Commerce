"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { toggleLocalePath } from "@/lib/i18n";
import { useLang } from "./site";

function Inner({ className }: { className?: string }) {
  const lang = useLang();
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const target = lang === "ar" ? "en" : "ar";
  const nextPath = toggleLocalePath(pathname, target);
  const qs = searchParams.toString();
  const href = qs ? `${nextPath}?${qs}` : nextPath;

  function onSwitch() {
    try {
      document.cookie = `zf_lang=${target}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = target;
      document.documentElement.dir = target === "ar" ? "rtl" : "ltr";
    } catch {}
  }

  return (
    <a
      href={href}
      onClick={onSwitch}
      lang={target}
      hrefLang={target}
      aria-label={target === "ar" ? "Switch website to Arabic" : "Switch website to English"}
      className={className}
    >
      {target === "ar" ? "العربية" : "English"}
    </a>
  );
}

export default function LanguageSwitcher({ className }: { className?: string }) {
  return (
    <Suspense fallback={<span className={className}>العربية</span>}>
      <Inner className={className} />
    </Suspense>
  );
}
