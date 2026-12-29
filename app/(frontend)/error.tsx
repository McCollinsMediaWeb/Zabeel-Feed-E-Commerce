"use client";
import Link from "next/link";
import { useEffect } from "react";

export default function FrontendError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[frontend error]", error);
  }, [error]);

  return (
    <section className="bg-mist min-h-[70vh]">
      <div className="wrap pt-[calc(var(--header-h)+100px)] pb-40">
        <span className="numeral block text-[clamp(80px,14vw,220px)] text-[#cdd1db]">500</span>
        <h1 className="mt-6 text-[clamp(32px,4vw,72px)] leading-none">
          <span className="serif-i">Something</span> <span className="display">WENT WRONG.</span>
        </h1>
        <p className="caps-sm mt-6 max-w-[480px] text-ink/60">
          We ran into an unexpected error loading this page. Please try again or return to the shop.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <button onClick={() => reset()} className="btn btn-dark">
            Try again
          </button>
          <Link href="/shop" className="btn btn-line">
            Go to the shop
          </Link>
        </div>
      </div>
    </section>
  );
}
