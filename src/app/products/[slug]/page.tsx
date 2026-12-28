import { notFound } from "next/navigation";
import OrderForm from "@/components/OrderForm";
import { waLink } from "@/components/WaLink";
import { db } from "@/lib/db";
import { sellingPrice } from "@/lib/pricing";
export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await db.product.findFirst({ where: { slug, active: true }, include: { category: true, variants: true } });
  if (!p) notFound();
  const title = p.seoTitle ?? p.title;
  return (
    <main className="mx-auto grid max-w-5xl gap-6 p-4 md:grid-cols-2">
      <div className="flex snap-x gap-2 self-start overflow-x-auto">
        {p.images.map(src => <img key={src} src={src} alt={title} className="w-full shrink-0 snap-center rounded-lg" />)}
      </div>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-3xl font-bold text-brand">৳{sellingPrice(p.sourcePrice, p, p.category).toLocaleString("en-BD")}</p>
        <OrderForm variants={p.variants.map(({ id, name, inStock }) => ({ id, name, inStock }))} />
        <a href={waLink(`I want to ask about ${title}: ${process.env.NEXT_PUBLIC_SITE_URL}/products/${p.slug}`)} className="block rounded border border-brand p-3 text-center">Chat on WhatsApp</a>
        <p className="whitespace-pre-line">{p.description}</p>
      </div>
    </main>
  );
}
