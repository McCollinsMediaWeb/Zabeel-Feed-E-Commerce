"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { fmt } from "@/lib/shop-utils";
import { useSite, useMenu, useLang, useT, useLocaleHref, searchProducts, type Hit } from "./site";
import { useCart } from "./cart";
import LanguageSwitcher from "./LanguageSwitcher";
import { BagIcon, CloseIcon, MenuIcon, PhoneIcon, SearchIcon, ArrowNE, UserIcon } from "./icons";


export default function Header() {
  const site = useSite();
  const t = useT();
  const lhref = useLocaleHref();
  const navLabel = (label: string) => (site.navTranslated ? label : t(label));
  const contact = site.contact;
  const NAV = site.nav;
  const pathname = usePathname();
  const overlay = pathname === "/" || pathname === "/ar";
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { count, setOpen } = useCart();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    setMega(false);
    setMobile(false);
    setSearchOpen(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = mobile || searchOpen ? "hidden" : "";
  }, [mobile, searchOpen]);

  const solid = !overlay || scrolled || mega;
  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeMega = () => {
    closeTimer.current = setTimeout(() => setMega(false), 160);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background,box-shadow,backdrop-filter] duration-500 ${
          solid ? "bg-white/92 backdrop-blur-xl shadow-[0_1px_0_rgba(11,18,48,0.08)]" : "bg-transparent"
        }`}
        onMouseLeave={closeMega}
      >
        <div className="wrap flex h-[var(--header-h)] items-center justify-between text-ink">
          <Link href={lhref("/")} aria-label="Zabeel Feed home" className="shrink-0">
            <Image src={site.logo} alt="Zabeel Feed — Enriched by nature. Empowered by science." width={112} height={39} priority unoptimized className="h-[var(--logo-h-m)] w-auto lg:h-[var(--logo-h-d)]" />
          </Link>

          <nav className="hidden lg:flex items-center gap-[clamp(18px,2.1vw,34px)] text-[13.5px] tracking-[0.005em] ml-[8vw]" aria-label="Main">
            {NAV.map((n) =>
              n.mega ? (
                <Link
                  key={n.url}
                  href={lhref(n.url)}
                  onMouseEnter={openMega}
                  onFocus={openMega}
                  onClick={() => setMega(false)}
                  aria-expanded={mega}
                  className={`relative py-2 transition-colors hover:text-aqua ${pathname.startsWith("/shop") || pathname.startsWith("/product") || pathname.startsWith("/goal") ? "text-aqua" : ""}`}
                >
                  {navLabel(n.label)}
                </Link>
              ) : (
                <Link key={n.url} href={lhref(n.url)} onMouseEnter={closeMega} className={`py-2 transition-colors hover:text-aqua ${pathname === n.url ? "text-aqua" : ""}`}>
                  {navLabel(n.label)}
                </Link>
              )
            )}
          </nav>

          <div className="flex items-center gap-[clamp(14px,2vw,30px)]">
            {site.show.search && (
              <button onClick={() => setSearchOpen(true)} aria-label="Search" className="hover:text-aqua transition-colors">
                <SearchIcon />
              </button>
            )}
            {site.show.phone && (
              <a href={contact.phoneHref} aria-label="Call Zabeel Feed" className="hidden sm:block hover:text-aqua transition-colors">
                <PhoneIcon />
              </a>
            )}
            {site.show.account && <Link href="/account" aria-label="My account" className={`hover:text-aqua transition-colors ${pathname.startsWith("/account") ? "text-aqua" : ""}`}>
              <UserIcon />
            </Link>}
            <button onClick={() => setOpen(true)} aria-label={`Cart, ${count} items`} className="relative hover:text-aqua transition-colors">
              <BagIcon />
              {count > 0 && (
                <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-aqua px-1 text-[11px] font-medium text-white">{count}</span>
              )}
            </button>
            {site.show.arabic && (
              <LanguageSwitcher className="hidden sm:block text-[14px] hover:text-aqua transition-colors" />
            )}
            <button className="lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu">
              <MenuIcon />
            </button>
          </div>
        </div>

        <MegaMenu open={mega} onEnter={openMega} onLeave={closeMega} />
      </header>

      <MobileMenu open={mobile} onClose={() => setMobile(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function MegaMenu({ open, onEnter, onLeave }: { open: boolean; onEnter: () => void; onLeave: () => void }) {
  const { categories, goalGroups, goals: liveGoals } = useMenu();
  const [active, setActive] = useState<string>(categories[0]?.slug ?? "goal");
  const cat = categories.find((c) => c.slug === active);
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`absolute inset-x-0 top-full hidden lg:block bg-white border-t border-ink/8 transition-all duration-500 ${
        open ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2 pointer-events-none"
      }`}
    >
      <div className="wrap grid grid-cols-12 gap-8 py-10 min-h-[440px]">
        <ul className="col-span-3 border-r border-ink/10 pr-8">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <Link
                href={`/shop/${c.slug}`}
                onMouseEnter={() => setActive(c.slug)}
                className={`group flex items-baseline gap-4 py-[7px] text-[19px] font-light tracking-[-0.01em] transition-colors ${active === c.slug ? "text-ink" : "text-ink/45 hover:text-ink"}`}
              >
                <span className="label w-5 text-ink/40">{String(i + 1).padStart(2, "0")}</span>
                {c.label}
                <ArrowNE className={`ml-auto w-2.5 h-2.5 transition-opacity ${active === c.slug ? "opacity-100" : "opacity-0"}`} />
              </Link>
            </li>
          ))}
          <li className="mt-3 pt-3 border-t border-ink/10">
            <Link
              href="/goal"
              onMouseEnter={() => setActive("goal")}
              className={`flex items-baseline gap-4 py-[7px] text-[19px] font-light transition-colors ${active === "goal" ? "text-aqua" : "text-ink/45 hover:text-ink"}`}
            >
              <SearchIcon className="w-3.5 h-3.5 self-center" />
              <span>
                Shop by <span className="serif-i text-[21px]">Goal</span>
              </span>
            </Link>
          </li>
          <li>
            <Link href="/business#quote" onMouseEnter={() => setActive("goal")} className="mt-2 flex items-center gap-2 py-[7px] text-[13px] text-ink/60 hover:text-aqua transition-colors">
              Buying for a business? <span className="underline underline-offset-4">Request a quote</span>
            </Link>
          </li>
        </ul>

        <div className="col-span-9">
          {active === "goal" ? (
            <div>
            <p className="mb-8 text-[22px] font-light tracking-[-0.01em]">Find feed by discipline, breeding stage or <span className="serif-i">daily needs.</span></p>
            <div className="grid grid-cols-4 gap-8">
              {goalGroups.map((g) => (
                <div key={g}>
                  <p className="label text-ink/50 mb-4">{g}</p>
                  <ul className="space-y-2.5">
                    {liveGoals
                      .filter((x) => x.group === g)
                      .map((x) => (
                        <li key={x.slug}>
                          <Link href={`/goal/${x.slug}`} className="text-[14px] hover:text-aqua transition-colors">
                            {x.label}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
            </div>
          ) : cat ? (
            <div className="grid grid-cols-9 gap-8">
              <div className="col-span-6 grid grid-cols-3 gap-x-8 gap-y-8 content-start">
                {cat.groups.map((g) => (
                  <div key={g.slug}>
                    <p className="label text-ink/50 mb-4">{g.label}</p>
                    <ul className="space-y-2.5">
                      {g.items.map((l) => (
                        <li key={l.slug}>
                          <Link href={`/shop/${cat.slug}/${l.slug}`} className="text-[14px] hover:text-aqua transition-colors">
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <Link href={`/shop/${cat.slug}`} className="col-span-3 group relative block aspect-[4/5] overflow-hidden bg-mist">
                <Image src={cat.image} alt="" fill sizes="25vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/75 via-navy/10 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                  <p className="text-[13px] leading-snug text-white/80">{cat.menuLine}</p>
                  <p className="label mt-2 text-white/55">{cat.count} products</p>
                  <p className="mt-2 text-[26px] font-light leading-none">
                    Shop all <span className="serif-i">{cat.label.toLowerCase()}</span>
                  </p>
                </div>
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const site = useSite();
  const t = useT();
  const lhref = useLocaleHref();
  const navLabel = (label: string) => (site.navTranslated ? label : t(label));
  const NAV = site.nav;
  const { categories } = useMenu();
  const [exp, setExp] = useState<string | null>(null);
  return (
    <div className={`fixed inset-0 z-[60] bg-white transition-all duration-500 lg:hidden ${open ? "opacity-100 visible" : "opacity-0 invisible"}`}>
      <div className="wrap flex h-[var(--header-h)] items-center justify-between border-b border-ink/10">
        <Image src={site.logo} alt="Zabeel Feed" width={112} height={39} unoptimized className="h-[var(--logo-h-m)] w-auto" />
        <button onClick={onClose} aria-label="Close menu">
          <CloseIcon className="w-6 h-6" />
        </button>
      </div>
      <div className="wrap h-[calc(100dvh-var(--header-h))] overflow-y-auto pb-16">
        <p className="label text-ink/50 mt-8 mb-2">Products</p>
        {categories.map((c) => (
          <div key={c.slug} className="border-b border-ink/10">
            <button onClick={() => setExp(exp === c.slug ? null : c.slug)} className="flex w-full items-center justify-between py-4 text-[24px] font-light">
              {c.label}
              <span className="text-[20px] font-extralight">{exp === c.slug ? "–" : "+"}</span>
            </button>
            <div className={`grid transition-all duration-500 ${exp === c.slug ? "grid-rows-[1fr] pb-5" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <Link href={lhref(`/shop/${c.slug}`)} onClick={onClose} className="label text-aqua block mb-4">
                  Shop all {c.label}
                </Link>
                {c.groups.map((g) => (
                  <div key={g.slug} className="mb-4">
                    <p className="label text-ink/45 mb-2">{g.label}</p>
                    <div className="flex flex-wrap gap-2">
                      {g.items.map((l) => (
                        <Link key={l.slug} href={lhref(`/shop/${c.slug}/${l.slug}`)} onClick={onClose} className="border border-ink/15 px-3 py-1.5 text-[13px]">
                          {l.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
        <Link href={lhref("/business#quote")} onClick={onClose} className="flex items-center justify-between border-b border-ink/10 py-4 text-[24px] font-light">
          <span>
            Business <span className="serif-i">quotes</span>
          </span>
          <ArrowNE className="w-3 h-3" />
        </Link>
        <Link href={lhref("/goal")} onClick={onClose} className="flex items-center justify-between border-b border-ink/10 py-4 text-[24px] font-light">
          <span>
            Shop by <span className="serif-i">Goal</span>
          </span>
          <ArrowNE className="w-3 h-3" />
        </Link>
        <div className="mt-10 grid grid-cols-2 gap-y-4 text-[17px]">
          {NAV.filter((n) => !n.mega).map((n) => (
            <Link key={n.url} href={lhref(n.url)} onClick={onClose}>
              {navLabel(n.label)}
            </Link>
          ))}
          <LanguageSwitcher className="text-[17px]" />
        </div>
      </div>
    </div>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useLang();
  const lhref = useLocaleHref();
  const [q, setQ] = useState("");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [results, setResults] = useState<Hit[]>([]);
  useEffect(() => {
    const t = setTimeout(() => searchProducts(q, 8, lang).then(setResults), 180);
    return () => clearTimeout(t);
  }, [q, lang]);
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <div className={`fixed inset-0 z-[70] bg-white/97 backdrop-blur-xl transition-all duration-500 ${open ? "opacity-100 visible" : "opacity-0 invisible"}`}>
      <div className="wrap flex h-[var(--header-h)] items-center justify-end">
        <button onClick={onClose} aria-label="Close search">
          <CloseIcon className="w-6 h-6" />
        </button>
      </div>
      <div className="wrap mx-auto max-w-[1100px] pt-[6vh]">
        <p className="label text-ink/50 mb-4">Search the range</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) router.push(lhref(`/search?q=${encodeURIComponent(q)}`));
          }}
        >
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search feeds, supplements and hay"
            className="w-full border-b border-ink/20 bg-transparent pb-4 text-[clamp(26px,2.8vw,48px)] font-light tracking-[-0.02em] outline-none placeholder:text-ink/20"
          />
        </form>
        <ul className="mt-6 divide-y divide-ink/10">
          {results.map((p) => (
            <li key={p.slug}>
              <Link href={`/product/${p.slug}`} className="flex items-center gap-5 py-3 group">
                <div className="relative h-14 w-14 shrink-0 bg-white border border-ink/10">
                  {p.image && <Image src={p.image} alt="" fill sizes="56px" className="object-contain p-1" />}
                </div>
                <span className="text-[18px] font-light group-hover:text-aqua transition-colors">{p.name}</span>
                <span className="ml-auto text-[13px] text-ink/60">{p.purchasable ? fmt(p.price) : "Price on request"}</span>
              </Link>
            </li>
          ))}
          {q && results.length === 0 && <li className="py-6 text-ink/60">No products found. Try a different name, such as oats, electrolyte or camel.</li>}
        </ul>
      </div>
    </div>
  );
}
