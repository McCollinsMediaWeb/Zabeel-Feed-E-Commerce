import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: { absolute: "Page not found | Zabeel Feed" }, description: "This page could not be found. Explore the Zabeel Feed range or contact our team for help finding the information you need." };
export default function NotFound() {
  return (
    <section className="bg-mist">
      <div className="wrap pt-[calc(var(--header-h)+100px)] pb-40">
        <span className="numeral block text-[clamp(120px,20vw,380px)] text-[#cdd1db]">404</span>
        <h1 className="mt-6 text-[clamp(32px,4vw,72px)] leading-none">
          <span className="serif-i">Off</span> <span className="display">THE TRACK.</span>
        </h1>
        <p className="caps-sm mt-6 text-ink/60">We couldn’t find this page. Explore the range or contact our team for help.</p>
        <Link href="/shop" className="btn btn-dark mt-10">Go to the shop</Link>
      </div>
    </section>
  );
}
