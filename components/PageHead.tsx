import Link from "next/link";
import Reveal from "./Reveal";

export type Crumb = { href?: string; label: string };

export default function PageHead({
  crumbs,
  title,
  accent,
  intro,
  numeral,
  tone = "white",
  children,
  cta,
}: {
  crumbs: Crumb[];
  title: string;
  accent?: string;
  intro?: string;
  numeral?: string | number;
  tone?: "white" | "mist" | "teal" | "navy";
  children?: React.ReactNode;
  cta?: string;
}) {
  const dark = tone === "teal" || tone === "navy";
  const bg = tone === "navy" ? "bg-navy text-white" : tone === "teal" ? "bg-teal text-white" : tone === "mist" ? "bg-mist" : "bg-white";
  return (
    <section className={`${bg} relative overflow-hidden`}>
      <div className="wrap relative pt-[calc(var(--header-h)+clamp(40px,5vw,90px))] pb-[clamp(40px,5vw,90px)]">
        <nav aria-label="Breadcrumb" className="label flex flex-wrap gap-2 opacity-70">
          {crumbs.map((c, i) => (
            <span key={i} className="flex gap-2">
              {c.href ? (
                <Link href={c.href} className="hover:opacity-100 hover:text-aqua">
                  {c.label}
                </Link>
              ) : (
                <span>{c.label}</span>
              )}
              {i < crumbs.length - 1 && <span>/</span>}
            </span>
          ))}
        </nav>
        {numeral !== undefined && (
          <span className={`numeral absolute right-[var(--gutter)] top-[calc(var(--header-h)+30px)] text-[clamp(90px,10.5vw,200px)] ${dark ? "text-white/10" : tone === "mist" ? "text-[#cdd1db]" : "text-[#eceef2]"}`}>
            {numeral}
          </span>
        )}
        <Reveal className="relative mt-[clamp(40px,6vw,110px)] md:ml-[33%]">
          <h1 className="text-[clamp(38px,4.6vw,84px)] leading-[0.95]">
            {accent && <span className={`serif-i block ${dark ? "text-aqua" : ""}`}>{accent}</span>}
            <span className="display block font-light uppercase">{title}</span>
          </h1>
          {intro && <p className="caps-sm mt-8 max-w-[440px] opacity-80">{intro}</p>}
          {cta && (
            <Link href={`/contact?topic=${encodeURIComponent(cta)}`} className="line-link label mt-6">
              Speak with our nutrition team
            </Link>
          )}
          {children}
        </Reveal>
      </div>
    </section>
  );
}
