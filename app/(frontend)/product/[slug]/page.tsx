import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
import BuyBox from "@/components/BuyBox";
import ProductCard from "@/components/ProductCard";
import { products, summary, lede, packSize, productCopy, isVet as vetOnly } from "@/lib/catalog";
import { getCatalog } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { localeHref } from "@/lib/i18n";

export const dynamicParams = true;
type P = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { getProduct } = await getCatalog();
  const p = getProduct((await params).slug);
  if (!p) return {};
  const pc = productCopy(p);
  return {
    title: pc?.seoTitle ? { absolute: `${pc.seoTitle} | Zabeel Feed` } : p.name,
    description: pc?.seoDesc ?? lede(p, 155),
    openGraph: { images: p.images.slice(0, 1) },
  };
}

function Body({ text }: { text: string }) {
  const lines = text.split("\n").filter(Boolean);
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) {
      out.push(
        <ul key={out.length} className="my-4 space-y-1.5">
          {list.map((l, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-aqua">—</span>
              <span>{l}</span>
            </li>
          ))}
        </ul>
      );
      list = [];
    }
  };
  lines.forEach((l) => {
    if (l.startsWith("• ")) list.push(l.slice(2));
    else {
      flush();
      const heading = l.length < 48 && !/[.,;]$/.test(l) && /^[A-Z]/.test(l);
      out.push(
        heading ? (
          <p key={out.length} className="label mt-8 mb-2 text-ink">
            {l}
          </p>
        ) : (
          <p key={out.length} className="mb-4">
            {l}
          </p>
        )
      );
    }
  });
  flush();
  return <div className="text-[15px] leading-[1.7] text-ink/80">{out}</div>;
}

export default async function ProductPage({ params }: P) {
  const lang = await getLang();
  const { getProduct, categoryOf, related, goals, productsFor } = await getCatalog(lang);
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const cat = categoryOf(p);
  const rel = related(p, 4);
  const tags = goals.filter((g) => productsFor(g.match).some((x) => x.id === p.id));
  const pc = productCopy(p);
  const size = pc?.packs?.[0] ?? packSize(p);
  const intro = pc?.lede || lede(p);
  const isVet = vetOnly(p);

  const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || "https://zabeelfeed.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.images.map((i) => (i.startsWith("http") ? i : new URL(i, siteOrigin).toString())),
    description: pc?.lede || summary(p),
    brand: { "@type": "Brand", name: "Zabeel Feed" },
    ...(p.purchasable ? { offers: { "@type": "Offer", priceCurrency: "AED", price: p.price, availability: "https://schema.org/InStock" } } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <section className="bg-white">
        <div className="wrap pt-[calc(var(--header-h)+28px)]">
          <nav aria-label="Breadcrumb" className="label flex flex-wrap gap-2 text-ink/60">
            <Link href={localeHref(lang, "/")} className="hover:text-aqua">Home</Link>/<Link href={localeHref(lang, "/shop")} className="hover:text-aqua">Shop</Link>/
            {cat && (
              <>
                <Link href={localeHref(lang, `/shop/${cat.slug}`)} className="hover:text-aqua">{cat.label}</Link>/
              </>
            )}
            <span>{p.name}</span>
          </nav>
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16 pb-[clamp(56px,7vw,120px)]">
            <div className="lg:col-span-7">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)]">
                <Gallery images={p.images} name={p.name} />
              </div>
            </div>
            <div className="lg:col-span-5">
              <p className="label text-ink/50">{cat?.title ?? "Zabeel Feed"}{size ? ` · ${size}` : ""}</p>
              <h1 className="mt-4 text-[clamp(26px,2.8vw,48px)] font-light leading-[0.98] tracking-[-0.03em]">{p.name}</h1>
              {intro && <p className="mt-6 text-[17px] leading-[1.55] text-ink/80">{intro}</p>}
              {isVet && <p className="label mt-4 text-ink">Use under veterinary advice</p>}
              {tags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {tags.slice(0, 5).map((t) => (
                    <Link key={t.slug} href={`/goal/${t.slug}`} className="border border-ink/15 px-3 py-1 text-[11px] uppercase tracking-[0.08em] hover:border-ink">
                      {t.label}
                    </Link>
                  ))}
                </div>
              )}
              <BuyBox p={p} />
              {pc ? (
                <details className="group mt-10 border-t border-ink/15 pt-6" open>
                  <summary className="flex cursor-pointer list-none items-center justify-between">
                    <span className="label">Details & feeding</span>
                    <span className="text-xl font-extralight group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <div className="mt-6 text-[15px] leading-[1.7] text-ink/80">
                    {pc.benefits && pc.benefits.length > 0 && (
                      <ul className="mb-6 space-y-1.5">
                        {pc.benefits.map((b) => (
                          <li key={b} className="flex gap-3">
                            <span className="text-aqua">—</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p>{pc.description}</p>
                    {pc.feeding && pc.feeding.length > 0 && (
                      <>
                        <p className="label mt-8 mb-2 text-ink">Feeding guide</p>
                        {pc.feeding.map((f) => (
                          <p key={f}>{f}</p>
                        ))}
                      </>
                    )}
                    {pc.ingredients && pc.ingredients.length > 0 && (
                      <>
                        <p className="label mt-8 mb-2 text-ink">Ingredients / analysis</p>
                        {pc.ingredients.map((f) => (
                          <p key={f}>{f}</p>
                        ))}
                      </>
                    )}
                  </div>
                </details>
              ) : (p.description || summary(p).length > lede(p).length) && (
                <details className="group mt-10 border-t border-ink/15 pt-6" open>
                  <summary className="flex cursor-pointer list-none items-center justify-between">
                    <span className="label">Details & feeding</span>
                    <span className="text-xl font-extralight group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <div className="mt-6">
                    <Body text={p.description || summary(p)} />
                  </div>
                </details>
              )}
              {p.specs && p.specs.length > 0 && (
                <div className="mt-8 border-t border-ink/15">
                  {p.specs.map((spec, idx) => (
                    <details key={`${spec.heading}-${idx}`} className="group border-b border-ink/15 py-5" open={idx === 0}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                        <span className="label">{spec.heading}</span>
                        <span className="text-xl font-extralight transition-transform group-open:rotate-45">+</span>
                      </summary>
                      <div className="wc-spec-html mt-4" dangerouslySetInnerHTML={{ __html: spec.contentHtml }} />
                    </details>
                  ))}
                </div>
              )}
              {p.sku && <p className="label mt-8 text-ink/40">SKU {p.sku}</p>}
            </div>
          </div>
        </div>
      </section>

      {rel.length > 0 && (
        <section className="bg-white border-t border-ink/10">
          <div className="wrap py-[clamp(56px,7vw,120px)]">
            <div className="flex items-end justify-between">
              <h2 className="text-[clamp(26px,2.8vw,48px)] font-light leading-none tracking-[-0.03em]">
                Complete your <span className="serif-i">feeding programme</span>
              </h2>
              {cat && (
                <Link href={`/shop/${cat.slug}`} className="line-link label">
                  All {cat.label.toLowerCase()}
                </Link>
              )}
            </div>
            <div className="mt-10 grid grid-cols-2 gap-px bg-ink/10 border border-ink/10 md:grid-cols-4">
              {rel.map((r, i) => (
                <ProductCard key={r.id} p={r} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}    </>
  );
}
