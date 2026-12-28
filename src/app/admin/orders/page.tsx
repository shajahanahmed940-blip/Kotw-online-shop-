import CopyButton from "@/components/CopyButton";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";

export default async function Queue() {
  const orders = await db.order.findMany({ include: { variant: { include: { product: true } } }, orderBy: { id: "desc" }, take: 100 });
  return (
    <main className="p-4">
      <h1 className="mb-4 text-xl font-bold">Order queue</h1>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead><tr><th>Order</th><th>Customer</th><th>Item</th><th>COD / profit</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{orders.map(o => {
            const total = o.unitPrice * o.quantity + o.deliveryCharge;
            const profit = (o.unitPrice - o.unitSource) * o.quantity + o.deliveryCharge - o.deliveryCost;
            const item = `${o.variant.product.title} (${o.variant.name}) x ${o.quantity}`;
            const open = o.status === "PENDING_REVIEW" || o.status === "ACTION_REQUIRED";
            return (
              <tr key={o.id} className="border-t align-top">
                <td className="py-2">#{o.id}</td>
                <td>{o.name}<br />{o.phone}<br />{o.address}<br />{o.note}</td>
                <td>{item}</td>
                <td>৳{total} / ৳{profit}</td>
                <td>{o.status}<br /><span className="text-red-700">{o.flags.join(", ")} {o.lastError}</span></td>
                <td className="space-y-2 py-2">
                  <CopyButton text={`Order #${o.id}\n${o.name}\n${o.phone}\n${o.address}\n${item}\nSource ID: ${o.variant.product.sourceId}\nCOD: ${total}\nNote: ${o.note ?? ""}`} />
                  {open && <form method="post" action={`/api/admin/orders/${o.id}`} className="flex flex-wrap gap-2">
                    <button name="action" value="forward" className="rounded bg-brand px-3 py-1 text-white">Approve &amp; forward</button>
                    <button name="action" value="reject" className="rounded border px-3 py-1">Reject</button>
                    <input name="ref" placeholder="ShopBase order ref" className="rounded border px-2" />
                    <button name="action" value="manual" className="rounded border px-3 py-1">Mark forwarded</button>
                  </form>}
                </td>
              </tr>);
          })}</tbody>
        </table>
      </div>
    </main>
  );
}
