import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sponsorship",
  description: "Partner with Theta Tau at SJSU to support the next generation of engineers.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
