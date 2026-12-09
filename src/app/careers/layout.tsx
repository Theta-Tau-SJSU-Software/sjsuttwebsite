import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers",
  description: "Full-time offers and internships earned by Theta Tau SJSU brothers.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
