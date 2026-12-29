import type { CollectionConfig } from "payload";
import { anyone, content } from "../access";
import { revalidate } from "../revalidate";
import { requiredEn } from "../i18n";

export const Faqs: CollectionConfig = {
  slug: "faqs",
  labels: { singular: "FAQ", plural: "FAQs" },
  admin: {
    group: "Website",
    useAsTitle: "question",
    defaultColumns: ["question", "order", "hidden", "updatedAt"],
    listSearchableFields: ["question", "answer"],
  },
  defaultSort: "order",
  access: { read: anyone, create: content, update: content, delete: content },
  hooks: { afterChange: [() => revalidate("faqs", "site")], afterDelete: [() => revalidate("faqs", "site")] },
  fields: [
    {
      name: "translationStatus",
      type: "ui",
      admin: { components: { Field: "/cms/admin/TranslationBanner#TranslationBanner" } },
    },
    { name: "question", type: "text", localized: true, validate: requiredEn("Question is required in English") },
    { name: "answer", type: "textarea", localized: true, validate: requiredEn("Answer is required in English") },
    {
      type: "row",
      fields: [
        { name: "order", type: "number", defaultValue: 0, admin: { width: "50%" } },
        { name: "hidden", type: "checkbox", label: "Hide", admin: { width: "50%" } },
      ],
    },
  ],
};
