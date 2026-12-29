import type { CollectionConfig } from "payload";
import { anyone, catalogEdit } from "../access";
import { revalidate } from "../revalidate";
import { requiredEn } from "../i18n";

export const Goals: CollectionConfig = {
  slug: "goals",
  labels: { singular: "Feeding goal", plural: "Feeding goals" },
  admin: {
    group: "Catalogue",
    useAsTitle: "label",
    defaultColumns: ["label", "group", "slug", "order", "hidden"],
    listSearchableFields: ["label", "group", "slug"],
  },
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
        { name: "slug", type: "text", required: true, unique: true, index: true, admin: { width: "30%" } },
        { name: "order", type: "number", defaultValue: 0, admin: { width: "15%" } },
        { name: "hidden", type: "checkbox", label: "Hide", admin: { width: "15%" } },
      ],
    },
    { name: "group", type: "text", localized: true, validate: requiredEn("Group heading is required in English"), admin: { description: "Heading group shown in the menu and on /goal." } },
    { name: "blurb", type: "textarea", localized: true, label: "Short intro" },
    { name: "seoTitle", type: "text", localized: true, label: "Search title" },
    { name: "matchTags", type: "text", hasMany: true, label: "Match store category tags" },
    { name: "matchNames", type: "text", hasMany: true, label: "Match exact product names" },
    { name: "matchNameIncludes", type: "text", hasMany: true, label: "Match product name keywords" },
  ],
};
