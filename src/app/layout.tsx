import "./globals.css";
import WhatsAppButton from "@/components/WhatsAppButton";
export const metadata = { title: "Kotw online shop" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="pb-20"><header className="bg-brand p-4 text-xl font-bold text-white"><a href="/">Kotw online shop</a></header>{children}<WhatsAppButton /></body></html>;
}
