"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { fmt } from "@/lib/shop-utils";
import { waLink, type Site } from "@/lib/site";
import { useSite, useMenu, searchProducts, type MenuCat } from "./site";
import { CloseIcon } from "./icons";

type Link_ = { href: string; label: string; external?: boolean };
type Msg = {
  from: "bot" | "me";
  text: string;
  links?: Link_[];
  products?: { slug: string; name: string; image?: string; price: string }[];
  ask?: string[];
};


const QUICK = ["Find a feed", "Common questions", "Bulk or trade quote", "Delivery", "Talk to the team"];

const FAQ_KEYS: [RegExp, number][] = [
  [/\b(order|buy|purchase|checkout)\b/i, 0],
  [/\b(deliver|delivery|shipping|ship)\b/i, 1],
  [/\b(pay|payment|card|cash|transfer)\b/i, 2],
  [/\b(price on request|request price|why no price)\b/i, 3],
  [/\b(choose|recommend|which feed|best feed|advice)\b/i, 4],
  [/\b(store|storage|keep)\b/i, 5],
  [/\b(showroom|visit|address|location|where are you)\b/i, 6],
  [/\b(distributor|oman|saudi|ksa|qatar|kuwait|bahrain)\b/i, 8],
  [/\b(wrong|return|refund|damaged)\b/i, 9],
  [/\b(track|status|my order)\b/i, 10],
  [/\b(how much hay|hay per day)\b/i, 11],
];

async function reply(input: string, site: Site, categories: MenuCat[]): Promise<Msg> {
  const FAQ = site.faqs;
  const contact = site.contact;
  const wa = (text: string) => waLink(site, text);
  const q = input.trim();
  const t = q.toLowerCase();
  if (!t) return { from: "bot", text: "How can I help?" };

  const exact = FAQ.find(([fq]) => fq.toLowerCase() === t);
  if (exact) return { from: "bot", text: exact[1] };
  if (/common questions|faq|questions/.test(t))
    return { from: "bot", text: "Here are the questions customers ask most. Tap one, or type your own.", ask: FAQ.map(([fq]) => fq) };

  if (/bulk|trade|wholesale|quote|quotation|business|tonnage|large order/.test(t))
    return {
      from: "bot",
      text: "For bulk and trade orders, send us your product list and quantities and our sales team will come back to you with a quotation.",
      links: [
        { href: "/business#quote", label: "Request a quote" },
        { href: wa("Hello Zabeel Feed, I'd like a quote for a bulk order."), label: "WhatsApp the sales team", external: true },
      ],
    };
  if (/hour|open|timing|time|when/.test(t))
    return { from: "bot", text: `Our Dubai showroom in Margham is open ${contact.hours.join(" and ")}.`, links: [{ href: "/contact", label: "All showrooms and distributors" }] };
  if (/talk|human|agent|person|call|phone|whatsapp|team|contact/.test(t))
    return {
      from: "bot",
      text: `You can reach our Dubai team on ${contact.phone}, by email at ${contact.email}, or on WhatsApp.`,
      links: [
        { href: wa("Hello Zabeel Feed, I have a question."), label: "Chat on WhatsApp", external: true },
        { href: contact.phoneHref, label: `Call ${contact.phone}`, external: true },
        { href: "/contact", label: "Send an enquiry" },
      ],
    };
  if (/find a feed|^feed$|^products?$|^shop$/.test(t))
    return {
      from: "bot",
      text: "Which animals are you feeding? Pick a category, or type a product name such as oats, electrolyte or Champion Mix.",
      links: categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.label })),
    };

  const faq = FAQ_KEYS.find(([re]) => re.test(t));
  const found = await searchProducts(q, 4);

  if (found.length)
    return {
      from: "bot",
      text: found.length === 1 ? "Here’s what I found:" : `Here are ${found.length} products that match:`,
      products: found.map((p) => ({ slug: p.slug, name: p.name, image: p.image, price: p.purchasable ? fmt(p.price) : "Price on request" })),
      links: [{ href: `/search?q=${encodeURIComponent(q)}`, label: "See all results" }],
    };

  const cat = categories.find((c) => t.includes(c.label.toLowerCase().replace(/s$/, "")) || c.groups.some((g) => g.items.some((l) => t.includes(l.label.toLowerCase()))));
  if (cat)
    return {
      from: "bot",
      text: `${cat.intro}`,
      links: [{ href: `/shop/${cat.slug}`, label: `Shop ${cat.label.toLowerCase()}` }, ...cat.groups.flatMap((g) => g.items).slice(0, 4).map((l) => ({ href: `/shop/${cat.slug}/${l.slug}`, label: l.label }))],
    };

  const words = t.split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  let best = -1, score = 0;
  FAQ.forEach(([fq, fa], i) => {
    const hay = (fq + " " + fa).toLowerCase();
    const sc = words.filter((w) => hay.includes(w)).length + words.filter((w) => fq.toLowerCase().includes(w)).length;
    if (sc > score) { score = sc; best = i; }
  });
  if (!faq && best >= 0 && score >= 3) return { from: "bot", text: FAQ[best][1], links: [{ href: "/faqs", label: "All FAQs" }] };

  if (faq) {
    const [question, answer] = FAQ[faq[1]];
    return { from: "bot", text: answer, links: [{ href: "/faqs", label: question }] };
  }

  return {
    from: "bot",
    text: "I couldn’t find that. Our team can help you directly.",
    links: [
      { href: wa(`Hello Zabeel Feed, ${q}`), label: "Ask on WhatsApp", external: true },
      { href: `/contact?topic=${encodeURIComponent(q.slice(0, 60))}`, label: "Send an enquiry" },
    ],
  };
}

export default function FloatingActions() {
  const site = useSite();
  const { categories } = useMenu();
  const wa = (text: string) => waLink(site, text);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "bot", text: "Hello, I’m the Zabeel Feed assistant. I can help you find a feed, request a business quote or reach our team." },
  ]);
  const [q, setQ] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: "me", text }]);
    setQ("");
    reply(text, site, categories).then((r) => setMsgs((m) => [...m, r]));
  };

  if (pathname?.startsWith("/checkout") || (!site.chatbot && !site.whatsappButton)) return null;

  return (
    <>
      {/* chat panel */}
      <div
        className={`fixed z-[56] bottom-0 right-0 left-0 sm:left-auto sm:bottom-[84px] sm:right-[var(--gutter)] sm:w-[380px] transition-all duration-500 ${
          open ? "opacity-100 translate-y-0 visible" : "opacity-0 translate-y-4 invisible pointer-events-none"
        }`}
        role="dialog"
        aria-label="Zabeel Feed assistant"
      >
        <div className="flex h-[min(78dvh,600px)] flex-col overflow-hidden bg-white shadow-[0_24px_80px_-20px_rgba(7,11,32,0.45)] sm:border sm:border-ink/10">
          <div className="flex items-center justify-between bg-navy px-5 py-4 text-white">
            <div>
              <p className="label text-white/60">Zabeel Feed</p>
              <p className="mt-1 text-[18px] font-light">
                How can we <span className="serif-i">help?</span>
              </p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="text-white/80 hover:text-white">
              <CloseIcon />
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === "me" ? "flex justify-end" : ""}>
                <div className={`max-w-[88%] text-[14px] leading-[1.55] ${m.from === "me" ? "bg-ink px-4 py-2.5 text-white" : "bg-mist px-4 py-3 text-ink"}`}>
                  {m.text}
                  {m.products && (
                    <ul className="mt-3 space-y-2">
                      {m.products.map((p) => (
                        <li key={p.slug}>
                          <Link href={`/product/${p.slug}`} className="flex items-center gap-3 bg-white p-2 hover:text-aqua">
                            <span className="relative h-12 w-12 shrink-0 border border-ink/10 bg-white">
                              {p.image && <Image src={p.image} alt="" fill sizes="48px" className="object-contain p-1" />}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[13px]">{p.name}</span>
                              <span className="block text-[11px] text-ink/55">{p.price}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {m.ask && (
                    <div className="mt-3 flex flex-col gap-1.5">
                      {m.ask.map((a) => (
                        <button key={a} onClick={() => send(a)} className="border border-ink/15 bg-white px-3 py-2 text-left text-[13px] hover:border-ink">
                          {a}
                        </button>
                      ))}
                    </div>
                  )}
                  {m.links && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.links.map((l) =>
                        l.external ? (
                          <a key={l.href} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="border border-ink/20 bg-white px-2.5 py-1 text-[12px] hover:border-ink">
                            {l.label}
                          </a>
                        ) : (
                          <Link key={l.href} href={l.href} className="border border-ink/20 bg-white px-2.5 py-1 text-[12px] hover:border-ink">
                            {l.label}
                          </Link>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-1.5">
                {QUICK.map((x) => (
                  <button key={x} onClick={() => send(x)} className="border border-ink/20 px-3 py-1.5 text-[12px] hover:border-ink hover:bg-ink hover:text-white transition-colors">
                    {x}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(q);
            }}
            className="flex items-center gap-2 border-t border-ink/10 px-4 py-3"
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ask about a feed, delivery or a quote"
              className="flex-1 bg-transparent py-2 text-[14px] outline-none placeholder:text-ink/35"
              aria-label="Your message"
            />
            <button className="label text-ink/70 hover:text-aqua">Send</button>
          </form>
        </div>
      </div>

      {/* floating buttons, right-hand side */}
      <div className={`fixed bottom-5 right-[var(--gutter)] z-[55] flex flex-col items-end gap-2.5 sm:bottom-6 ${open ? "max-sm:hidden" : ""}`}>
        {site.chatbot && (
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close assistant" : "Open chat assistant"}
          aria-expanded={open}
          className="grid h-11 w-11 sm:h-12 sm:w-12 place-items-center rounded-full bg-navy text-white shadow-[0_10px_30px_-8px_rgba(7,11,32,0.55)] transition-transform hover:scale-105"
        >
          {open ? (
            <CloseIcon className="w-4 h-4" />
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M4 5.5h16v10H9l-4.5 3.5V5.5z" strokeLinejoin="round" />
              <path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          )}
        </button>
        )}
        {site.whatsappButton && (
        <a
          href={wa("Hello Zabeel Feed, I have a question.")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Zabeel Feed on WhatsApp"
          className="grid h-11 w-11 sm:h-12 sm:w-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(7,11,32,0.45)] transition-transform hover:scale-105"
        >
          <svg viewBox="0 0 32 32" className="h-[22px] w-[22px]" fill="currentColor" aria-hidden>
            <path d="M16.04 4C9.4 4 4 9.38 4 16c0 2.12.56 4.18 1.62 6L4 28l6.18-1.6A12.02 12.02 0 0 0 16.04 28C22.66 28 28 22.62 28 16S22.66 4 16.04 4zm0 21.8c-1.84 0-3.64-.5-5.2-1.42l-.37-.22-3.67.95.98-3.57-.24-.37A9.77 9.77 0 0 1 6.2 16c0-5.42 4.42-9.82 9.84-9.82 5.42 0 9.8 4.4 9.8 9.82 0 5.42-4.38 9.8-9.8 9.8zm5.4-7.34c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.48.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
          </svg>
        </a>
        )}
      </div>
    </>
  );
}
