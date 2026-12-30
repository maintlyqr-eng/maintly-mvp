import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata("/how-it-works", (await params).locale);
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
