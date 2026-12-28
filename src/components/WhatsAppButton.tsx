"use client";
import { usePathname } from "next/navigation";
import { waLink } from "./WaLink";

export default function WhatsAppButton() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <a href={waLink(`Hello Kotw online shop, I need help. Page: ${process.env.NEXT_PUBLIC_SITE_URL}${path}`)} target="_blank" rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-50 rounded-full bg-[#25D366] px-5 py-3 font-semibold text-black shadow-lg">
      WhatsApp
    </a>
  );
}
