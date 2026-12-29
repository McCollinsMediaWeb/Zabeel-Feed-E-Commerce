"use client";
import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[global error]", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, background: "#f5f6f8", color: "#0b1230" }}>
        <div style={{ maxWidth: 480, padding: 32, background: "#fff", borderRadius: 10, boxShadow: "0 10px 40px rgba(0,0,0,.08)" }}>
          <h1 style={{ fontSize: 22, margin: "0 0 10px" }}>Something went wrong</h1>
          <p style={{ lineHeight: 1.6, color: "#4a5068", margin: "0 0 20px" }}>
            An unexpected error occurred. Please try reloading the page.
          </p>
          <button
            onClick={() => reset()}
            style={{ background: "#0b1230", color: "#fff", border: 0, padding: "10px 18px", borderRadius: 4, cursor: "pointer", fontSize: 14 }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
