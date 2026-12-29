import { FAQ } from "./faq";
import { DEFAULT_FORMS, DEFAULT_PROMOS } from "./page-defaults";

/** Website settings controlled from the admin. Defaults match the site as approved. */
export type NavItem = { label: string; url: string; mega?: boolean };
export type Site = {
  contact: {
    email: string;
    phone: string;
    phoneHref: string;
    whatsapp: string;
    whatsappNumber: string;
    whatsappMessage: string;
    instagram: string;
    facebook?: string;
    arabicUrl: string;
    address: string[];
    hours: string[];
  };
  logo: string;
  logoLight: string;
  logoH: { m: number; d: number };
  colors: { teal: string; aqua: string; navy: string; ink: string; mist: string };
  announcement: { text: string; url?: string } | null;
  chatbot: boolean;
  whatsappButton: boolean;
  b2bCards: boolean;
  animations: "on" | "subtle" | "off";
  checkout: boolean;
  nav: NavItem[];
  show: { search: boolean; phone: boolean; account: boolean; arabic: boolean };
  footer: {
    kicker: string;
    heading: string;
    headingUrl: string;
    columns: { heading: string; links: { label: string; url: string }[] }[];
    showPayments: boolean;
    showWatermark: boolean;
    watermarkImage?: string;
    copyright: string;
  };
  seo: { title: string; description: string; image?: string; index: boolean };
  payments: { card: boolean; cod: boolean; transfer: boolean; transferDetails?: string; deliveryFee: number; freeOver?: number };
  b2bCard: { kicker: string; accent: string; heading: string; body: string; buttonLabel: string; compactText: string };
  consultPanel: { kicker: string; accent: string; heading: string; body: string; buttonLabel: string };
  forms: typeof DEFAULT_FORMS;
  faqs: [string, string][];
  navTranslated?: boolean;
  footerTranslated?: boolean;
  untranslated?: boolean;
  missingAr?: string[];
};

const digits = (s: string) => s.replace(/[^\d]/g, "");

export const defaultSite: Site = {
  contact: {
    email: "info@zabeelfeed.ae",
    phone: "+971 4 282 7491",
    phoneHref: "tel:+97142827491",
    whatsappNumber: "971551866570",
    whatsapp: "https://wa.me/971551866570",
    whatsappMessage: "Hello Zabeel Feed, I have a question.",
    instagram: "https://www.instagram.com/zabeelfeed/",
    arabicUrl: "/ar",
    address: ["Exit 37, Dubai–Al Ain Road", "Next to Sanad Academy, Margham", "Dubai, United Arab Emirates"],
    hours: ["Mon–Thurs 7:30 AM–3:30 PM", "Fri–Sat 7:30 AM–11:30 AM"],
  },
  logo: "/img/logo.png",
  logoLight: "/img/logo-white.png",
  logoH: { m: 48, d: 38 },
  colors: { teal: "#102e30", aqua: "#00b6b5", navy: "#070b20", ink: "#0b1230", mist: "#e3e6eb" },
  announcement: null,
  chatbot: true,
  whatsappButton: true,
  b2bCards: true,
  animations: "on",
  checkout: true,
  nav: [
    { url: "/", label: "Home" },
    { url: "/shop", label: "Products", mega: true },
    { url: "/services", label: "Services" },
    { url: "/our-brand", label: "Our Brand" },
    { url: "/about", label: "About" },
    { url: "/media", label: "Media" },
    { url: "/contact", label: "Contact Us" },
  ],
  show: { search: true, phone: true, account: true, arabic: true },
  footer: {
    kicker: "Stay connected",
    heading: "LET’S TALK",
    headingUrl: "/contact",
    columns: [
      {
        heading: "Customer support",
        links: [
          { url: "/account", label: "My account" },
          { url: "/account#orders", label: "Order history" },
          { url: "/track-order", label: "Track my order" },
          { url: "/business#quote", label: "Business quotes" },
        ],
      },
      {
        heading: "Useful links",
        links: [
          { url: "/terms", label: "Terms & conditions" },
          { url: "/privacy", label: "Privacy policy" },
          { url: "/delivery-shipping", label: "Delivery & shipping" },
          { url: "/refund-returns", label: "Refund & returns policy" },
          { url: "/faqs", label: "FAQs" },
        ],
      },
    ],
    showPayments: true,
    showWatermark: true,
    watermarkImage: "/img/texture.jpg",
    copyright: "Zabeel Feed",
  },
  seo: {
    title: "Animal feed UAE | Zabeel Feed",
    description:
      "Shop premium animal feed in the UAE from Zabeel Feed, made in Dubai since 1985. Feeds and supplements for horses, camels, livestock, birds and exotic animals.",
    index: false,
  },
  payments: { card: false, cod: true, transfer: true, deliveryFee: 0 },
  b2bCard: DEFAULT_PROMOS.b2bCard,
  consultPanel: DEFAULT_PROMOS.consultPanel,
  forms: DEFAULT_FORMS,
  faqs: FAQ,
};

export function waLink(site: Site, text?: string) {
  return `https://wa.me/${digits(site.contact.whatsappNumber)}?text=${encodeURIComponent(text ?? site.contact.whatsappMessage)}`;
}
export { digits };
