import type { CollectionConfig } from "payload";
import { anyone, catalogEdit } from "../access";
import { revalidate } from "../revalidate";
import { requiredEn } from "../i18n";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "Category", plural: "Categories" },
  admin: { group: "Catalogue", useAsTitle: "label", defaultColumns: ["label", "slug", "hidden", "order"] },
  defaultSort: "order",
  access: { read: anyone, create: catalogEdit, update: catalogEdit, delete: catalogEdit },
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
        { name: "label", type: "text", localized: true, validate: requiredEn("Label is required in English"), admin: { width: "40%" } },
        { name: "slug", type: "text", required: true, unique: true, admin: { width: "30%" } },
        { name: "order", type: "number", defaultValue: 0, admin: { width: "15%" } },
        { name: "hidden", type: "checkbox", label: "Hide", admin: { width: "15%" } },
      ],
    },
    { name: "title", type: "text", localized: true, label: "Page heading" },
    { name: "menuLine", type: "text", localized: true, label: "Line under the name in the menu" },
    { name: "intro", type: "textarea", localized: true },
    { name: "image", type: "upload", relationTo: "media" },
    {
      name: "subcategories",
      type: "array",
      labels: { singular: "Subcategory", plural: "Subcategories" },
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", type: "text", localized: true, validate: requiredEn("Subcategory label is required in English"), admin: { width: "40%" } },
            { name: "slug", type: "text", required: true, admin: { width: "30%" } },
            { name: "group", type: "text", localized: true, label: "Menu column", admin: { width: "20%" } },
            { name: "hidden", type: "checkbox", label: "Hide", admin: { width: "10%" } },
          ],
        },
        { name: "intro", type: "textarea", localized: true },
        { name: "seoTitle", type: "text", localized: true },
      ],
    },
    {
      type: "collapsible",
      label: "SEO",
      fields: [
        { name: "seoTitle", type: "text", localized: true },
        { name: "seoDesc", type: "textarea", localized: true },
      ],
    },
  ],
};
