import type { CollectionConfig } from "payload";
import { anyone, content } from "../access";
import { revalidate } from "../revalidate";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "File", plural: "Media library" },
  admin: { group: "Website", defaultColumns: ["filename", "alt", "mimeType", "updatedAt"] },
  access: { read: anyone, create: content, update: content, delete: content },
  upload: {
    mimeTypes: ["image/*", "video/mp4", "video/webm", "application/pdf"],
    imageSizes: [
      { name: "thumb", width: 400 },
      { name: "card", width: 900 },
      { name: "wide", width: 1920 },
    ],
    adminThumbnail: "thumb",
    focalPoint: true,
  },
  hooks: {
    afterChange: [() => revalidate("site", "catalog", "pages")],
    afterDelete: [() => revalidate("site", "catalog", "pages")],
  },
  fields: [{ name: "alt", label: "Alt text (describe the picture)", type: "text", localized: true }],
};
