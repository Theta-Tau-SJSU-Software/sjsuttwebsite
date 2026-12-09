import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Theta Tau at SJSU and the rush process.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
