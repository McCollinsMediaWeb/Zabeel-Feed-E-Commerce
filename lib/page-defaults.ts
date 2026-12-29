/* Single source of truth for default page content and promo copy.
   Used both as storefront fallback (before Admin import) and by cms/seed.ts. */

export type DefaultPage = {
  slug: string;
  title: string;
  accent?: string;
  heading?: string;
  numeral?: string;
  tone?: "white" | "mist" | "teal" | "navy";
  intro?: string;
  heroImageFallback?: string;
  heroImageAlt?: string;
  seoTitle?: string;
  seoDesc?: string;
  body?: string;
  timeline?: { year: string; text: string }[];
  cards?: { title: string; text: string }[];
  steps?: { title: string; text: string }[];
  listSection?: { title?: string; body?: string; items?: { text: string }[] };
  secondarySection?: { title?: string; body?: string; items?: { text: string }[] };
  gallery?: { fallbackUrl: string; caption: string; layout: "wide" | "tall" | "half" | "normal" }[];
  locations?: { name: string; lines: { text: string }[]; phone?: string }[];
  sections?: { heading: string; paragraphs: { text: string }[] }[];
  cta?: { label?: string; url?: string; note?: string };
};

export const DEFAULT_PROMOS = {
  b2bCard: {
    kicker: "For business",
    accent: "Buying for your",
    heading: "BUSINESS?",
    body: "Stables, farms, zoos, retailers and distributors: send us your product list and quantities, and our sales team will come back to you with a quotation.",
    buttonLabel: "Request a quote",
    compactText: "Buying for a stable, farm or shop? Request a quote.",
  },
  consultPanel: {
    kicker: "Custom feed formulations",
    accent: "Formulated",
    heading: "ON REQUEST.",
    body: "Tell us which animals you feed and what they need. Speak with our nutrition team about a formulation tailored to their daily ration.",
    buttonLabel: "Speak with our team",
  },
};

export const DEFAULT_FORMS = {
  quoteTypes: ["Stable or stud", "Camel owner or racing team", "Livestock or poultry farm", "Zoo, safari park or conservation", "Retailer or distributor", "Other business"],
  quoteLocations: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah", "Al Ain", "Saudi Arabia", "Oman", "Qatar", "Kuwait", "Bahrain", "Other"],
  quoteFrequencies: ["One-off order", "Weekly", "Monthly", "Not sure yet"],
  emirates: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah", "Al Ain", "Outside UAE (GCC)"],
  paymentCopy: {
    cardLabel: "Card payment",
    cardDesc: "Pay securely by card on the next page.",
    cardLinkDesc: "Payment link sent after order confirmation.",
    codLabel: "Cash or card on delivery",
    codDesc: "Pay when your order arrives.",
    transferLabel: "Bank transfer",
    transferDesc: "Transfer details are shown after you order.",
    checkoutNote: "Our team will confirm product availability, your delivery date and any delivery charge before payment. Contact us if you need help with your order.",
  },
};

export const DEFAULT_PAGES: Record<string, DefaultPage> = {
  shop: {
    slug: "shop",
    title: "Shop",
    accent: "Find yours.",
    heading: "Explore the range",
    tone: "white",
    intro: "Browse our animal feed store by animal, product type or feeding goal.",
    seoTitle: "Animal feed store UAE | Zabeel Feed",
    seoDesc: "Browse our animal feed store by animal or feeding goal. Explore feed, supplements, forages and fibres, and cereals and grains.",
  },
  goal: {
    slug: "goal",
    title: "Shop by goal",
    accent: "Shop by",
    heading: "Goal",
    tone: "mist",
    intro: "Browse animal feed by feeding goal, from racing and endurance to breeding, growth, digestion and daily care.",
    seoTitle: "Shop animal feed by goal | Zabeel Feed",
    seoDesc: "Browse animal feed by feeding goal, from racing and endurance to breeding, growth, digestion and daily care.",
  },
  faqs: {
    slug: "faqs",
    title: "FAQs",
    accent: "Questions,",
    heading: "Answered.",
    tone: "white",
    seoTitle: "Animal feed FAQs | Zabeel Feed UAE",
    seoDesc: "Read our animal feed FAQs for help with ordering, feed choices, storage, bulk orders and showroom visits. Contact our team for further guidance.",
  },
  about: {
    slug: "about",
    title: "About",
    accent: "Since",
    heading: "1985.",
    tone: "teal",
    intro:
      "At Zabeel Feed mill, our aim is to help animal owners, breeders and professionals choose nutrition for the animals in their care, bringing natural ingredients together with scientific research.",
    heroImageFallback: "/img/facility.jpg",
    heroImageAlt: "Zabeel Feed facility, Margham, Dubai",
    seoTitle: "Zabeel Feed mill Dubai | Our history since 1985",
    seoDesc:
      "Discover Zabeel Feed mill, an animal feed manufacturer in Dubai. Explore our history since 1985, Dubai Racing Club ownership and approach to nutrition.",
    timeline: [
      {
        year: "1985",
        text: "Founded in 1985 as Zabeel Feedmill, the company produced feed for the Royal family’s animals. It was owned by HH Sheikh Mohammed Bin Rashid Al Maktoum and managed by veterinarian and nutritionist Dr. A M Billah.",
      },
      {
        year: "1992",
        text: "The launch of Dubai Racing Club and the Emirates Equestrian Federation prompted the development of customised feeds for flat racing, endurance and breeding horses.",
      },
      {
        year: "2006",
        text: "As a wholly owned subsidiary of Dubai Racing Club, Zabeel Feed produced more than 60 blended mixes for horses, camels, livestock and other animals.",
      },
      {
        year: "2018",
        text: "Operations began at the new facility, bringing five independent production lines and German manufacturing technology to Zabeel Feed’s production.",
      },
      {
        year: "2023",
        text: "Equine experts developed a new range of feeds and supplements formulated in-house. Supply expanded beyond the UAE to Saudi Arabia and other GCC countries.",
      },
    ],
    cards: [
      { title: "Nutritional excellence", text: "Scientific research guides how we develop animal nutrition." },
      { title: "Sustainability", text: "We seek ways to reduce environmental impact, including through biodegradable materials." },
      { title: "Innovation", text: "We invest in research to develop our products and manufacturing processes." },
      { title: "Natural ingredients", text: "Natural ingredients are central to our approach to animal nutrition." },
    ],
    cta: { note: "What we believe." },
  },
  "our-brand": {
    slug: "our-brand",
    title: "Our Brand",
    accent: "Why choose",
    heading: "The ZF brand.",
    tone: "mist",
    numeral: "ZF",
    intro:
      "As a premium animal feed brand in the UAE, Zabeel Feed develops and produces feed in Dubai for racing, breeding and daily care.",
    seoTitle: "Premium animal feed brand UAE | Zabeel Feed",
    seoDesc:
      "Discover a premium animal feed brand in the UAE. Learn about Zabeel Feed’s manufacturing, ingredient selection, formulation research and technical support.",
    cards: [
      { title: "Feed freshness", text: "Feed produced at our manufacturing facility in Dubai." },
      { title: "Ingredient quality", text: "Raw materials selected for their nutritional quality." },
      { title: "Consistent supply", text: "Our factory operates throughout the year." },
      { title: "Evolving formulations", text: "Our in-house research team continues to develop feed formulations." },
      { title: "Technical support", text: "Speak with our team about your feeding requirements." },
      { title: "Competitive pricing", text: "Discuss product pricing with our team for your feeding programme." },
    ],
  },
  services: {
    slug: "services",
    title: "Services",
    accent: "Beyond",
    heading: "The bag.",
    tone: "white",
    numeral: "02",
    intro:
      "For animal nutrition consultation in the UAE, speak with our team about your feeding programme, customised formulations and feed quality testing.",
    seoTitle: "Animal nutrition consultation UAE | Zabeel Feed",
    seoDesc:
      "Arrange animal nutrition consultation in the UAE with Zabeel Feed. Discuss customised formulations, feed analysis and feed quality testing with our team.",
    listSection: {
      title: "Nutritional\nConsultation",
      body: "Our nutritionists, veterinarians and food technologists work with animal owners and professionals to develop customised feeds, feeding programmes and supplements. Discuss your animals’ workload, stage of life and current feeding routine with us. We handle formulation discussions in confidence, whether you care for horses and camels or manage a livestock farm.",
      items: [],
    },
    secondarySection: {
      title: "Quality\nAnalysis",
      body: "Our research centre works with a network of laboratories worldwide to provide feed analysis and quality testing. These services examine feed composition and possible contaminants. Each test includes a personalised report from our experts to help you understand the findings.",
      items: [
        { text: "Nutrient analysis of hay, grass, grains and feeds, including vitamins, minerals, protein and fat." },
        { text: "Chemical testing for pesticides, banned substances, contaminants, unwanted additives and adulteration." },
        { text: "Forensic analysis of nutrient degradation, amino acid profiles and pro-inflammatory particles." },
        { text: "Nutrigenomics and allergen testing to investigate food intolerances and allergic reactions." },
        { text: "Genetic analysis to identify genetically modified organisms in feed." },
      ],
    },
    cta: {
      note: "Tell our team about your animals, feeding programme or testing requirements.",
      label: "Discuss your needs",
      url: "/contact?topic=Services",
    },
  },
  media: {
    slug: "media",
    title: "Media",
    accent: "In",
    heading: "Perspective.",
    tone: "white",
    numeral: "05",
    intro: "See where Zabeel Feed is made in Margham, from the ingredients we use to the work inside our mill.",
    seoTitle: "Zabeel Feed facility Margham | Gallery",
    seoDesc: "Explore the Zabeel Feed facility in Margham, Dubai, and see the ingredients and work behind the range.",
    gallery: [
      { fallbackUrl: "/img/facility.jpg", caption: "The facility in Margham", layout: "wide" },
      { fallbackUrl: "/img/tile-stables.jpg", caption: "Time at the stables", layout: "tall" },
      { fallbackUrl: "/img/gallery-horse.jpg", caption: "Care behind the feed", layout: "normal" },
      { fallbackUrl: "/img/grain.jpg", caption: "A closer ingredient view", layout: "wide" },
      { fallbackUrl: "/img/tile-feed.jpg", caption: "The daily feeding routine", layout: "half" },
      { fallbackUrl: "/img/hero-poster.jpg", caption: "Our surroundings in view", layout: "half" },
    ],
  },
  business: {
    slug: "business",
    title: "Business",
    accent: "Buying for your",
    heading: "Business.",
    tone: "mist",
    intro:
      "Bulk and trade orders for stables, farms, zoos, retailers and distributors. Send us your requirements and our sales team will reach out with a quotation.",
    seoTitle: "Bulk and trade animal feed quotes UAE | Zabeel Feed",
    seoDesc:
      "Request a quotation for bulk and trade animal feed orders from Zabeel Feed. Stables, farms, zoos, retailers and distributors across the UAE and GCC.",
    cards: [
      { title: "Stables and studs", text: "Racing, endurance, breeding and leisure yards." },
      { title: "Farms", text: "Camel, livestock and poultry operations." },
      { title: "Zoos and conservation", text: "Safari parks, collections and bird programmes." },
      { title: "Retailers and distributors", text: "Feed stores and regional trade partners." },
    ],
    steps: [
      { title: "Send your list", text: "Tell us the products, pack sizes and quantities you need, and where they should go." },
      { title: "Receive a quotation", text: "Our sales team reviews your request and contacts you with pricing and availability." },
      { title: "Confirm and schedule", text: "Agree delivery arrangements, timing and payment with our team." },
    ],
  },
  contact: {
    slug: "contact",
    title: "Contact",
    accent: "Get in",
    heading: "TOUCH.",
    tone: "white",
    intro:
      "For animal feed near you, contact our Dubai or Abu Dhabi showroom. Our team can help with product choices, availability and trade enquiries.",
    seoTitle: "Contact Zabeel Feed | Showrooms & distributors",
    seoDesc:
      "Find Zabeel Feed showrooms in Dubai and Abu Dhabi and authorised distributors in Oman, Saudi Arabia, Qatar and Kuwait.",
    locations: [
      {
        name: "Dubai showroom",
        lines: [{ text: "Exit 37, Dubai–Al Ain Road, Margham" }, { text: "PO Box 11808, Dubai, UAE" }],
        phone: "+971 4 282 7491",
      },
      {
        name: "Abu Dhabi showroom",
        lines: [{ text: "Shop No. 6, Plot 332, Building 26" }, { text: "Baniyas South, Al Wathba, Abu Dhabi" }],
        phone: "+971 55 186 6570",
      },
      { name: "Oman distributor", lines: [{ text: "Shamail Alburaimi" }, { text: "Barkaa, Oman" }], phone: "+968 9444 4368" },
      { name: "Saudi distributor", lines: [{ text: "Legendary Horse" }, { text: "Riyadh, Saudi Arabia" }], phone: "+966 53 020 0958" },
      { name: "Qatar distributor", lines: [{ text: "Al Qema Vet" }, { text: "Doha, Qatar" }], phone: "+974 7019 7417" },
      {
        name: "Kuwait distributor",
        lines: [{ text: "Royal Feed Equine Tools & Equipment" }, { text: "Wafra · Sabhan" }],
        phone: "+965 9333 6168",
      },
    ],
  },
  "delivery-shipping": {
    slug: "delivery-shipping",
    title: "Delivery & shipping",
    accent: "Delivery and",
    heading: "Shipping.",
    tone: "white",
    intro:
      "For animal feed delivery in Dubai, contact our team with your location and the products you need. Orders are handled through our facility in Margham, with enquiries also supported by our showrooms and regional distributors.",
    seoTitle: "Animal feed delivery Dubai | Zabeel Feed",
    seoDesc:
      "Enquire about animal feed delivery in Dubai. Contact Zabeel Feed to check availability, delivery arrangements and charges for your location.",
    sections: [
      {
        heading: "Before you order",
        paragraphs: [
          {
            text: "Check the product name, pack size and quantity in your cart. At checkout, provide your name, email address, mobile number and delivery address. Add any details that will help identify the destination, such as a stable name, farm entrance or building number.",
          },
        ],
      },
      {
        heading: "Confirming your delivery",
        paragraphs: [
          {
            text: "Our Dubai team will review your request and contact you about product availability, the delivery location and any delivery charge. Your delivery date and payment arrangements will be discussed as part of that confirmation.",
          },
          {
            text: "If you need a particular date, tell us when you place your request. Ask our team to confirm the available delivery days for your area before making plans around an order.",
          },
        ],
      },
      {
        heading: "Delivery access",
        paragraphs: [
          {
            text: "Use the delivery notes field to explain access to your stable, farm or premises. Include gate instructions and the name of a person our team can contact about the destination. Let us know if the address or access details change.",
          },
        ],
      },
      {
        heading: "Bulk and GCC enquiries",
        paragraphs: [
          {
            text: "For bulk quantities or delivery outside the UAE, send our team your product list, quantities and destination. Regional availability and delivery arrangements can be discussed with the relevant showroom or distributor.",
          },
        ],
      },
      {
        heading: "Questions about an order",
        paragraphs: [
          {
            text: "Keep your order reference available when contacting us. If you need to change delivery details, call our team so the request can be checked against the order.",
          },
          { text: "For delivery enquiries, email info@zabeelfeed.ae or call +971 4 282 7491." },
        ],
      },
    ],
  },
  "refund-returns": {
    slug: "refund-returns",
    title: "Refunds & returns",
    accent: "Refunds and",
    heading: "Returns.",
    tone: "white",
    intro:
      "Please check the product name, pack size and quantity when your order arrives. If something appears different from your order, contact our team with your order reference so we can review the details with you.",
    seoTitle: "Refunds and returns | Zabeel Feed",
    seoDesc:
      "Read Zabeel Feed’s refunds and returns information. Contact our team with your order reference for help with a wrong product or delivered order.",
    sections: [
      {
        heading: "Wrong products delivered",
        paragraphs: [
          {
            text: "Our returns policy covers wrong products delivered. Tell us which product you ordered and which product arrived. Include the pack size and quantity for each item, along with the name and contact number used for the order.",
          },
        ],
      },
      {
        heading: "Before arranging a return",
        paragraphs: [
          {
            text: "Contact our team to discuss the item and the return arrangements. Ask what information is needed and how the product should be made available for review. Keep the packaging, product label and order details available while the request is being checked.",
          },
        ],
      },
      {
        heading: "Information to include",
        paragraphs: [
          {
            text: "Your message should identify the order and explain what happened. If you have photographs showing the product name, packaging or label, include these with your enquiry to help the team understand the issue.",
          },
        ],
      },
      {
        heading: "Condition of the goods",
        paragraphs: [
          {
            text: "Describe the condition of the packaging and whether the product has been opened or used. Ask our team to confirm how the condition of the goods affects your request before arranging transport or visiting a showroom.",
          },
        ],
      },
      {
        heading: "Refund or replacement enquiries",
        paragraphs: [
          {
            text: "If you would like to discuss a refund or replacement, state this in your message. Our team will review the request and explain the applicable arrangements, including any information needed from you.",
          },
        ],
      },
      {
        heading: "Following up",
        paragraphs: [
          {
            text: "Quote your order reference in any follow-up message so the team can identify the same request. Contact us if you need clarification about the next step.",
          },
          { text: "For help with a delivered order, email info@zabeelfeed.ae or call +971 4 282 7491." },
        ],
      },
    ],
  },
  privacy: {
    slug: "privacy",
    title: "Privacy policy",
    accent: "Privacy",
    heading: "Policy.",
    tone: "white",
    seoTitle: "Privacy policy | Zabeel Feed",
    seoDesc:
      "Read how Zabeel Feed handles information provided with website enquiries and order requests, and find contact details for privacy questions.",
    sections: [
      {
        heading: "Information you provide",
        paragraphs: [
          {
            text: "Our enquiry and checkout forms ask for your name, email address, phone number and message. Checkout also asks for your delivery location and order details. You may provide a stable, farm or company name and delivery instructions.",
          },
        ],
      },
      {
        heading: "How your information is used",
        paragraphs: [
          {
            text: "Contact and order information helps our team respond to your enquiry, discuss the products you need and arrange the next steps for an order request.",
          },
          {
            text: "Please provide information relevant to your enquiry or delivery. If you need to correct a contact number, address or other order detail, contact our team and identify the request concerned.",
          },
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          {
            text: "For questions about information provided with an enquiry or order, contact info@zabeelfeed.ae or call +971 4 282 7491.",
          },
        ],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms & conditions",
    accent: "Terms and",
    heading: "Conditions.",
    tone: "white",
    seoTitle: "Terms and conditions | Zabeel Feed",
    seoDesc:
      "Read the terms for using the Zabeel Feed website and placing an order request. Contact our team for help with products, orders and payment.",
    sections: [
      {
        heading: "About these terms",
        paragraphs: [
          {
            text: "These terms cover enquiries and order requests made through the Zabeel Feed website. Read the product information and the applicable delivery and returns policies before placing a request.",
          },
        ],
      },
      {
        heading: "Product information",
        paragraphs: [
          {
            text: "Check the product name, pack size and available details before ordering. Follow the directions on the product label. Ask our team if you need clarification about a product or feeding information. Veterinary products must be used under veterinary advice.",
          },
        ],
      },
      {
        heading: "Orders and availability",
        paragraphs: [
          {
            text: "Provide accurate contact details, quantities and delivery information when submitting an order request. Our team will contact you to review availability and the arrangements for your request.",
          },
        ],
      },
      {
        heading: "Prices and payment",
        paragraphs: [
          {
            text: "Check the product price shown or ask our team for a quotation where Price on request is displayed. Confirm the total payable, including any applicable delivery charge, and the payment method with our team.",
          },
        ],
      },
      {
        heading: "Delivery and returns",
        paragraphs: [
          {
            text: "Read Delivery and shipping for information about requesting delivery. Refer to Refunds and returns if you receive an incorrect product or need to discuss a delivered order.",
          },
        ],
      },
      {
        heading: "Changes and cancellations",
        paragraphs: [{ text: "Contact our team with your order reference if you need to change or cancel a request." }],
      },
      {
        heading: "Website content",
        paragraphs: [
          {
            text: "Zabeel Feedmill and the relevant contributors own the website content. Obtain written permission before reproducing material from this website.",
          },
        ],
      },
      {
        heading: "Questions",
        paragraphs: [{ text: "Contact info@zabeelfeed.ae or +971 4 282 7491 for questions about an order or these terms." }],
      },
    ],
  },
};
