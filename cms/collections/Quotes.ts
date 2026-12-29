import type { CollectionConfig } from "payload";
import { admins, commerce } from "../access";
import { onQuoteChange } from "../integrations";

export const Quotes: CollectionConfig = {
  slug: "quotes",
  labels: { singular: "Quote request", plural: "Quote requests" },
  admin: { group: "Sell", useAsTitle: "company", defaultColumns: ["ref", "company", "name", "type", "status", "createdAt"] },
  defaultSort: "-createdAt",
  access: { read: commerce, create: commerce, update: commerce, delete: admins },
  hooks: { afterChange: [onQuoteChange] },
  fields: [
    {
      type: "row",
      fields: [
        { name: "ref", type: "text", admin: { width: "30%", readOnly: true } },
        {
          name: "status",
          type: "select",
          defaultValue: "new",
          admin: { width: "35%" },
          options: [
            { label: "New", value: "new" },
            { label: "Contacted", value: "contacted" },
            { label: "Quotation sent", value: "quoted" },
            { label: "Won", value: "won" },
            { label: "Lost", value: "lost" },
          ],
        },
        { name: "assignedTo", type: "relationship", relationTo: "users", admin: { width: "35%" } },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "company", type: "text", required: true },
        { name: "name", type: "text", required: true },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "email", type: "email", required: true },
        { name: "phone", type: "text", required: true },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "type", type: "text", label: "Business type" },
        { name: "location", type: "text" },
      ],
    },
    { name: "categories", type: "text", hasMany: true },
    { name: "products", type: "textarea" },
    {
      type: "row",
      fields: [
        { name: "quantity", type: "text" },
        { name: "frequency", type: "text" },
      ],
    },
    { name: "message", type: "textarea" },
    { name: "quotedValue", type: "number", label: "Quoted value (AED)" },
    { name: "internalNotes", type: "textarea" },
  ],
};
