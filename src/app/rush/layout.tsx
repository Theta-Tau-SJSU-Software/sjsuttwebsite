import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rush",
  description: "Learn about rushing Theta Tau at SJSU and see the rush week timeline.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
