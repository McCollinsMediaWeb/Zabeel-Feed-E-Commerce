import type { Metadata } from "next";
export const metadata: Metadata = {
  title: { absolute: "My account | Zabeel Feed" },
  description: "View order requests recorded on this device and find links to browse the Zabeel Feed range or request an order update.",
  robots: { index: false, follow: false },
};
export default function L({ children }: { children: React.ReactNode }) {
  return children;
}
