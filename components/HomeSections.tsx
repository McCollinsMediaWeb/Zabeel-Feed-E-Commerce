/* Renders homepage sections set in Admin → Homepage. Each block type has a sensible default look. */
import Link from "next/link";
import Image from "next/image";
import Reveal from "./Reveal";
import FacilityCarousel from "./FacilityCarousel";
import { DEFAULT_SLIDES } from "@/lib/slides";
import B2BCard from "./B2BCard";
import { ArrowNE } from "./icons";
import { mediaUrl, toProduct } from "@/lib/store";
import type { Catalog } from "@/lib/catalog";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Block = Record<string, any> & { blockType: string; hidden?: boolean };

const TONE: Record<string, string> = {
  white: "bg-white text-ink",
  mist: "bg-mist text-ink",
  teal: "bg-teal text-white",
  navy: "bg-navy text-white",
};
const dark = (t?: string) => t === "teal" || t === "navy";
const pad = "py-[clamp(64px,8vw,140px)]";

function Anim({ a, delay, className, children }: { a?: string; delay?: number; className?: string; children: React.ReactNode }) {
  if (a === "none") return <div className={className}>{children}</div>;
  return (
    <Reveal delay={delay} className={className}>
      {children}
    </Reveal>
  );
}
function Heading({ accent, heading, tone, as: H = "h2" }: { accent?: string; heading?: string; tone?: string; as?: "h2" | "h1" }) {
  return (
    <H className="mt-6 text-[clamp(32px,4vw,72px)] leading-[0.98]">
      {heading && <span className="display block">{heading}</span>}
      {accent && <span className={`serif-i block ${dark(tone) ? "text-aqua" : ""}`}>{accent}</span>}
    </H>
  );
}
function Btn({ b, tone }: { b?: { label?: string; url?: string }; tone?: string }) {
  if (!b?.label || !b?.url) return null;
  return (
    <Link href={b.url} className={`line-link label mt-10 w-full max-w-[260px] ${dark(tone) ? "text-white" : ""}`}>
      {b.label}
    </Link>
  );
}

function About({ b }: { b: Block }) {
  const img = mediaUrl(b.image) ?? "/img/tile-stables.jpg";
  return (
    <section className={TONE[b.tone ?? "teal"]}>
      <div className={`wrap grid gap-10 ${pad} md:grid-cols-12 md:items-center`}>
        <div className="md:col-span-7">
          {b.label && <p className={`label ${dark(b.tone) ? "text-white/75" : "text-ink/60"}`}>{b.label}</p>}
          <Anim a={b.animation}>
            <Heading heading={b.heading} accent={b.accent} tone={b.tone} />
          </Anim>
          <Anim a={b.animation} delay={100}>
            {b.body && <p className={`mt-8 max-w-[520px] text-[16px] leading-[1.65] lg:text-[17px] ${dark(b.tone) ? "text-white/90" : "text-ink/80"}`}>{b.body}</p>}
            {b.note && <p className={`mt-4 max-w-[520px] text-[15px] leading-[1.65] ${dark(b.tone) ? "text-white/70" : "text-ink/60"}`}>{b.note}</p>}
            <Btn b={b.button} tone={b.tone} />
          </Anim>
        </div>
        <Anim a={b.animation} delay={150} className="md:col-span-5">
          <div className="relative aspect-[4/3] overflow-hidden md:aspect-[4/5]">
            <Image src={img} alt={b.image?.alt || b.label || b.heading || "Zabeel Feed mill and animal nutrition"} fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
          </div>
        </Anim>
      </div>
    </section>
  );
}

function Highlights({ b, cat }: { b: Block; cat: Catalog }) {
  const picked = ((b.items ?? []) as Block[])
    .filter((i) => i.product && typeof i.product === "object")
    .map((i) => {
      const p = cat.getProduct(i.product.slug) ?? toProduct(i.product);
      return { name: p.name, image: mediaUrl(i.image) ?? p.images[0], product: p };
    });
  const items = picked.length ? picked : cat.featured;
  if (!items.length) return null;
  return (
    <section className={TONE[b.tone ?? "navy"]}>
      <div className={`wrap ${pad}`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            {b.label && <p className={`label ${dark(b.tone ?? "navy") ? "text-white/75" : "text-ink/60"}`}>{b.label}</p>}
            <h2 className="mt-6 text-[clamp(32px,4vw,72px)] leading-[0.98]">
              {b.accent && <span className="serif-i">{b.accent}</span>} {b.heading && <span className="display">{b.heading}</span>}
            </h2>
          </div>
          {b.button?.label && (
            <Link href={b.button.url ?? "/shop"} className={`line-link label w-full max-w-[260px] ${dark(b.tone ?? "navy") ? "text-white" : ""}`}>
              {b.button.label}
            </Link>
          )}
        </div>
        <div className="no-scrollbar -mx-[var(--gutter)] mt-[clamp(40px,5vw,80px)] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] md:mx-0 md:grid md:grid-cols-3 md:gap-px md:overflow-visible md:px-0">
          {items.map((f, k) => (
            <Anim key={f.product.slug} a={b.animation} delay={k * 120} className="w-[78%] shrink-0 snap-start bg-white text-ink md:w-auto">
              <Link href={`/product/${f.product.slug}`} className="group block">
                <div className="relative aspect-square overflow-hidden">
                  {f.image && (
                    <Image
                      src={f.image}
                      alt={f.name}
                      fill
                      sizes="(min-width:768px) 33vw, 80vw"
                      className="object-contain object-bottom scale-[0.92] transition-transform duration-[1.4s] ease-[cubic-bezier(.2,.7,.1,1)] group-hover:-translate-y-2"
                    />
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-ink/10 px-4 py-4 lg:py-5">
                  <span className="text-[clamp(17px,1.3vw,22px)] font-light">{f.name}</span>
                  <span className="label inline-flex items-center gap-1.5">
                    Discover <ArrowNE className="w-2.5 h-2.5" />
                  </span>
                </div>
              </Link>
            </Anim>
          ))}
        </div>
      </div>
    </section>
  );
}

function Clients({ b }: { b: Block }) {
  const items = (b.items ?? []) as Block[];
  return (
    <section className={TONE[b.tone ?? "white"]}>
      <div className={`wrap ${pad}`}>
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            {b.label && <p className={`label ${dark(b.tone) ? "text-white/75" : "text-ink/60"}`}>{b.label}</p>}
            <h2 className="mt-6 text-[clamp(32px,4vw,72px)] leading-[0.98]">
              {b.accent && <span className="serif-i block">{b.accent}</span>}
              {b.heading && <span className="display block">{b.heading}</span>}
            </h2>
          </div>
          {b.body && <p className={`text-[15px] leading-[1.65] md:col-span-4 md:col-start-9 ${dark(b.tone) ? "text-white/75" : "text-ink/70"}`}>{b.body}</p>}
        </div>
        {items.length > 0 && (
          <ul className={`mt-[clamp(40px,5vw,80px)] grid grid-cols-2 border-l border-t md:grid-cols-3 ${dark(b.tone) ? "border-white/15" : "border-ink/15"}`}>
            {items.map((c, k) => {
              const logo = mediaUrl(c.logo);
              const inner = logo ? (
                <Image src={logo} alt={c.name} width={180} height={72} className="h-12 w-auto object-contain opacity-85 grayscale transition hover:grayscale-0" />
              ) : (
                <span className="text-[clamp(15px,1.3vw,20px)] font-light">{c.name}</span>
              );
              return (
                <li key={c.name + k} className={`flex min-h-[110px] items-center justify-center border-b border-r p-5 text-center md:min-h-[150px] ${dark(b.tone) ? "border-white/15" : "border-ink/15"}`}>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer">
                      {inner}
                    </a>
                  ) : (
                    inner
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {b.showQuoteLink !== false && (
          <Link href="/business#quote" className={`label mt-8 inline-flex items-center gap-2 hover:text-aqua ${dark(b.tone) ? "text-white/80" : "text-ink/80"}`}>
            Buying for a business? Request a quote <ArrowNE className="w-2.5 h-2.5" />
          </Link>
        )}
      </div>
    </section>
  );
}

function Facility({ b }: { b: Block }) {
  const slides = ((b.slides ?? []) as Block[]).map((s, k) => ({
    src: mediaUrl(s.image) ?? DEFAULT_SLIDES[k % DEFAULT_SLIDES.length].src,
    alt: s.image?.alt ?? DEFAULT_SLIDES[k % DEFAULT_SLIDES.length].alt,
    kicker: s.kicker ?? "",
    title: s.title ?? "",
    text: s.text ?? "",
  }));
  return <FacilityCarousel slides={slides} label={b.label} accent={b.accent} heading={b.heading} autoplay={b.autoplaySeconds ?? 7} />;
}

function youtubeId(u?: string) {
  const m = u?.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m?.[1];
}
function Video({ b }: { b: Block }) {
  const file = mediaUrl(b.file);
  const yt = youtubeId(b.youtube);
  if (!file && !yt) return null;
  return (
    <section className={TONE[b.tone ?? "white"]}>
      <div className={`wrap ${pad}`}>
        {b.label && <p className={`label ${dark(b.tone) ? "text-white/75" : "text-ink/60"}`}>{b.label}</p>}
        {b.heading && <h2 className="mt-6 text-[clamp(26px,2.8vw,48px)] font-light leading-tight">{b.heading}</h2>}
        <Anim a={b.animation} className="mt-10">
          <div className="relative aspect-video overflow-hidden bg-navy">
            {yt ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0${b.autoplay ? "&autoplay=1&mute=1&loop=1&playlist=" + yt : ""}`}
                title={b.heading ?? "Video"}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            ) : (
              <video
                className="absolute inset-0 h-full w-full object-cover"
                src={file}
                poster={mediaUrl(b.poster)}
                controls={!b.autoplay}
                autoPlay={!!b.autoplay}
                muted={!!b.autoplay}
                loop={!!b.autoplay}
                playsInline
              />
            )}
          </div>
          {b.caption && <p className={`mt-4 text-[14px] ${dark(b.tone) ? "text-white/70" : "text-ink/60"}`}>{b.caption}</p>}
        </Anim>
      </div>
    </section>
  );
}

function TextImage({ b }: { b: Block }) {
  const img = mediaUrl(b.image);
  const left = b.imageSide === "left";
  return (
    <section className={TONE[b.tone ?? "white"]}>
      <div className={`wrap grid gap-10 ${pad} md:grid-cols-12 md:items-center`}>
        <div className={`md:col-span-6 ${left ? "md:order-2 md:col-start-7" : ""}`}>
          {b.label && <p className={`label ${dark(b.tone) ? "text-white/75" : "text-ink/60"}`}>{b.label}</p>}
          <Anim a={b.animation}>
            <Heading heading={b.heading} accent={b.accent} tone={b.tone} />
            {b.body && <p className={`mt-8 max-w-[520px] whitespace-pre-line text-[16px] leading-[1.65] ${dark(b.tone) ? "text-white/85" : "text-ink/75"}`}>{b.body}</p>}
            <Btn b={b.button} tone={b.tone} />
          </Anim>
        </div>
        {img && (
          <Anim a={b.animation} delay={120} className={`md:col-span-5 ${left ? "md:order-1 md:col-start-1" : "md:col-start-8"}`}>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src={img} alt={b.image?.alt || b.heading || ""} fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
            </div>
          </Anim>
        )}
      </div>
    </section>
  );
}

function Banner({ b }: { b: Block }) {
  const img = mediaUrl(b.image);
  if (!img) return null;
  return (
    <section className="relative h-[min(80svh,620px)] min-h-[420px] overflow-hidden bg-navy text-white">
      <Image src={img} alt={b.image?.alt || b.heading || ""} fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent" />
      <div className="wrap relative flex h-full flex-col justify-end pb-12">
        {b.heading && <h2 className="max-w-[760px] text-[clamp(32px,4vw,72px)] font-light leading-[1]">{b.heading}</h2>}
        {b.text && <p className="mt-4 max-w-[520px] text-[16px] text-white/85">{b.text}</p>}
        <Btn b={b.button} tone="navy" />
      </div>
    </section>
  );
}

export function HomeSections({ blocks, cat, b2b }: { blocks: Block[]; cat: Catalog; b2b: boolean }) {
  return (
    <>
      {blocks
        .filter((b) => !b.hidden)
        .map((b, k) => {
          const key = (b.id as string) ?? `${b.blockType}-${k}`;
          switch (b.blockType) {
            case "about":
              return <About key={key} b={b} />;
            case "highlights":
              return <Highlights key={key} b={b} cat={cat} />;
            case "clients":
              return <Clients key={key} b={b} />;
            case "facility":
              return <Facility key={key} b={b} />;
            case "video":
              return <Video key={key} b={b} />;
            case "textImage":
              return <TextImage key={key} b={b} />;
            case "banner":
              return <Banner key={key} b={b} />;
            case "b2b":
              return b2b ? (
                <section key={key} className="bg-white">
                  <div className={`wrap ${pad}`}>
                    <B2BCard topic="Homepage" />
                  </div>
                </section>
              ) : null;
            default:
              return null;
          }
        })}
    </>
  );
}

/** What the homepage shows before anything is edited in the admin. */
export const DEFAULT_BLOCKS: Block[] = [
  {
    blockType: "about",
    tone: "teal",
    label: "About Zabeel Feed",
    heading: "STRONG FOUNDATIONS.",
    accent: "Brighter tomorrows",
    body: "At Zabeel Feed mill, our aim is to help animal owners, breeders and professionals choose nutrition for the animals in their care, bringing natural ingredients together with scientific research.",
    note: "Founded in 1985 to feed the Royal family’s animals, Zabeel Feed is today a wholly owned subsidiary of Dubai Racing Club.",
    button: { label: "About us", url: "/about" },
  },
  { blockType: "highlights", tone: "navy", label: "Product highlights", accent: "Featured", heading: "FEEDS.", button: { label: "Shop all products", url: "/shop" } },
  {
    blockType: "clients",
    tone: "white",
    label: "Our clients",
    accent: "Trusted across",
    heading: "THE GULF.",
    body: "Zabeel Feed supplies stables, farms, zoos and trade partners in the UAE and other GCC markets, including Saudi Arabia.",
    items: ["Racing stables", "Endurance teams", "Camel owners", "Livestock farms", "Zoos and wildlife parks", "Retailers and distributors"].map((name) => ({ name })),
  },
  { blockType: "facility", slides: [] },
];
