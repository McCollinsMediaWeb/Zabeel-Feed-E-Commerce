import type { Metadata } from "next";
export const metadata: Metadata = {
  title: { absolute: "Checkout | Zabeel Feed" },
  description: "Enter contact and delivery details for your Zabeel Feed order request. Our team will contact you about availability, delivery and payment.",
  robots: { index: false, follow: false },
};
export default function L({ children }: { children: React.ReactNode }) {
  return children;
}
