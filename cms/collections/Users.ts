import type { CollectionConfig } from "payload";
import { admins, adminField } from "../access";

/** Staff who can sign in to the admin. */
export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Team member", plural: "Team" },
  auth: { tokenExpiration: 60 * 60 * 12, maxLoginAttempts: 8, lockTime: 10 * 60 * 1000 },
  admin: { useAsTitle: "name", defaultColumns: ["name", "email", "role"], group: "Settings" },
  access: {
    read: ({ req }) => (req.user?.collection === "users" ? true : false),
    create: admins,
    delete: admins,
    update: ({ req }) => {
      if (req.user?.collection !== "users") return false;
      if ((req.user as { role?: string }).role === "admin") return true;
      return { id: { equals: req.user.id } };
    },
    admin: ({ req }) => req.user?.collection === "users",
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // The very first account becomes the owner (Admin).
        if (operation === "create") {
          const n = await req.payload.count({ collection: "users", overrideAccess: true });
          if (n.totalDocs === 0) data.role = "admin";
        }
        return data;
      },
    ],
  },
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      access: { update: adminField, create: adminField },
      options: [
        { label: "Admin: everything, including team and integrations", value: "admin" },
        { label: "Manager: store, content, orders and integrations", value: "manager" },
        { label: "Editor: website content, products and media", value: "editor" },
        { label: "Sales: orders, quotes and customers", value: "sales" },
      ],
    },
    { name: "phone", type: "text" },
  ],
};
