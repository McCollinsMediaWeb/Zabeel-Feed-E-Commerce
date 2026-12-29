import Link from "next/link";
import { ArrowNE } from "./icons";
import { getSite } from "@/lib/store";

/** "Buying for your business?" card — links to the quotation form on /business. */
export default async function B2BCard({ compact = false, topic }: { compact?: boolean; topic?: string }) {
  const site = await getSite();
  if (!site.b2bCards) return null;
  const c = site.b2bCard;
  const href = topic ? `/business?products=${encodeURIComponent(topic)}#quote` : "/business#quote";
  if (compact) {
    return (
      <Link href={href} className="group mt-8 flex items-center justify-between gap-6 border border-ink/15 p-5 transition-colors hover:border-ink">
        <div>
          <p className="label text-ink/50">{c.kicker}</p>
          <p className="mt-2 text-[17px] font-light">{c.compactText}</p>
        </div>
        <ArrowNE className="w-3 h-3 shrink-0 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
      </Link>
    );
  }
  return (
    <section className="bg-white">
      <div className="wrap pb-[clamp(64px,8vw,140px)]">
        <div className="relative overflow-hidden bg-navy text-white">
          <div className="grid gap-10 p-[clamp(28px,4.5vw,72px)] md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="label text-white/60">{c.kicker}</p>
              <h2 className="mt-6 text-[clamp(32px,4vw,72px)] leading-[0.98]">
                <span className="serif-i block text-aqua">{c.accent}</span>
                <span className="display block">{c.heading}</span>
              </h2>
            </div>
            <div className="md:col-span-5">
              <p className="caps-sm max-w-[400px] text-white/80">{c.body}</p>
              <Link href={href} className="btn mt-8 bg-white text-navy hover:bg-aqua hover:text-white">
                {c.buttonLabel} <ArrowNE className="w-2.5 h-2.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
