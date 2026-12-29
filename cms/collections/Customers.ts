import type { CollectionConfig } from "payload";
import { commerce } from "../access";
import { onCustomerChange } from "../integrations";

/** Shoppers. They can register and sign in on the website; staff manage them here. */
export const Customers: CollectionConfig = {
  slug: "customers",
  labels: { singular: "Customer", plural: "Customers" },
  auth: { tokenExpiration: 60 * 60 * 24 * 30, maxLoginAttempts: 10, lockTime: 10 * 60 * 1000 },
  admin: { group: "Sell", useAsTitle: "email", defaultColumns: ["name", "email", "phone", "type", "createdAt"] },
  access: {
    admin: () => false,
    create: () => true,
    read: ({ req }) => {
      if (req.user?.collection === "users") return true;
      if (req.user?.collection === "customers") return { id: { equals: req.user.id } };
      return false;
    },
    update: ({ req }) => {
      if (req.user?.collection === "users") return commerce({ req } as never);
      if (req.user?.collection === "customers") return { id: { equals: req.user.id } };
      return false;
    },
    delete: ({ req }) => (req.user as { role?: string } | null)?.role === "admin",
  },
  hooks: { afterChange: [onCustomerChange] },
  fields: [
    { name: "name", type: "text" },
    { name: "phone", type: "text" },
    {
      name: "type",
      type: "select",
      defaultValue: "retail",
      options: [
        { label: "Retail", value: "retail" },
        { label: "Business / trade", value: "trade" },
      ],
      access: {
        create: ({ req }) => req.user?.collection === "users",
        update: ({ req }) => req.user?.collection === "users",
      },
    },
    { name: "company", type: "text" },
    {
      name: "addresses",
      type: "array",
      fields: [
        {
          type: "row",
          fields: [
            { name: "emirate", type: "text" },
            { name: "area", type: "text" },
            { name: "line", type: "text" },
          ],
        },
      ],
    },
    { name: "tags", type: "text", hasMany: true, access: { read: ({ req }) => req.user?.collection === "users" } },
    { name: "staffNotes", type: "textarea", access: { read: ({ req }) => req.user?.collection === "users" } },
  ],
};
