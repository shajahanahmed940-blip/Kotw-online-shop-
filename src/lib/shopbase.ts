import { z } from "zod";
import { db } from "./db";

export const SourceProduct = z.object({
  sourceId: z.string(), title: z.string(), description: z.string().default(""),
  category: z.string(), images: z.array(z.string().url()),
  sourcePrice: z.number().int().positive(),
  variants: z.array(z.object({ name: z.string(), inStock: z.boolean() })).min(1),
});
export type SourceProduct = z.infer<typeof SourceProduct>;
export type ForwardPayload = { orderId: number; name: string; phone: string; address: string; product: string; variant: string; quantity: number; codTotal: number };

export class ManualRequired extends Error {}

export interface SourceAdapter {
  fetchProducts(): Promise<SourceProduct[]>;
  forwardOrder(p: ForwardPayload): Promise<{ ref: string }>;
}

/** No public API is documented. Fill these in after getting ShopBase BD's permission. */
export const shopbase: SourceAdapter = {
  async fetchProducts() { throw new ManualRequired("Auto sync not configured. Use JSON import."); },
  async forwardOrder() { throw new ManualRequired("Auto forwarding not configured. Copy the details and submit manually."); },
};

/** Fallback import. New products stay hidden; your SEO title and markup are kept. */
export async function importProducts(json: unknown) {
  for (const { variants, category, ...p } of z.array(SourceProduct).parse(json)) {
    const cat = await db.category.upsert({ where: { name: category }, create: { name: category }, update: {} });
    const data = { ...p, categoryId: cat.id, syncedAt: new Date() };
    const saved = await db.product.upsert({ where: { sourceId: p.sourceId }, create: { ...data, slug: `p-${p.sourceId}` }, update: data });
    await db.variant.updateMany({ where: { productId: saved.id }, data: { inStock: false } });
    for (const v of variants)
      await db.variant.upsert({ where: { productId_name: { productId: saved.id, name: v.name } }, create: { ...v, productId: saved.id }, update: v });
  }
}
