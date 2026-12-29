import raw from "./products.json";
import copy from "./copy.json";
import type { Product, ProductCopy } from "./shop-utils";
export * from "./shop-utils";

const staticProducts: Product[] = (raw as Product[]).map((p) => ({
  ...p,
  // Live store has a few placeholder prices (e.g. AED 1). Treat < AED 5 as "price on request".
  purchasable: p.purchasable && p.price >= 5,
}));

/* ------------------------------------------------------------------ */
/* Taxonomy — follows "Zabeel Feed Website Product Categories 2026".   */
/* Each leaf maps to live WooCommerce category slugs and/or names.     */
/* ------------------------------------------------------------------ */

export type Match = { cats?: string[]; names?: string[]; nameIncludes?: string[] };
export type Leaf = { slug: string; label: string; match: Match; intro?: string; seoTitle?: string; hidden?: boolean };
export type Group = { slug: string; label: string; items: Leaf[] };
export type Category = {
  slug: string;
  label: string;
  title: string; // serif-accent title on the page
  intro: string;
  menuLine?: string;
  seoTitle?: string;
  seoDesc?: string;
  base: Match; // everything in the category
  image: string;
  groups: Group[];
  note?: { label: string; items: string[] };
  hidden?: boolean;
  order?: number;
  untranslated?: boolean;
  missingAr?: string[];
};

export const categories: Category[] = [
  {
    slug: "horses",
    label: "Horses",
    title: "Horse Feed",
    intro: "Complete feeds for racing, endurance, breeding and the everyday horse, formulated with the UAE's equestrian scene since 1992.",
    base: { cats: ["horse-feed"] },
    image: "/img/gallery-horse.jpg",
    groups: [
      {
        slug: "performance",
        label: "Performance",
        items: [
          { slug: "flat-racing", label: "Flat Racing", match: { cats: ["flat-racing"] } },
          { slug: "endurance", label: "Endurance", match: { cats: ["endurance"] } },
          { slug: "show-jumping", label: "Show Jumping", match: { cats: ["show-jumping-dressage-polo"] } },
          { slug: "dressage", label: "Dressage", match: { cats: ["show-jumping-dressage-polo"] } },
          { slug: "polo", label: "Polo", match: { cats: ["show-jumping-dressage-polo"] } },
        ],
      },
      {
        slug: "breeding-stud",
        label: "Breeding & Stud",
        items: [
          { slug: "broodmares", label: "Broodmares", match: { cats: ["breeding"] } },
          { slug: "stallions", label: "Stallions", match: { cats: ["breeding"] } },
          { slug: "foals-youngstock", label: "Foals / Youngstock", match: { names: ["Wean Pellets"] } },
        ],
      },
      {
        slug: "lifestyle",
        label: "Lifestyle / Maintenance",
        items: [
          { slug: "leisure", label: "Leisure / Light Work", match: { names: ["Zabeel 365", "Zabeel GP", "Zabeel GP Light"] } },
          { slug: "general-purpose", label: "General Purpose", match: { names: ["Zabeel GP", "Zabeel GP Light", "The Champion Mix"] } },
        ],
      },
      {
        slug: "specialised",
        label: "Specialised Nutrition",
        items: [
          { slug: "senior", label: "Senior Horses", match: { cats: ["senior"] } },
          { slug: "low-starch", label: "Low Starch / Digestive Care", match: { names: ["Zabeel Low Starch", "Zabeel Eco-Gut"] } },
          { slug: "weight-gain", label: "Weight Gain / Conditioning", match: { names: [] } },
        ],
      },
      {
        slug: "show",
        label: "Show & Aesthetics",
        items: [{ slug: "arabian-show", label: "Arabian Horse Show / Beauty", match: { cats: ["beauty-arabian-horse-show"] } }],
      },
    ],
  },
  {
    slug: "camels",
    label: "Camels",
    title: "Camel Feed",
    intro: "Mixes for racing, breeding, daily condition and the show ring, developed for the camels of the region.",
    base: { cats: ["camel-feed"] },
    image: "/img/tile-stables.jpg",
    groups: [
      {
        slug: "performance",
        label: "Performance",
        items: [
          { slug: "racing", label: "Racing Camels", match: { cats: ["racing"] } },
          { slug: "endurance", label: "Endurance Camels", match: { names: [] } },
        ],
      },
      {
        slug: "breeding",
        label: "Breeding",
        items: [
          { slug: "lactating", label: "Lactating Females", match: { names: [] } },
          { slug: "breeding-camels", label: "Breeding Camels", match: { cats: ["breeding-camel-feed"] } },
        ],
      },
      {
        slug: "daily",
        label: "Daily Nutrition",
        items: [
          { slug: "maintenance", label: "Maintenance Feed", match: { cats: ["daily"] } },
          { slug: "growth", label: "Growth (Young Camels)", match: { names: ["Camel G-Mix"] } },
        ],
      },
      { slug: "show", label: "Show / Beauty", items: [{ slug: "beauty", label: "Camel Beauty Feed", match: { cats: ["beauty"] } }] },
      { slug: "specialised", label: "Specialised", items: [{ slug: "senior", label: "Senior Camels", match: { cats: ["senior-camel-feed"] } }] },
    ],
  },
  {
    slug: "livestock",
    label: "Livestock",
    title: "Ruminant Feed",
    intro: "Pellets and mixes for dairy and beef cattle, calves, sheep and goats, built around yield and efficient growth.",
    base: { cats: ["ruminants-feed"] },
    image: "/img/tile-feed.jpg",
    groups: [
      {
        slug: "cattle",
        label: "Cattle",
        items: [
          { slug: "dairy", label: "Dairy Cattle", match: { names: ["Dairy Mix", "D-18 Pellets"] } },
          { slug: "beef", label: "Beef Cattle", match: { names: [] } },
          { slug: "calves", label: "Calves", match: { names: ["Calf Starter Mix"] } },
        ],
      },
      {
        slug: "sheep-goats",
        label: "Sheep & Goats",
        items: [
          { slug: "sheep-goat-growth", label: "Growth Feed", match: { cats: ["sheep-and-goat"] } },
          { slug: "sheep-goat-breeding", label: "Breeding Feed", match: { cats: ["sheep-and-goat"] } },
          { slug: "sheep-goat-maintenance", label: "Maintenance", match: { cats: ["sheep-and-goat"] } },
        ],
      },
      {
        slug: "production",
        label: "By Production Goal",
        items: [
          { slug: "milk-yield", label: "Milk Yield Optimisation", match: { names: ["Dairy Mix"] } },
          { slug: "weight-gain", label: "Weight Gain", match: { names: ["Calf Starter Mix"] } },
        ],
      },
    ],
  },
  {
    slug: "birds",
    label: "Birds",
    title: "Avian Feed",
    intro: "From houbara conservation programmes to pigeon lofts and quail farms — feeds for wild, specialty and farmed birds.",
    base: { cats: ["avian-feed"] },
    image: "/img/grain.jpg",
    groups: [
      {
        slug: "game-wild",
        label: "Game & Wild Birds",
        items: [
          { slug: "houbara", label: "Houbara", match: { cats: ["houbara"] } },
          { slug: "gamebirds", label: "Gamebirds", match: { cats: ["gamebird"] } },
        ],
      },
      {
        slug: "specialty",
        label: "Specialty Birds",
        items: [
          { slug: "flamingo", label: "Flamingo", match: { cats: ["flamingo"] } },
          { slug: "ostrich", label: "Ostrich", match: { cats: ["ostrich"] } },
        ],
      },
      {
        slug: "small",
        label: "Small Birds",
        items: [
          { slug: "pigeon", label: "Pigeon", match: { cats: ["pigeon"] } },
          { slug: "quail", label: "Quail", match: { cats: ["quail"] } },
        ],
      },
      {
        slug: "segment",
        label: "By Programme",
        items: [
          { slug: "wildlife-conservation", label: "Wildlife Conservation", match: { cats: ["houbara", "gamebird", "flamingo"] } },
          { slug: "farmed-birds", label: "Farmed Birds", match: { cats: ["ostrich", "pigeon", "quail"] } },
        ],
      },
    ],
  },
  {
    slug: "exotics",
    label: "Exotics",
    title: "Safari & Exotic Feed",
    intro: "Specialist diets for browsers and grazers in zoos, safari parks and private collections.",
    base: { cats: ["safari-feed", "giraffe", "elephant"] },
    image: "/img/facility.jpg",
    groups: [
      {
        slug: "species",
        label: "By Species",
        items: [
          { slug: "giraffe", label: "Giraffe", match: { cats: ["giraffe"] } },
          { slug: "gazelle", label: "Gazelle", match: { cats: ["gazelle"] } },
          { slug: "elephant", label: "Elephant", match: { cats: ["elephant"] } },
        ],
      },
    ],
    note: { label: "Programmes we supply", items: ["Zoo Nutrition", "Safari Parks", "Private Collections"] },
  },
  {
    slug: "poultry",
    label: "Poultry",
    title: "Poultry Feed",
    intro: "Broiler, layer and duck feeds, staged across the lifecycle for steady growth and egg production.",
    base: { cats: ["poultry-feed"] },
    image: "/img/tile-feed.jpg",
    groups: [
      {
        slug: "chicken",
        label: "Chicken",
        items: [
          { slug: "broiler", label: "Broiler (Growth)", match: { names: ["Broiler Finisher Pellets 18%", "Meat Maker – 1", "Meat Maker – 2"] } },
          { slug: "layer", label: "Layer (Egg Production)", match: { names: ["Egg Maker Layer 17%"] } },
        ],
      },
      { slug: "duck", label: "Duck", items: [{ slug: "duck", label: "Duck", match: { cats: ["duck"] } }] },
      {
        slug: "lifecycle",
        label: "By Lifecycle",
        items: [
          { slug: "starter", label: "Starter", match: { nameIncludes: ["Starter"] } },
          { slug: "grower", label: "Grower", match: { nameIncludes: ["Grower"] } },
          { slug: "finisher", label: "Finisher", match: { nameIncludes: ["Finisher"] } },
        ],
      },
    ],
  },
  {
    slug: "supplements",
    label: "Supplements",
    title: "Supplements",
    intro: "Electrolytes, oils, vitamins and recovery support for horses and camels — from the Zabeel Essentials line to specialist imports.",
    base: { cats: ["supplements"] },
    image: "/img/grain.jpg",
    groups: [
      {
        slug: "performance",
        label: "Performance Boosters",
        items: [
          { slug: "electrolytes", label: "Electrolytes", match: { cats: ["electrolytes", "electrolytes-2"] } },
          { slug: "energy-oils", label: "Energy Oils", match: { names: ["Energy Gold", "Zabeel Corn Oil", "Zabeel Olive Oil (Extra Virgin)", "Equusrole Omega 3-6-9"] } },
        ],
      },
      {
        slug: "health",
        label: "Health & Wellness",
        items: [
          { slug: "digestive", label: "Digestive Support", match: { cats: ["digestive-health"] } },
          { slug: "immunity", label: "Immunity Boosters", match: { cats: ["immune-support", "immune-support-2"] } },
        ],
      },
      {
        slug: "minerals-vitamins",
        label: "Minerals & Vitamins",
        items: [
          {
            slug: "minerals-vitamins",
            label: "Minerals & Vitamins",
            match: {
              names: [
                "Cell-Vital Premium", "Marathon Endurance", "Iodide Powder (Organic)", "Selenavite-E Powder", "Activ-8",
                "Zabeel-C", "Sodium Ascorbate (Vit. C) Injection", "Thiamine HCL (Vit. B1) Injection",
                "Vitamin B Complex 150 Injection", "Cell-Iron", "Cell-E Premium",
              ],
            },
          },
        ],
      },
      {
        slug: "recovery",
        label: "Conditioning & Recovery",
        items: [
          { slug: "muscle-joint-hoof-coat", label: "Muscle, Joint, Hoof & Coat", match: { cats: ["muscle-joint-hoof-and-coat-health", "muscle-joint-hoof-and-coat-health-2"] } },
          { slug: "bone-health", label: "Bone Health", match: { cats: ["bone-health"] } },
          { slug: "therapeutics", label: "Therapeutics", match: { cats: ["therapeutics", "therapeutics-2"] } },
        ],
      },
      {
        slug: "species",
        label: "Species-Specific",
        items: [
          { slug: "horse", label: "Horse Supplements", match: { cats: ["horse-supplements"] } },
          { slug: "camel", label: "Camel Supplements", match: { cats: ["camel-supplements"] } },
          { slug: "zabeel-essentials", label: "Zabeel Essentials", match: { cats: ["zabeel-essentials", "zabeel-essentials-2"] } },
        ],
      },
    ],
  },
  {
    slug: "fibres",
    label: "Fibres",
    title: "Forages & Fibres",
    intro: "Hays, chaffs and high-fibre mixes, selected for consistency of cut and quality.",
    base: { cats: ["fibres", "roughages-fibres"] },
    image: "/img/tile-horse.jpg",
    groups: [
      {
        slug: "hay",
        label: "Hay",
        items: [
          { slug: "alfalfa", label: "Alfalfa Hay", match: { nameIncludes: ["Alfalfa"] } },
          { slug: "timothy", label: "Timothy Hay", match: { nameIncludes: ["Timothy"] } },
          { slug: "other-hay", label: "Oaten, Rhodes & Crau", match: { names: ["Oaten Hay", "Rhodes Hay (Big Bale – Tonnage)", "Crau Hay (BL)"] } },
        ],
      },
      {
        slug: "processed",
        label: "Chaff & Mixes",
        items: [
          { slug: "chaff", label: "Chaff Products", match: { nameIncludes: ["Chopped"] } },
          { slug: "high-fibre-mixes", label: "High-Fibre Mixes", match: { names: ["CH-ALF-M", "CH-G-M"] } },
        ],
      },
    ],
  },
  {
    slug: "cereals",
    label: "Cereals",
    title: "Cereals & Grains",
    intro: "Custom feed components — premium oats, barley, maize and bran for your own mixes.",
    base: { cats: ["cereals"] },
    image: "/img/grain.jpg",
    groups: [
      {
        slug: "custom-components",
        label: "Custom Feed Components",
        items: [
          { slug: "oats", label: "Oats", match: { nameIncludes: ["Oats"] } },
          { slug: "barley", label: "Barley", match: { nameIncludes: ["Barley"] } },
          { slug: "corn", label: "Corn", match: { nameIncludes: ["Maize"] } },
          { slug: "bran", label: "Bran Mixes", match: { nameIncludes: ["Bran"] } },
        ],
      },
    ],
  },
];

/* ---------------- Shop by Goal (Smart UX add-ons) ---------------- */
export type Goal = { slug: string; label: string; group: string; blurb: string; match: Match; seoTitle?: string };

// Products the client has confirmed for each badge. Leave empty to hide the badge/collection.
export const expertPicks = {
  "vet-recommended": [] as string[],
  "trainer-approved": [] as string[],
  "best-sellers": ["The Champion Mix", "Bullet", "Zabeel 365"],
};

export const goals: Goal[] = [
  { group: "Shop by purpose", slug: "performance", label: "Performance", blurb: "Racing, endurance and competition nutrition.", match: { cats: ["flat-racing", "endurance", "show-jumping-dressage-polo", "racing", "electrolytes", "electrolytes-2"] } },
  { group: "Shop by purpose", slug: "breeding", label: "Breeding", blurb: "For broodmares, stallions and breeding herds.", match: { cats: ["breeding", "breeding-camel-feed"] } },
  { group: "Shop by purpose", slug: "maintenance", label: "Maintenance", blurb: "Balanced feeding for the daily routine.", match: { cats: ["daily", "sheep-and-goat"], names: ["Zabeel GP", "Zabeel GP Light", "Zabeel 365"] } },
  { group: "Shop by purpose", slug: "recovery", label: "Recovery", blurb: "Muscle, joint, bone and therapeutic support.", match: { cats: ["therapeutics", "therapeutics-2", "muscle-joint-hoof-and-coat-health", "bone-health"] } },
  { group: "Shop by purpose", slug: "beauty-show", label: "Beauty / show", blurb: "Condition and presence for the show ring.", match: { cats: ["beauty", "beauty-arabian-horse-show"], names: ["Kleen Sheen"] } },
  { group: "Shop by lifecycle", slug: "young", label: "Young / starter", blurb: "Foals, calves, young camels and starter feeds.", match: { names: ["Wean Pellets", "Calf Starter Mix", "Camel G-Mix", "Cell-Grow"], nameIncludes: ["Starter"] } },
  { group: "Shop by lifecycle", slug: "adult", label: "Adult", blurb: "Complete feeds for working and mature animals.", match: { cats: ["daily", "flat-racing", "endurance", "racing", "sheep-and-goat", "cattle"] } },
  { group: "Shop by lifecycle", slug: "senior", label: "Senior", blurb: "Gentler, digestible nutrition for older animals.", match: { cats: ["senior", "senior-camel-feed"] } },
  { group: "Expert picks", slug: "best-sellers", label: "Featured feeds", blurb: "The feeds we are known for.", match: { names: expertPicks["best-sellers"] } },
  { group: "Expert picks", slug: "vet-recommended", label: "Vet recommended", blurb: "Selected by our veterinary team.", match: { names: expertPicks["vet-recommended"] } },
  { group: "Expert picks", slug: "trainer-approved", label: "Trainer approved", blurb: "Chosen by trainers in the region.", match: { names: expertPicks["trainer-approved"] } },
  { group: "Region-specific", slug: "desert-climate", label: "Desert climate nutrition", blurb: "Hydration and electrolyte support for heat and long work.", match: { cats: ["electrolytes", "electrolytes-2"] } },
];

/* ---------------- catalog builder ---------------- */
export function matches(p: Product, m: Match) {
  if (m.cats?.some((c) => p.cats.includes(c))) return true;
  if (m.names?.some((n) => n === p.name)) return true;
  if (m.nameIncludes?.some((n) => p.name.toLowerCase().includes(n.toLowerCase()))) return true;
  return false;
}

export type CatOverlay = {
  slug: string;
  label?: string;
  title?: string;
  menuLine?: string;
  intro?: string;
  seoTitle?: string;
  seoDesc?: string;
  image?: string;
  hidden?: boolean;
  order?: number;
  subcategories?: { slug: string; label?: string; intro?: string; seoTitle?: string; hidden?: boolean; group?: string }[];
};

const FEATURED = [
  { name: "The Champion Mix", image: "/img/pack-champion-mix.webp" },
  { name: "Bullet", image: "/img/pack-bullet.webp" },
  { name: "Zabeel 365", image: "/img/pack-zabeel-365.webp" },
];

/** Builds the storefront catalogue from a product list plus admin edits to categories and goals. */
export function buildCatalog(list: Product[], overlay: CatOverlay[] = [], goalList?: Goal[]) {
  const products = list;
  let cats: Category[] = structuredClone(categories);
  for (const o of overlay) {
    let c = cats.find((x) => x.slug === o.slug);
    if (!c) {
      c = { slug: o.slug, label: o.label ?? o.slug, title: o.title ?? o.label ?? o.slug, intro: o.intro ?? "", base: { names: [] }, image: o.image ?? "/img/tile-feed.jpg", groups: [] };
      cats.push(c);
    }
    if (o.label) c.label = o.label;
    if (o.title) c.title = o.title;
    if (o.menuLine) c.menuLine = o.menuLine;
    if (o.intro) c.intro = o.intro;
    if (o.seoTitle) c.seoTitle = o.seoTitle;
    if (o.seoDesc) c.seoDesc = o.seoDesc;
    if (o.image) c.image = o.image;
    c.hidden = !!o.hidden;
    if (typeof o.order === "number") c.order = o.order;
    for (const sub of o.subcategories ?? []) {
      let leaf: Leaf | undefined;
      for (const g of c.groups) for (const l of g.items) if (l.slug === sub.slug) leaf = l;
      if (!leaf) {
        let g = c.groups.find((x) => x.label === sub.group) ?? c.groups[c.groups.length - 1];
        if (!g) {
          g = { slug: "more", label: sub.group ?? "More", items: [] };
          c.groups.push(g);
        }
        leaf = { slug: sub.slug, label: sub.label ?? sub.slug, match: { names: [] } };
        g.items.push(leaf);
      }
      if (sub.label) leaf.label = sub.label;
      if (sub.intro) leaf.intro = sub.intro;
      if (sub.seoTitle) leaf.seoTitle = sub.seoTitle;
      leaf.hidden = !!sub.hidden;
    }
  }
  for (const p of products)
    for (const pl of p.place ?? []) {
      const c = cats.find((x) => x.slug === pl.c);
      if (!c) continue;
      c.base.names = [...(c.base.names ?? []), p.name];
      if (pl.s)
        for (const g of c.groups)
          for (const l of g.items) if (l.slug === pl.s) l.match.names = [...(l.match.names ?? []), p.name];
    }
  cats = cats
    .filter((c) => !c.hidden)
    .map((c) => ({ ...c, groups: c.groups.map((g) => ({ ...g, items: g.items.filter((l) => !l.hidden) })).filter((g) => g.items.length) }));
  if (cats.some((c) => typeof c.order === "number")) cats.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  const productsFor = (m: Match) => products.filter((p) => matches(p, m));
  const getCategory = (slug: string) => cats.find((c) => c.slug === slug);
  const getLeaf = (cat: Category, slug: string) => {
    for (const g of cat.groups) for (const l of g.items) if (l.slug === slug) return { group: g, leaf: l };
    return null;
  };
  const getProduct = (slug: string) => products.find((p) => p.slug === slug);
  const activeGoals = goalList?.length ? goalList : goals;
  const liveGoals = activeGoals.filter((g) => productsFor(g.match).length > 0);
  const goalGroups = Array.from(new Set(activeGoals.map((g) => g.group)));
  const categoryOf = (p: Product) => cats.find((c) => matches(p, c.base));
  const related = (p: Product, n = 4) => {
    const c = categoryOf(p);
    const pool = c ? productsFor(c.base) : products;
    return pool.filter((x) => x.id !== p.id).slice(0, n);
  };
  const flagged = products.filter((p) => p.featured);
  const featured = (
    flagged.length
      ? flagged.slice(0, 3).map((p) => ({ name: p.name, image: p.images[0], product: p }))
      : FEATURED.map((f) => ({ ...f, product: products.find((p) => p.name === f.name) }))
  ).filter((f): f is { name: string; image: string; product: Product } => !!f.product);
  const search = (q: string) => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return products.filter((p) => (p.name + " " + p.short + " " + p.cats.join(" ")).toLowerCase().includes(s));
  };
  return { products, categories: cats, goals: activeGoals, productsFor, getCategory, getLeaf, getProduct, liveGoals, goalGroups, categoryOf, related, featured, search };
}
export type Catalog = ReturnType<typeof buildCatalog>;

export const contact = {
  email: "info@zabeelfeed.ae",
  phone: "+971 4 282 7491",
  phoneHref: "tel:+97142827491",
  // TODO confirm with client: WhatsApp number and Instagram handle
  whatsapp: "https://wa.me/971551866570",
  instagram: "https://www.instagram.com/zabeelfeed/",
  address: ["Exit 37, Dubai–Al Ain Road", "Next to Sanad Academy, Margham", "Dubai, United Arab Emirates"],
  hours: ["Mon–Thurs 7:30 AM–3:30 PM", "Fri–Sat 7:30 AM–11:30 AM"],
};


/* ------------------------------------------------------------------ */
/* Approved copy (copywriting brief, Dec 2026) laid over the taxonomy. */
/* ------------------------------------------------------------------ */
const CTA_TAIL = /\s*Speak with our nutrition team\.?\s*$/;
export const stripCta = (t: string) => t.replace(CTA_TAIL, "").trim();
const sentence = (t: string) => t.charAt(0) + t.slice(1).toLowerCase().replace(/\bgcc\b/g, "GCC");

type CopyJson = {
  categories: Record<string, { intro: string; seoTitle: string; seoDesc: string }>;
  subcategories: Record<string, { intro: string; seoTitle: string }>;
  goals: Record<string, { blurb?: string; seoTitle?: string }>;
  products: Record<string, ProductCopy>;
};
const C = copy as unknown as CopyJson;
const MENU_LINES: Record<string, string> = {
  horses: "Flat racing, endurance, breeding and daily care.",
  camels: "Racing, breeding, beauty shows and daily care.",
  livestock: "Feed for cattle, calves, sheep and goats.",
  birds: "Feed for farmed birds and conservation programmes.",
  exotics: "Feed for zoo and safari animals.",
  poultry: "Feed for broilers, layers and ducks.",
  supplements: "Electrolytes, salts, oils and vitamins.",
  fibres: "Hay, chaff, pellets and fibre mixes.",
  cereals: "Barley, maize, oats and wheat bran.",
};
{
  const subs = Object.entries(C.subcategories);
  let i = 0;
  for (const cat of categories) {
    const cc = C.categories[cat.label];
    if (cc) {
      cat.intro = stripCta(cc.intro);
      cat.seoTitle = cc.seoTitle;
      cat.seoDesc = cc.seoDesc;
    }
    cat.menuLine = MENU_LINES[cat.slug];
    for (const g of cat.groups) {
      g.label = sentence(g.label);
      for (const l of g.items) {
        const entry = subs[i++];
        if (!entry) continue;
        const [key, v] = entry;
        const label = key.split("|")[1].replace(/^Sheep & goats — /, "");
        l.label = label.charAt(0).toUpperCase() + label.slice(1);
        l.intro = stripCta(v.intro);
        l.seoTitle = v.seoTitle;
      }
    }
  }
  const gEntries = Object.entries(C.goals).filter(([k]) => !k.startsWith("SEO:") && k !== "Goals landing page intro");
  goals.forEach((g, k) => {
    const v = gEntries[k]?.[1];
    if (v?.blurb) g.blurb = v.blurb;
  });
  const seo = Object.entries(C.goals).filter(([k]) => k.startsWith("SEO:"));
  for (const [k, v] of seo) {
    const m = k.match(/SG(\d+)/);
    if (m && goals[Number(m[1]) - 1]) goals[Number(m[1]) - 1].seoTitle = v.seoTitle;
  }
}
export const goalsIntro = stripCta(C.goals["Goals landing page intro"]?.blurb ?? "");
export const goalsSeoTitle = C.goals["SEO:Shop by Goal"]?.seoTitle ?? "Animal feed by goal | Zabeel Feed";

const ASK_TAIL = /\s*Ask our team to review the feeding directions[^.]*\.\s*$/;
export function productCopy(p: Product): ProductCopy | undefined {
  if (p.copy) return p.copy;
  const c = C.products[p.name];
  if (!c) return undefined;
  return { ...c, description: c.description.replace(ASK_TAIL, "").trim() };
}

export const VET_PRODUCTS = [
  "Banamine Solution (50mg/mL)",
  "Dexium 2% Bimeda",
  "DMSO Gel 90%",
  "Fura-Zone Dressing (Nitrofurazone Wound Dressing)",
  "Sodium Ascorbate (Vit. C) Injection",
  "Thiamine HCL (Vit. B1) Injection",
  "Vitamin B Complex 150 Injection",
  "Zimecterin Gold Oral Paste",
];

export const isVet = (p: Product) => p.vet ?? VET_PRODUCTS.includes(p.name);

/** Built-in catalogue (used when no admin database is connected). */
export const staticCatalog = buildCatalog(staticProducts);
export const { products, categories: shopCategories, productsFor, getCategory, getLeaf, getProduct, liveGoals, goalGroups, categoryOf, related, featured, search } = staticCatalog;
