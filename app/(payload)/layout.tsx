/* Admin shell (Payload). */
import config from "@payload-config";
import "@payloadcms/next/css";
import type { ServerFunctionClient } from "payload";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import React from "react";
import { importMap } from "./admin/importMap.js";
import "@fontsource-variable/inter";
import "@fontsource/playfair-display/400-italic.css";
import "./custom.css";

const serverFunction: ServerFunctionClient = async function (args) {
  "use server";
  return handleServerFunctions({ ...args, config, importMap });
};

const connected = !!(process.env.DATABASE_URI || process.env.DATABASE_URL || process.env.POSTGRES_URL);

export default function Layout({ children }: { children: React.ReactNode }) {
  if (!connected)
    return (
      <html lang="en">
        <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, background: "#f5f6f8", color: "#0b1230" }}>
          <div style={{ maxWidth: 520, padding: 32, background: "#fff", borderRadius: 10, boxShadow: "0 10px 40px rgba(0,0,0,.08)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logo.svg" alt="Zabeel Feed" style={{ height: 56 }} />
            <h1 style={{ fontSize: 22, margin: "24px 0 8px" }}>The admin is almost ready</h1>
            <p style={{ lineHeight: 1.6, color: "#4a5068" }}>
              Connect a database in Vercel to switch it on: open the project in Vercel, go to Storage, create a Neon Postgres database and a Blob store, and connect both to
              this project. Then redeploy. The website keeps working in the meantime.
            </p>
          </div>
        </body>
      </html>
    );
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  );
}
