import type { Metadata } from "next";
export const metadata: Metadata = {
  title: { absolute: "Your cart | Zabeel Feed" },
  description: "Review the products, pack sizes and quantities in your Zabeel Feed cart before continuing to checkout.",
  robots: { index: false, follow: false },
};
export default function L({ children }: { children: React.ReactNode }) {
  return children;
}
