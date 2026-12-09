import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Brothers",
  description: "Meet the executive board, chapter officers, and brothers of Theta Tau at SJSU.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
