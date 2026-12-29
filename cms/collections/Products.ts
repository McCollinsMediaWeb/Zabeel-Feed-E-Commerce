import type { CollectionConfig } from "payload";
import { catalogEdit } from "../access";
import { revalidate } from "../revalidate";
import { requiredEn } from "../i18n";
import { categories as taxonomy } from "../../lib/catalog";

const catOptions = taxonomy.map((c) => ({ label: c.label, value: c.slug }));

export const Products: CollectionConfig = {
  slug: "products",
  labels: { singular: "Product", plural: "Products" },
  admin: {
    group: "Catalogue",
    useAsTitle: "name",
    defaultColumns: ["name", "status", "price", "inStock", "featured", "updatedAt"],
    listSearchableFields: ["name", "sku", "slug"],
    preview: (doc) => `/product/${doc.slug}`,
  },
  access: {
    read: ({ req }) => (req.user?.collection === "users" ? true : { status: { equals: "published" } }),
    create: catalogEdit,
    update: catalogEdit,
    delete: catalogEdit,
  },
  hooks: { afterChange: [() => revalidate("catalog")], afterDelete: [() => revalidate("catalog")] },
  fields: [
    {
      name: "translationStatus",
      type: "ui",
      admin: { components: { Field: "/cms/admin/TranslationBanner#TranslationBanner" } },
    },
    {
      type: "row",
      fields: [
        { name: "name", type: "text", localized: true, validate: requiredEn("Product name is required in English"), admin: { width: "60%" } },
        {
          name: "status",
          type: "select",
          defaultValue: "published",
          required: true,
          admin: { width: "40%" },
          options: [
            { label: "Live on the website", value: "published" },
            { label: "Draft (hidden)", value: "draft" },
          ],
        },
      ],
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { description: "Web address: /product/<slug>. Lowercase words joined by hyphens." },
      hooks: {
        beforeValidate: [
          ({ value, data }) =>
            value ||
            String(data?.name ?? "")
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
        ],
      },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Content",
          fields: [
            { name: "featured", type: "checkbox", label: "Show in featured products" },
            { name: "lede", type: "textarea", localized: true, label: "Short intro (top of product page)" },
            { name: "short", type: "textarea", localized: true, label: "Short description (pack size on first line)" },
            { name: "benefits", type: "array", localized: true, label: "Key benefits", fields: [{ name: "text", type: "text", required: true }] },
            { name: "description", type: "textarea", localized: true, label: "Full description" },
            { name: "feeding", type: "textarea", localized: true, label: "Feeding guide" },
            { name: "ingredients", type: "textarea", localized: true, label: "Ingredients" },
            { name: "vetAdvice", type: "checkbox", label: "Show 'Use under veterinary advice'" },
          ],
        },
        {
          label: "Images",
          fields: [
            { name: "images", type: "upload", relationTo: "media", hasMany: true, label: "Product images (first one is the main image)" },
            {
              name: "legacyImages",
              type: "array",
              label: "Images carried over from the current website",
              admin: { description: "Used when no images are uploaded above." },
              fields: [{ name: "url", type: "text", required: true }],
            },
          ],
        },
        {
          label: "Price and stock",
          fields: [
            {
              type: "row",
              fields: [
                { name: "price", type: "number", min: 0, label: "Price (AED)", admin: { width: "33%" } },
                { name: "compareAt", type: "number", min: 0, label: "Was price (AED)", admin: { width: "33%" } },
                { name: "sku", type: "text", label: "SKU", admin: { width: "33%" } },
              ],
            },
            { name: "priceOnRequest", type: "checkbox", label: "Price on request (hide price, show enquiry buttons)" },
            {
              type: "row",
              fields: [
                { name: "inStock", type: "checkbox", defaultValue: true, label: "In stock", admin: { width: "50%" } },
                { name: "stockQty", type: "number", label: "Stock quantity (optional)", admin: { width: "50%" } },
              ],
            },
            {
              name: "variations",
              type: "array",
              label: "Pack sizes with their own price",
              labels: { singular: "Pack size", plural: "Pack sizes" },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", localized: true, validate: requiredEn("Pack size label is required in English"), admin: { width: "30%", placeholder: "25kg" } },
                    { name: "price", type: "number", required: true, admin: { width: "25%" } },
                    { name: "sku", type: "text", admin: { width: "25%" } },
                    { name: "stockQty", type: "number", admin: { width: "20%" } },
                  ],
                },
                { name: "legacyId", type: "number", admin: { hidden: true } },
              ],
            },
          ],
        },
        {
          label: "Where it appears",
          fields: [
            {
              name: "placements",
              type: "array",
              label: "Show in these menu sections",
              admin: { description: "Category, and optionally the subcategory slug (for example: endurance)." },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "category", type: "select", options: catOptions, required: true, admin: { width: "50%" } },
                    { name: "subcategory", type: "text", admin: { width: "50%" } },
                  ],
                },
              ],
            },
            {
              name: "cats",
              type: "text",
              hasMany: true,
              label: "Store tags (from the current website)",
              admin: { description: "Tags such as horse-feeds or camel-supplements decide where the product shows automatically." },
            },
          ],
        },
        {
          label: "Specifications",
          fields: [
            {
              name: "specs",
              type: "array",
              localized: true,
              label: "Product specifications & feeding tables",
              labels: { singular: "Section", plural: "Sections" },
              admin: {
                description: "Imported from WooCommerce (sanitized HTML tables, feeding guides, storage instructions, directions for use).",
              },
              fields: [
                { name: "heading", type: "text", required: true },
                { name: "contentHtml", label: "Content (sanitized HTML)", type: "textarea", required: true },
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
    { name: "legacyId", type: "number", index: true, admin: { hidden: true } },
  ],
};
