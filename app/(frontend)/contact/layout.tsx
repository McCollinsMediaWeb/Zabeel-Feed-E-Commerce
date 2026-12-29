import type { Metadata } from "next";
export const metadata: Metadata = {
  title: { absolute: "Animal feed near me | Contact Zabeel Feed" },
  description: "Looking for animal feed near you? Contact Zabeel Feed’s Dubai or Abu Dhabi showroom for product enquiries, availability and help choosing.",
};
export default function L({ children }: { children: React.ReactNode }) {
  return children;
}
