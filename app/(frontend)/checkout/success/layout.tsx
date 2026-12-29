import type { Metadata } from "next";
export const metadata: Metadata = {
  title: { absolute: "Order received | Zabeel Feed" },
  description: "Your Zabeel Feed order request has been received. Our team will contact you to confirm the details and next steps.",
  robots: { index: false, follow: false },
};
export default function L({ children }: { children: React.ReactNode }) {
  return children;
}
