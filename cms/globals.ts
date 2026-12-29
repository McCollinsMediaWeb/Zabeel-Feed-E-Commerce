import type { Block, Field, GlobalConfig } from "payload";
import { admins, anyone, content, has } from "./access";
import { revalidate } from "./revalidate";
import { requiredEn } from "./i18n";

const translationBannerField: Field = {
  name: "translationStatus",
  type: "ui",
  admin: { components: { Field: "/cms/admin/TranslationBanner#TranslationBanner" } },
};

const site = { afterChange: [() => revalidate("site")] };
const hiddenField: Field = {
  name: "hidden",
  type: "checkbox",
  label: "Hide this section",
  admin: { description: "Ticked sections are not shown on the website." },
};
const link = (name = "link", label = "Link"): Field => ({
  name,
  type: "group",
  label,
  fields: [
    {
      type: "row",
      fields: [
        { name: "label", type: "text", localized: true, admin: { width: "50%" } },
        { name: "url", label: "Link", type: "text", admin: { width: "50%", placeholder: "/shop" } },
      ],
    },
  ],
});
const animation: Field = {
  name: "animation",
  type: "select",
  defaultValue: "fade-up",
  options: [
    { label: "Fade up", value: "fade-up" },
    { label: "Fade in", value: "fade" },
    { label: "None", value: "none" },
  ],
};
const tone: Field = {
  name: "tone",
  type: "select",
  label: "Background",
  defaultValue: "white",
  options: [
    { label: "White", value: "white" },
    { label: "Mist (light grey-blue)", value: "mist" },
    { label: "Teal", value: "teal" },
    { label: "Navy", value: "navy" },
  ],
};

/* ----------------------------- homepage blocks ----------------------------- */
const blocks: Block[] = [
  {
    slug: "about",
    labels: { singular: "About us", plural: "About us" },
    fields: [
      hiddenField,
      { type: "row", fields: [{ ...tone, defaultValue: "teal" }, animation] },
      { name: "label", type: "text", localized: true, defaultValue: "About Zabeel Feed" },
      { name: "heading", type: "text", localized: true, defaultValue: "STRONG FOUNDATIONS." },
      { name: "accent", type: "text", localized: true, label: "Heading (italic line)", defaultValue: "Brighter tomorrows" },
      { name: "body", type: "textarea", localized: true },
      { name: "note", type: "textarea", localized: true, label: "Second paragraph" },
      link("button", "Button"),
      { name: "image", type: "upload", relationTo: "media" },
    ],
  },
  {
    slug: "highlights",
    labels: { singular: "Product highlights", plural: "Product highlights" },
    fields: [
      hiddenField,
      { type: "row", fields: [{ ...tone, defaultValue: "navy" }, animation] },
      { name: "label", type: "text", localized: true, defaultValue: "Product highlights" },
      { name: "accent", type: "text", localized: true, defaultValue: "Featured" },
      { name: "heading", type: "text", localized: true, defaultValue: "FEEDS." },
      link("button", "Button"),
      {
        name: "items",
        type: "array",
        label: "Products to show",
        admin: { description: "Leave empty to show products ticked as featured." },
        fields: [
          { name: "product", type: "relationship", relationTo: "products", required: true },
          { name: "image", type: "upload", relationTo: "media", label: "Card image (optional pack shot)" },
        ],
      },
    ],
  },
  {
    slug: "clients",
    labels: { singular: "Our clients", plural: "Our clients" },
    fields: [
      hiddenField,
      { type: "row", fields: [tone, animation] },
      { name: "label", type: "text", localized: true, defaultValue: "Our clients" },
      { name: "accent", type: "text", localized: true, defaultValue: "Trusted across" },
      { name: "heading", type: "text", localized: true, defaultValue: "THE GULF." },
      { name: "body", type: "textarea", localized: true },
      {
        name: "items",
        type: "array",
        label: "Clients",
        fields: [
          { name: "name", type: "text", localized: true, validate: requiredEn("Client name is required in English") },
          { name: "logo", type: "upload", relationTo: "media" },
          { name: "url", type: "text" },
        ],
      },
      { name: "showQuoteLink", type: "checkbox", defaultValue: true, label: "Show 'Request a quote' link" },
    ],
  },
  {
    slug: "facility",
    labels: { singular: "Brand slider", plural: "Brand slider" },
    fields: [
      hiddenField,
      { name: "label", type: "text", localized: true, defaultValue: "The facility" },
      { name: "accent", type: "text", localized: true, defaultValue: "Built For" },
      { name: "heading", type: "text", localized: true, defaultValue: "WHAT’S NEXT." },
      { name: "autoplaySeconds", type: "number", defaultValue: 7, min: 0, admin: { description: "0 turns autoplay off." } },
      {
        name: "slides",
        type: "array",
        fields: [
          { name: "image", type: "upload", relationTo: "media" },
          { name: "kicker", type: "text", localized: true },
          { name: "title", type: "text", localized: true },
          { name: "text", type: "textarea", localized: true },
        ],
      },
    ],
  },
  {
    slug: "video",
    labels: { singular: "Video", plural: "Videos" },
    fields: [
      hiddenField,
      { type: "row", fields: [tone, animation] },
      { name: "label", type: "text", localized: true },
      { name: "heading", type: "text", localized: true },
      { name: "file", type: "upload", relationTo: "media", label: "Video file (MP4)" },
      { name: "youtube", type: "text", label: "Or a YouTube link" },
      { name: "poster", type: "upload", relationTo: "media", label: "Cover image" },
      { name: "autoplay", type: "checkbox", label: "Autoplay muted on loop", defaultValue: false },
      { name: "caption", type: "text", localized: true },
    ],
  },
  {
    slug: "textImage",
    labels: { singular: "Text and image", plural: "Text and image" },
    fields: [
      hiddenField,
      { type: "row", fields: [tone, animation] },
      { name: "label", type: "text", localized: true },
      { name: "accent", type: "text", localized: true },
      { name: "heading", type: "text", localized: true },
      { name: "body", type: "textarea", localized: true },
      link("button", "Button"),
      { name: "image", type: "upload", relationTo: "media" },
      { name: "imageSide", type: "select", defaultValue: "right", options: ["left", "right"] },
    ],
  },
  {
    slug: "banner",
    labels: { singular: "Image banner", plural: "Image banners" },
    fields: [
      hiddenField,
      { name: "image", type: "upload", relationTo: "media", required: true },
      { name: "heading", type: "text", localized: true },
      { name: "text", type: "text", localized: true },
      link("button", "Button"),
    ],
  },
  {
    slug: "b2b",
    labels: { singular: "Business quote card", plural: "Business quote cards" },
    fields: [hiddenField, { name: "heading", type: "text", localized: true, defaultValue: "Buying for your business?" }, { name: "body", type: "textarea", localized: true }],
  },
];

/* -------------------------------- globals -------------------------------- */
export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Site settings",
  admin: { group: "Website" },
  access: { read: anyone, update: content },
  hooks: site,
  fields: [
    translationBannerField,
    {
      type: "tabs",
      tabs: [
        {
          label: "Brand",
          fields: [
            { name: "logo", type: "upload", relationTo: "media", label: "Logo (dark, for light backgrounds)" },
            { name: "logoLight", type: "upload", relationTo: "media", label: "Logo (white, for dark backgrounds)" },
            {
              type: "row",
              fields: [
                { name: "logoHeightMobile", type: "number", defaultValue: 48, label: "Logo height on phones (px)" },
                { name: "logoHeightDesktop", type: "number", defaultValue: 38, label: "Logo height on computers (px)" },
              ],
            },
            {
              name: "colors",
              type: "group",
              label: "Brand colours (hex codes)",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "teal", type: "text", defaultValue: "#102e30" },
                    { name: "aqua", type: "text", defaultValue: "#00b6b5" },
                    { name: "navy", type: "text", defaultValue: "#070b20" },
                    { name: "ink", type: "text", defaultValue: "#0b1230" },
                    { name: "mist", type: "text", defaultValue: "#e3e6eb" },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Contact",
          fields: [
            {
              type: "row",
              fields: [
                { name: "email", type: "text", defaultValue: "info@zabeelfeed.ae" },
                { name: "phone", type: "text", defaultValue: "+971 4 282 7491" },
              ],
            },
            {
              type: "row",
              fields: [
                { name: "whatsapp", type: "text", label: "WhatsApp number (digits with country code)", defaultValue: "971551866570" },
                { name: "whatsappMessage", type: "text", localized: true, defaultValue: "Hello Zabeel Feed, I have a question." },
              ],
            },
            { name: "address", type: "array", localized: true, fields: [{ name: "line", type: "text" }] },
            { name: "hours", type: "array", localized: true, label: "Opening hours", fields: [{ name: "line", type: "text" }] },
            {
              type: "row",
              fields: [
                { name: "instagram", type: "text", defaultValue: "https://www.instagram.com/zabeelfeed/" },
                { name: "facebook", type: "text" },
                { name: "arabicUrl", type: "text", label: "Arabic site link (internal)", defaultValue: "/ar" },
              ],
            },
          ],
        },
        {
          label: "Storefront",
          fields: [
            {
              name: "announcement",
              type: "group",
              label: "Announcement bar",
              fields: [
                { name: "enabled", type: "checkbox" },
                { name: "text", type: "text", localized: true },
                { name: "url", type: "text" },
              ],
            },
            {
              type: "row",
              fields: [
                { name: "chatbot", type: "checkbox", defaultValue: true, label: "Show chat assistant" },
                { name: "whatsappButton", type: "checkbox", defaultValue: true, label: "Show WhatsApp button" },
                { name: "b2bCards", type: "checkbox", defaultValue: true, label: "Show business quote cards" },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "animations",
                  type: "select",
                  defaultValue: "on",
                  label: "Scroll animations",
                  options: [
                    { label: "On", value: "on" },
                    { label: "Subtle", value: "subtle" },
                    { label: "Off", value: "off" },
                  ],
                },
                {
                  name: "checkout",
                  type: "select",
                  defaultValue: "on",
                  label: "Online ordering",
                  options: [
                    { label: "On", value: "on" },
                    { label: "Off (enquiries only)", value: "off" },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "SEO",
          fields: [
            { name: "seoTitle", type: "text", localized: true, defaultValue: "Animal feed UAE | Zabeel Feed" },
            { name: "seoDescription", type: "textarea", localized: true },
            { name: "shareImage", type: "upload", relationTo: "media" },
            {
              name: "allowIndexing",
              type: "checkbox",
              label: "Allow Google to index the site (tick at launch)",
              defaultValue: false,
            },
          ],
        },
        {
          label: "Promo panels",
          fields: [
            {
              name: "b2bCard",
              type: "group",
              label: "Business quote card",
              fields: [
                { name: "kicker", type: "text", localized: true, defaultValue: "For business" },
                { name: "accent", type: "text", localized: true, defaultValue: "Buying for your" },
                { name: "heading", type: "text", localized: true, defaultValue: "BUSINESS?" },
                { name: "body", type: "textarea", localized: true },
                { name: "buttonLabel", type: "text", localized: true, defaultValue: "Request a quote" },
                { name: "compactText", type: "text", localized: true, defaultValue: "Buying for a stable, farm or shop? Request a quote." },
              ],
            },
            {
              name: "consultPanel",
              type: "group",
              label: "Custom formulation panel",
              fields: [
                { name: "kicker", type: "text", localized: true, defaultValue: "Custom feed formulations" },
                { name: "accent", type: "text", localized: true, defaultValue: "Formulated" },
                { name: "heading", type: "text", localized: true, defaultValue: "ON REQUEST." },
                { name: "body", type: "textarea", localized: true },
                { name: "buttonLabel", type: "text", localized: true, defaultValue: "Speak with our team" },
              ],
            },
          ],
        },
        {
          label: "Forms & Checkout",
          fields: [
            { name: "quoteTypes", type: "array", localized: true, label: "Quote form: business types", fields: [{ name: "label", type: "text", required: true }] },
            { name: "quoteLocations", type: "array", localized: true, label: "Quote form: delivery locations", fields: [{ name: "label", type: "text", required: true }] },
            { name: "quoteFrequencies", type: "array", localized: true, label: "Quote form: order frequencies", fields: [{ name: "label", type: "text", required: true }] },
            { name: "emirates", type: "array", localized: true, label: "Checkout: delivery emirates / regions", fields: [{ name: "label", type: "text", required: true }] },
            {
              name: "paymentCopy",
              type: "group",
              label: "Checkout: payment method text",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "cardLabel", type: "text", localized: true, defaultValue: "Card payment", admin: { width: "33%" } },
                    { name: "cardDesc", type: "text", localized: true, defaultValue: "Pay securely by card on the next page.", admin: { width: "33%" } },
                    { name: "cardLinkDesc", type: "text", localized: true, defaultValue: "Payment link sent after order confirmation.", admin: { width: "34%" } },
                  ],
                },
                {
                  type: "row",
                  fields: [
                    { name: "codLabel", type: "text", localized: true, defaultValue: "Cash or card on delivery", admin: { width: "50%" } },
                    { name: "codDesc", type: "text", localized: true, defaultValue: "Pay when your order arrives.", admin: { width: "50%" } },
                  ],
                },
                {
                  type: "row",
                  fields: [
                    { name: "transferLabel", type: "text", localized: true, defaultValue: "Bank transfer", admin: { width: "50%" } },
                    { name: "transferDesc", type: "text", localized: true, defaultValue: "Transfer details are shown after you order.", admin: { width: "50%" } },
                  ],
                },
                {
                  name: "checkoutNote",
                  type: "textarea",
                  localized: true,
                  label: "Payment confirmation note",
                  defaultValue: "Our team will confirm product availability, your delivery date and any delivery charge before payment. Contact us if you need help with your order.",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const Header: GlobalConfig = {
  slug: "header",
  label: "Header and menu",
  admin: { group: "Website" },
  access: { read: anyone, update: content },
  hooks: site,
  fields: [
    translationBannerField,
    {
      name: "nav",
      type: "array",
      label: "Menu",
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", type: "text", localized: true, validate: requiredEn("Menu label is required in English"), admin: { width: "35%" } },
            { name: "url", type: "text", required: true, admin: { width: "35%" } },
            { name: "mega", type: "checkbox", label: "Opens product menu", admin: { width: "15%" } },
            { name: "hidden", type: "checkbox", label: "Hide", admin: { width: "15%" } },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "showSearch", type: "checkbox", defaultValue: true },
        { name: "showPhone", type: "checkbox", defaultValue: true },
        { name: "showAccount", type: "checkbox", defaultValue: true },
        { name: "showArabic", type: "checkbox", defaultValue: true },
      ],
    },
  ],
};

export const Footer: GlobalConfig = {
  slug: "footer",
  label: "Footer",
  admin: { group: "Website" },
  access: { read: anyone, update: content },
  hooks: site,
  fields: [
    translationBannerField,
    {
      type: "row",
      fields: [
        { name: "kicker", type: "text", localized: true, defaultValue: "Stay connected" },
        { name: "heading", type: "text", localized: true, defaultValue: "LET’S TALK" },
        { name: "headingUrl", type: "text", defaultValue: "/contact" },
      ],
    },
    {
      name: "columns",
      type: "array",
      fields: [
        { name: "heading", type: "text", localized: true, validate: requiredEn("Column heading is required in English") },
        {
          name: "links",
          type: "array",
          fields: [
            {
              type: "row",
              fields: [
                { name: "label", type: "text", localized: true, validate: requiredEn("Link label is required in English") },
                { name: "url", type: "text", required: true },
              ],
            },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "showPayments", type: "checkbox", defaultValue: true, label: "Show card logos" },
        { name: "showWatermark", type: "checkbox", defaultValue: true, label: "Show large ZABEEL FEED band" },
      ],
    },
    { name: "watermarkImage", type: "upload", relationTo: "media", label: "Footer band background image" },
    { name: "copyright", type: "text", localized: true, defaultValue: "Zabeel Feed", label: "Copyright name" },
  ],
};

export const Homepage: GlobalConfig = {
  slug: "homepage",
  label: "Homepage",
  admin: { group: "Website", preview: () => "/" },
  access: { read: anyone, update: content },
  hooks: site,
  fields: [
    translationBannerField,
    {
      name: "hero",
      type: "group",
      label: "Main banner",
      fields: [
        {
          name: "media",
          type: "select",
          defaultValue: "video",
          options: [
            { label: "Video", value: "video" },
            { label: "Image", value: "image" },
          ],
        },
        {
          type: "row",
          fields: [
            { name: "video", type: "upload", relationTo: "media", label: "Video (computers)" },
            { name: "videoMobile", type: "upload", relationTo: "media", label: "Video (phones)" },
          ],
        },
        {
          type: "row",
          fields: [
            { name: "image", type: "upload", relationTo: "media", label: "Image / video cover" },
            { name: "imageMobile", type: "upload", relationTo: "media", label: "Image on phones" },
          ],
        },
        { name: "line1", label: "Headline line 1", type: "text", localized: true, defaultValue: "NATURE PROVIDES." },
        {
          type: "row",
          fields: [
            { name: "line2", label: "Headline line 2", type: "text", localized: true, defaultValue: "SCIENCE" },
            { name: "accent", type: "text", localized: true, label: "Italic word", defaultValue: "Perfects." },
          ],
        },
        { name: "subline", label: "Text under the headline", type: "textarea", localized: true, defaultValue: "Premium animal nutrition crafted with German-engineered precision and rooted in UAE heritage." },
        link("button", "Button"),
        {
          name: "align",
          type: "select",
          label: "Text position on computers",
          defaultValue: "right",
          options: ["left", "right"],
        },
      ],
    },
    {
      name: "sections",
      type: "blocks",
      label: "Sections (drag to reorder, tick 'Hide' to switch off)",
      blocks,
    },
  ],
};

export const Integrations: GlobalConfig = {
  slug: "integrations",
  label: "Integrations",
  admin: {
    group: "Settings",
    description: "Secret keys are stored in Vercel environment variables, never here. See the setup guide.",
  },
  access: { read: has("manager"), update: has("manager") },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Payments",
          fields: [
            {
              name: "card",
              type: "group",
              label: "Card payments: Network International (N-Genius)",
              fields: [
                { name: "enabled", type: "checkbox", label: "Take card payments online" },
                {
                  type: "row",
                  fields: [
                    {
                      name: "mode",
                      type: "select",
                      defaultValue: "sandbox",
                      options: [
                        { label: "Test (sandbox)", value: "sandbox" },
                        { label: "Live", value: "live" },
                      ],
                    },
                    { name: "outletRef", type: "text", label: "Outlet reference" },
                  ],
                },
                {
                  name: "status",
                  type: "ui",
                  admin: { components: { Field: "/cms/admin/KeyStatus#KeyStatus" } },
                },
              ],
            },
            {
              type: "row",
              fields: [
                { name: "cod", type: "checkbox", defaultValue: true, label: "Cash or card on delivery" },
                { name: "transfer", type: "checkbox", defaultValue: true, label: "Bank transfer" },
              ],
            },
            { name: "transferDetails", type: "textarea", label: "Bank transfer details shown after ordering" },
            {
              type: "row",
              fields: [
                { name: "deliveryFee", type: "number", defaultValue: 0, label: "Delivery charge (AED)" },
                { name: "freeDeliveryOver", type: "number", label: "Free delivery over (AED)" },
              ],
            },
          ],
        },
        {
          label: "Delivery partner",
          fields: [
            {
              name: "logistics",
              type: "group",
              label: "",
              fields: [
                {
                  name: "provider",
                  type: "select",
                  defaultValue: "none",
                  options: [
                    { label: "None: our team delivers", value: "none" },
                    { label: "Webhook (any courier or Make/Zapier)", value: "webhook" },
                    { label: "Aramex (needs account credentials)", value: "aramex" },
                    { label: "Quiqup (needs API key)", value: "quiqup" },
                  ],
                },
                { name: "webhookUrl", type: "text", admin: { condition: (_, s) => s?.provider === "webhook" } },
                {
                  name: "sendWhen",
                  type: "select",
                  label: "Send the order to the courier when its status becomes",
                  defaultValue: "confirmed",
                  options: [
                    { label: "Confirmed", value: "confirmed" },
                    { label: "Packed", value: "packed" },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "CRM",
          fields: [
            {
              name: "crm",
              type: "group",
              label: "",
              fields: [
                {
                  name: "provider",
                  type: "select",
                  defaultValue: "none",
                  options: [
                    { label: "None: keep customers in this admin", value: "none" },
                    { label: "Webhook (any CRM, Make or Zapier)", value: "webhook" },
                    { label: "HubSpot", value: "hubspot" },
                    { label: "Zoho CRM", value: "zoho" },
                  ],
                },
                { name: "webhookUrl", type: "text", admin: { condition: (_, s) => s?.provider === "webhook" } },
                {
                  type: "row",
                  fields: [
                    { name: "syncCustomers", type: "checkbox", defaultValue: true },
                    { name: "syncOrders", type: "checkbox", defaultValue: true },
                    { name: "syncQuotes", type: "checkbox", defaultValue: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Notifications",
          fields: [
            { name: "salesEmail", type: "text", label: "Send new orders and quotes to (comma-separated emails)" },
            { name: "notifyWebhook", type: "text", label: "Also post new orders and quotes to (e.g. a Slack or Make webhook)" },
          ],
        },
      ],
    },
  ],
};

export const globals = [Settings, Header, Footer, Homepage, Integrations];
export { admins };
