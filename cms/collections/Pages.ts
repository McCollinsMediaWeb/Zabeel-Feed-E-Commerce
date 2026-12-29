import type { CollectionConfig } from "payload";
import { anyone, content } from "../access";
import { revalidate } from "../revalidate";
import { requiredEn } from "../i18n";

const POLICY_SLUGS = ["privacy", "terms", "refund-returns", "delivery-shipping"];
const STRUCTURED_SLUGS = ["about", "our-brand", "services", "media", "business", "contact", ...POLICY_SLUGS];

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Page", plural: "Pages" },
  admin: {
    group: "Website",
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "updatedAt"],
    listSearchableFields: ["title", "slug"],
    preview: (doc) => `/${doc.slug}`,
  },
  access: { read: anyone, create: content, update: content, delete: content },
  hooks: { afterChange: [() => revalidate("pages", "site")], afterDelete: [() => revalidate("pages", "site")] },
  fields: [
    {
      name: "translationStatus",
      type: "ui",
      admin: { components: { Field: "/cms/admin/TranslationBanner#TranslationBanner" } },
    },
    {
      type: "row",
      fields: [
        { name: "title", type: "text", localized: true, validate: requiredEn("Page title is required in English"), admin: { width: "50%" } },
        {
          name: "slug",
          type: "text",
          required: true,
          unique: true,
          index: true,
          admin: { width: "50%", description: "Page URL, e.g. about, services, media, privacy." },
          hooks: {
            beforeValidate: [
              ({ value, data }) =>
                value ||
                String(data?.title ?? "")
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, ""),
            ],
          },
        },
      ],
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Header",
          fields: [
            {
              type: "row",
              fields: [
                { name: "accent", type: "text", localized: true, label: "Heading (italic line)", admin: { width: "33%" } },
                { name: "heading", type: "text", localized: true, label: "Heading (main)", admin: { width: "34%" } },
                { name: "numeral", type: "text", localized: true, label: "Corner numeral / mark", admin: { width: "33%" } },
              ],
            },
            {
              name: "tone",
              type: "select",
              defaultValue: "white",
              options: [
                { label: "White", value: "white" },
                { label: "Mist", value: "mist" },
                { label: "Teal", value: "teal" },
                { label: "Navy", value: "navy" },
              ],
            },
            { name: "intro", type: "textarea", localized: true, label: "Intro paragraph" },
            { name: "heroImage", type: "upload", relationTo: "media", label: "Feature / banner image" },
            { name: "heroImageFallback", type: "text", label: "Default image path", admin: { description: "Used when no image is uploaded above." } },
            { name: "heroImageAlt", type: "text", localized: true, label: "Image alt text" },
          ],
        },
        {
          label: "Content",
          fields: [
            {
              name: "body",
              type: "textarea",
              localized: true,
              label: "Body text (for custom pages)",
              admin: { condition: (data) => !STRUCTURED_SLUGS.includes(String(data?.slug ?? "")), description: "Separate paragraphs with a blank line." },
            },
            {
              name: "timeline",
              type: "array",
              localized: true,
              label: "History timeline",
              admin: { condition: (data) => data?.slug === "about" },
              fields: [
                { name: "year", type: "text", required: true },
                { name: "text", type: "textarea", required: true },
              ],
            },
            {
              name: "cards",
              type: "array",
              localized: true,
              label: "Cards / pillars",
              admin: { condition: (data) => ["about", "our-brand", "business"].includes(String(data?.slug ?? "")) },
              fields: [
                { name: "title", type: "text", required: true },
                { name: "text", type: "textarea", required: true },
              ],
            },
            {
              name: "steps",
              type: "array",
              localized: true,
              label: "Steps (How it works)",
              admin: { condition: (data) => data?.slug === "business" },
              fields: [
                { name: "title", type: "text", required: true },
                { name: "text", type: "textarea", required: true },
              ],
            },
            {
              name: "listSection",
              type: "group",
              label: "First service panel",
              admin: { condition: (data) => data?.slug === "services" },
              fields: [
                { name: "title", type: "text", localized: true },
                { name: "body", type: "textarea", localized: true },
                { name: "items", type: "array", localized: true, fields: [{ name: "text", type: "text", required: true }] },
              ],
            },
            {
              name: "secondarySection",
              type: "group",
              label: "Second service panel",
              admin: { condition: (data) => data?.slug === "services" },
              fields: [
                { name: "title", type: "text", localized: true },
                { name: "body", type: "textarea", localized: true },
                { name: "items", type: "array", localized: true, fields: [{ name: "text", type: "text", required: true }] },
              ],
            },
            {
              name: "gallery",
              type: "array",
              label: "Media gallery",
              admin: { condition: (data) => data?.slug === "media" },
              fields: [
                { name: "image", type: "upload", relationTo: "media", label: "Image" },
                { name: "fallbackUrl", type: "text", label: "Default image path", admin: { description: "Used when no image is uploaded above." } },
                { name: "caption", type: "text", localized: true, validate: requiredEn("Caption is required in English") },
                {
                  name: "layout",
                  type: "select",
                  defaultValue: "normal",
                  options: [
                    { label: "Wide (8 cols)", value: "wide" },
                    { label: "Tall (4 cols)", value: "tall" },
                    { label: "Half (6 cols)", value: "half" },
                    { label: "Standard (5 cols)", value: "normal" },
                  ],
                },
              ],
            },
            {
              name: "locations",
              type: "array",
              localized: true,
              label: "Showrooms & distributors",
              admin: { condition: (data) => data?.slug === "contact" },
              fields: [
                { name: "name", type: "text", required: true },
                { name: "phone", type: "text" },
                { name: "lines", type: "array", label: "Address lines", fields: [{ name: "text", type: "text", required: true }] },
              ],
            },
            {
              name: "sections",
              type: "array",
              localized: true,
              label: "Policy / text sections",
              admin: { condition: (data) => POLICY_SLUGS.includes(String(data?.slug ?? "")) },
              fields: [
                { name: "heading", type: "text", required: true },
                { name: "paragraphs", type: "array", fields: [{ name: "text", type: "textarea", required: true }] },
              ],
            },
            {
              name: "cta",
              type: "group",
              label: "Call to action",
              fields: [
                { name: "note", type: "text", localized: true, label: "Heading / note" },
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", localized: true, label: "Button label", admin: { width: "50%" } },
                    { name: "url", type: "text", label: "Button link", admin: { width: "50%" } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "SEO",
          fields: [
            { name: "seoTitle", type: "text", localized: true, label: "Search title" },
            { name: "seoDesc", type: "textarea", localized: true, label: "Search description" },
          ],
        },
      ],
    },
  ],
};
