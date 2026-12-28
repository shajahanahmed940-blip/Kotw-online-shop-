import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { shopbase } from "@/lib/shopbase";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const form = await req.formData();
  const action = form.get("action");
  const open = { id, status: { in: ["PENDING_REVIEW" as const, "ACTION_REQUIRED" as const] } };

  if (action === "reject") await db.order.updateMany({ where: open, data: { status: "REJECTED" } });
  if (action === "manual") {
    const ref = String(form.get("ref") ?? "").trim();
    if (ref) await db.order.updateMany({ where: open, data: { status: "FORWARDED", sourceRef: ref, lastError: null } });
  }
  if (action === "forward") {
    // Atomic claim, so a double click cannot submit twice.
    const claimed = await db.order.updateMany({ where: open, data: { status: "FORWARDING" } });
    if (claimed.count) {
      const o = await db.order.findUniqueOrThrow({ where: { id }, include: { variant: { include: { product: true } } } });
      try {
        const { ref } = await shopbase.forwardOrder({
          orderId: id, name: o.name, phone: o.phone, address: o.address, quantity: o.quantity,
          product: o.variant.product.title, variant: o.variant.name,
          codTotal: o.unitPrice * o.quantity + o.deliveryCharge,
        });
        await db.order.update({ where: { id }, data: { status: "FORWARDED", sourceRef: ref, lastError: null } });
      } catch (e) {
        await db.order.update({ where: { id }, data: { status: "ACTION_REQUIRED", lastError: e instanceof Error ? e.message : "Unknown error" } });
      }
    }
  }
  return new NextResponse(null, { status: 303, headers: { Location: "/admin/orders" } });
}
