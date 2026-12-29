import Link from "next/link";
import PageHead from "./PageHead";

export type PolicySection = { h?: string; p: string[] };

export default function PolicyPage({
  accent,
  title,
  crumb,
  lead,
  sections,
}: {
  accent: string;
  title: string;
  crumb: string;
  lead?: string;
  sections: PolicySection[];
}) {
  return (
    <>
      <PageHead crumbs={[{ href: "/", label: "Home" }, { label: crumb }]} accent={accent} title={title} />
      <section className="bg-white">
        <div className="wrap grid pb-[clamp(80px,10vw,180px)] md:grid-cols-12">
          <div className="md:col-span-7 md:col-start-5 text-[15px] leading-[1.75] text-ink/80">
            {lead && <p className="mb-10 text-[clamp(18px,1.5vw,22px)] font-light leading-[1.5] text-ink">{lead}</p>}
            {sections.map((s, i) => (
              <div key={i} className="border-t border-ink/15 py-7">
                {s.h && <h2 className="label mb-3 text-ink">{s.h}</h2>}
                {s.p.map((t) => (
                  <p key={t} className="mb-3 last:mb-0">
                    {t}
                  </p>
                ))}
              </div>
            ))}
            <Link href="/contact" className="btn btn-dark mt-6">
              Contact our team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
