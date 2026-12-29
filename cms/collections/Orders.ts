import type { CollectionConfig } from "payload";
import { commerce, staffOrOwnCustomer } from "../access";
import { onOrderChange } from "../integrations";

export const FULFIL = [
  { label: "New", value: "new" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Packed", value: "packed" },
  { label: "Out for delivery", value: "dispatched" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];
export const PAYMENT = [
  { label: "Awaiting payment", value: "pending" },
  { label: "Paid", value: "paid" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" },
];

export const Orders: CollectionConfig = {
  slug: "orders",
  labels: { singular: "Order", plural: "Orders" },
  admin: {
    group: "Sell",
    useAsTitle: "orderNumber",
    defaultColumns: ["orderNumber", "name", "total", "paymentStatus", "fulfilment", "createdAt"],
    listSearchableFields: ["orderNumber", "email", "phone", "name"],
  },
  defaultSort: "-createdAt",
  access: { read: staffOrOwnCustomer("customer"), create: commerce, update: commerce, delete: ({ req }) => (req.user as { role?: string } | null)?.role === "admin" },
  hooks: { afterChange: [onOrderChange] },
  fields: [
    {
      type: "row",
      fields: [
        { name: "orderNumber", type: "text", required: true, unique: true, index: true, admin: { width: "34%", readOnly: true } },
        { name: "paymentStatus", type: "select", options: PAYMENT, defaultValue: "pending", admin: { width: "33%" } },
        { name: "fulfilment", label: "Order status", type: "select", options: FULFIL, defaultValue: "new", admin: { width: "33%" } },
      ],
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Items",
          fields: [
            {
              name: "items",
              type: "array",
              required: true,
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "name", type: "text", required: true, admin: { width: "40%" } },
                    { name: "pack", type: "text", admin: { width: "20%" } },
                    { name: "qty", type: "number", required: true, min: 1, admin: { width: "15%" } },
                    { name: "price", type: "number", required: true, label: "Unit price", admin: { width: "25%" } },
                  ],
                },
                { name: "product", type: "relationship", relationTo: "products" },
                { name: "slug", type: "text", admin: { hidden: true } },
              ],
            },
            {
              type: "row",
              fields: [
                { name: "subtotal", type: "number", admin: { width: "25%" } },
                { name: "discount", type: "number", defaultValue: 0, admin: { width: "25%" } },
                { name: "delivery", type: "number", defaultValue: 0, label: "Delivery charge", admin: { width: "25%" } },
                { name: "total", type: "number", admin: { width: "25%" } },
              ],
            },
            { name: "discountCode", type: "text" },
            { name: "currency", type: "text", defaultValue: "AED", admin: { hidden: true } },
          ],
        },
        {
          label: "Customer and delivery",
          fields: [
            { name: "customer", type: "relationship", relationTo: "customers" },
            {
              type: "row",
              fields: [
                { name: "name", type: "text", required: true, admin: { width: "34%" } },
                { name: "email", type: "email", required: true, admin: { width: "33%" } },
                { name: "phone", type: "text", required: true, admin: { width: "33%" } },
              ],
            },
            { name: "company", type: "text" },
            {
              name: "address",
              type: "group",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "emirate", type: "text", admin: { width: "34%" } },
                    { name: "area", type: "text", admin: { width: "33%" } },
                    { name: "line", type: "text", label: "Street / building", admin: { width: "33%" } },
                  ],
                },
              ],
            },
            { name: "notes", type: "textarea", label: "Customer notes" },
          ],
        },
        {
          label: "Payment",
          fields: [
            {
              name: "paymentMethod",
              type: "select",
              options: [
                { label: "Card (online)", value: "card" },
                { label: "Cash or card on delivery", value: "cod" },
                { label: "Bank transfer", value: "transfer" },
              ],
            },
            { name: "gatewayRef", type: "text", label: "Payment gateway reference", admin: { readOnly: true } },
            { name: "paymentLink", type: "text", admin: { readOnly: true } },
            { name: "paidAt", type: "date", admin: { readOnly: true } },
          ],
        },
        {
          label: "Delivery partner",
          fields: [
            {
              type: "row",
              fields: [
                { name: "courier", type: "text", admin: { width: "34%" } },
                { name: "trackingNumber", type: "text", admin: { width: "33%" } },
                { name: "trackingUrl", type: "text", admin: { width: "33%" } },
              ],
            },
            { name: "sentToCourier", type: "date", admin: { readOnly: true } },
          ],
        },
        {
          label: "History",
          fields: [
            {
              name: "log",
              type: "array",
              admin: { readOnly: true },
              fields: [
                { name: "at", type: "date" },
                { name: "text", type: "text" },
              ],
            },
            { name: "internalNotes", type: "textarea", label: "Internal notes (not shown to the customer)" },
          ],
        },
      ],
    },
  ],
};
