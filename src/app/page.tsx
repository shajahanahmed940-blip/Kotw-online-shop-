import ProductCard from "@/components/ProductCard";
import { db } from "@/lib/db";
import { sellingPrice } from "@/lib/pricing";
export const dynamic = "force-dynamic";
export default async function Home() {
  const items = await db.product.findMany({ where: { active: true }, include: { category: true }, take: 24, orderBy: { syncedAt: "desc" } });
  return (
    <main className="mx-auto max-w-5xl p-4">
      <p className="mb-4 rounded bg-brand p-4 text-white">Cash on delivery across Bangladesh</p>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map(p => <ProductCard key={p.id} slug={p.slug} title={p.seoTitle ?? p.title} image={p.images[0]} price={sellingPrice(p.sourcePrice, p, p.category)} />)}
      </div>
    </main>
  );
}
