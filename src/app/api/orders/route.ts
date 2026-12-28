import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { sellingPrice } from "@/lib/pricing";

const Body = z.object({
  variantId: z.string(), quantity: z.coerce.number().int().min(1).max(10),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^01[3-9]\d{8}$/),
  address: z.string().trim().min(10).max(300), note: z.string().max(300).optional(),
  area: z.enum(["inside", "outside"]),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check your name, 11-digit phone number and full address." }, { status: 400 });
  const { area, variantId, ...d } = parsed.data;
  const v = await db.variant.findUnique({ where: { id: variantId }, include: { product: { include: { category: true } } } });
  if (!v || !v.inStock || !v.product.active) return NextResponse.json({ error: "This item is out of stock." }, { status: 409 });

  const since = new Date(Date.now() - 86_400_000);
  const [dupes, returns] = await Promise.all([
    db.order.count({ where: { phone: d.phone, variantId, createdAt: { gte: since } } }),
    db.order.count({ where: { phone: d.phone, status: "RETURNED" } }),
  ]);
  const inside = area === "inside";
  const order = await db.order.create({ data: {
    ...d, variantId, insideDhaka: inside,
    // Price is always computed on the server, never taken from the browser.
    unitPrice: sellingPrice(v.product.sourcePrice, v.product, v.product.category),
    unitSource: v.product.sourcePrice,
    deliveryCharge: Number((inside ? process.env.DELIVERY_INSIDE_DHAKA : process.env.DELIVERY_OUTSIDE_DHAKA) ?? (inside ? 70 : 130)),
    flags: [dupes && "DUPLICATE_24H", returns && "PAST_RETURN"].filter((f): f is string => !!f),
  } });
  return NextResponse.json({ orderId: order.id });
}
