import type { CollectionConfig } from "payload";
import { commerce, has } from "../access";

export const Discounts: CollectionConfig = {
  slug: "discounts",
  labels: { singular: "Discount code", plural: "Discount codes" },
  admin: { group: "Sell", useAsTitle: "code", defaultColumns: ["code", "type", "value", "active", "expires"] },
  access: { read: commerce, create: commerce, update: commerce, delete: has("manager") },
  fields: [
    {
      name: "code",
      type: "text",
      required: true,
      unique: true,
      hooks: { beforeValidate: [({ value }) => (typeof value === "string" ? value.trim().toUpperCase() : value)] },
    },
    {
      type: "row",
      fields: [
        {
          name: "type",
          type: "select",
          defaultValue: "percent",
          options: [
            { label: "Percentage off", value: "percent" },
            { label: "Fixed amount off (AED)", value: "fixed" },
          ],
        },
        { name: "value", type: "number", required: true, min: 0 },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "minSpend", type: "number", label: "Minimum order (AED)" },
        { name: "expires", type: "date" },
        { name: "active", type: "checkbox", defaultValue: true },
      ],
    },
  ],
};
