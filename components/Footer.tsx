import Link from "next/link";
import { headers } from "next/headers";
import { getSite } from "@/lib/store";
import { waLink } from "@/lib/site";
import { tr, localeHref, type Lang } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import { ArrowUp } from "./icons";

const Heading = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[17px] lg:text-[19px] font-normal text-white">{children}</p>
);

export default async function Footer() {
  const [site, hdrs] = await Promise.all([getSite(), headers()]);
  const lang: Lang = hdrs.get("x-zf-lang") === "ar" ? "ar" : "en";
  const fLabel = (s: string) => (site.footerTranslated ? s : tr(lang, s));
  const lh = (u: string) => localeHref(lang, u);
  const contact = site.contact;
  const F = site.footer;
  return (
    <footer className="bg-teal text-pale border-t border-white/10">
      {/* 06 / STAY CONNECTED + LET'S TALK */}
      <div className="wrap pt-10 lg:pt-12">
        <div className="flex items-center justify-between">
          <p className="label text-pale/70">{F.kicker}</p>
          <a href="#top" className="line-link label text-pale/70 gap-3">
            Back to top <ArrowUp className="w-3 h-4" />
          </a>
        </div>
        <Link href={F.headingUrl} className="group mt-[clamp(28px,3.5vw,56px)] flex items-end justify-between">
          <span className="display whitespace-nowrap text-[clamp(44px,6.5vw,120px)] leading-[0.82] text-pale transition-colors group-hover:text-white">
            {F.heading}
          </span>
          <svg
            viewBox="0 0 100 80"
            className="hidden sm:block mb-[0.8vw] w-[clamp(40px,4vw,68px)] text-pale transition-transform duration-700 group-hover:translate-x-1.5 group-hover:-translate-y-1.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
            aria-hidden
          >
            <path d="M2 78L98 4M40 4h58v52" />
          </svg>
        </Link>
      </div>

      {/* Link columns */}
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-12 pt-[clamp(48px,5vw,80px)] pb-[clamp(48px,5vw,80px)] lg:grid-cols-[1.1fr_1fr_1fr]">
        {F.columns.map((col, k) => (
          <div key={col.heading + k}>
            <Heading>{fLabel(col.heading)}</Heading>
            <ul className="mt-5 space-y-3">
              {col.links.map((l) => (
                <li key={l.url + l.label}>
                  <Link href={lh(l.url)} className="text-[14px] text-white/75 hover:text-aqua transition-colors">
                    {fLabel(l.label)}
                  </Link>
                </li>
              ))}
            </ul>
            {k === 0 && F.showPayments && (
              <div className="mt-10">
                <Heading>We accept</Heading>
                <div className="mt-4 flex gap-2">
                  <PayVisa />
                  <PayMastercard />
                  <PayAmex />
                </div>
              </div>
            )}
          </div>
        ))}
        <div className="col-span-2 lg:col-span-1">
          <Heading>Contact us</Heading>
          <div className="mt-5 flex items-center gap-5 text-white">
            <a href={waLink(site)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="hover:text-aqua transition-colors">
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path d="M3.5 20.5l1.3-4.2A8.6 8.6 0 1 1 8 19.4l-4.5 1.1z" strokeLinejoin="round" />
                <path d="M9 8.3c.2-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.2.3 0 .5.6 1 1.4 1.8 2.5 2.3.2.1.4 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .6-.3 1.4-1 1.7-.7.3-1.6.3-3-.3-2-.9-3.6-2.7-4.2-4.2-.4-1.2-.2-2.3.1-3.1z" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href={`mailto:${contact.email}`} aria-label="Email" className="hover:text-aqua transition-colors">
              <svg viewBox="0 0 26 20" className="w-7 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <rect x="1" y="1" width="24" height="18" rx="1.5" />
                <path d="M1.5 1.8l11.5 9 11.5-9M1.5 18.2l8.5-7.6M24.5 18.2L16 10.6" />
              </svg>
            </a>
            <a href={contact.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-aqua transition-colors">
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                <circle cx="12" cy="12" r="4.3" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Embossed texture with address details */}
      <div className="relative bg-[#133a3d]">
        {F.showWatermark && (
          <div
            className="relative aspect-[3.1/1] lg:aspect-[3.3/1] bg-cover bg-top"
            style={{ backgroundImage: `url(${site.footer.watermarkImage ?? "/img/texture.jpg"})` }}
            role="img"
            aria-label={site.footer.copyright}
          >
            <div className="absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-b from-transparent to-[#133a3d]" />
          </div>
        )}
        <div>
          <div className="wrap grid gap-8 pt-6 pb-8 lg:pb-10 sm:grid-cols-3 text-white/85">
            <div>
              <p className="label text-pale/60 mb-3">Enquiries</p>
              <a href={`mailto:${contact.email}`} className="block text-[15px] hover:text-aqua">
                {contact.email}
              </a>
              <a href={contact.phoneHref} className="mt-1 block text-[15px] hover:text-aqua">
                {contact.phone}
              </a>
            </div>
            <div className="sm:text-center">
              <p className="label text-pale/60 mb-3">Find us</p>
              <address className="not-italic text-[12px] leading-[1.75]">
                {contact.address.map((a) => (
                  <span key={a} className="block">
                    {a}
                  </span>
                ))}
              </address>
            </div>
            <div className="sm:text-right">
              <p className="label text-pale/60 mb-3">Visiting hours</p>
              <p className="text-[12px] leading-[1.75]">
                {contact.hours.map((h) => (
                  <span key={h} className="block">
                    {h}
                  </span>
                ))}
              </p>
            </div>
          </div>
          <div className="wrap flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-4 text-[11px] uppercase tracking-[0.1em] text-white/45">
            <span>© {new Date().getFullYear()} {site.footer.copyright}</span>
            <LanguageSwitcher className="normal-case text-[12px] tracking-normal hover:text-white" />
          </div>
        </div>
      </div>
    </footer>
  );
}

function PayBadge({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <span className="grid h-[34px] w-[60px] place-items-center rounded-[2px] bg-white" role="img" aria-label={label}>
      {children}
    </span>
  );
}
const PayVisa = () => (
  <PayBadge label="Visa">
    <span className="text-[15px] font-extrabold italic tracking-[-0.02em] text-[#1a1f71]">VISA</span>
  </PayBadge>
);
const PayMastercard = () => (
  <PayBadge label="Mastercard">
    <svg viewBox="0 0 40 24" className="h-[20px] w-auto" aria-hidden>
      <circle cx="15" cy="12" r="10" fill="#eb001b" />
      <circle cx="25" cy="12" r="10" fill="#f79e1b" />
      <path d="M20 3.3a10 10 0 0 1 0 17.4 10 10 0 0 1 0-17.4z" fill="#ff5f00" />
    </svg>
  </PayBadge>
);
const PayAmex = () => (
  <PayBadge label="American Express">
    <span className="grid h-[26px] w-[52px] place-items-center bg-[#2671b9] text-center text-[11px] font-bold leading-[1.05] text-white">
      AMERICAN
      <br />
      EXPRESS
    </span>
  </PayBadge>
);
