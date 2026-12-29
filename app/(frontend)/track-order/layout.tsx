import type { Metadata } from "next";
export const metadata: Metadata = {
  title: { absolute: "Track my order | Zabeel Feed" },
  description: "Request an update on your Zabeel Feed order using your order details, or contact our Dubai team with your reference.",
  robots: { index: false, follow: false },
};
export default function L({ children }: { children: React.ReactNode }) {
  return children;
}
