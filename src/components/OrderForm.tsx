"use client";
import { useState, FormEvent } from "react";

export default function OrderForm({ variants }: { variants: { id: string; name: string; inStock: boolean }[] }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/orders", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
      const data = await res.json();
      setMsg(res.ok ? `Order #${data.orderId} received. We will confirm it with you.` : data.error);
      if (!res.ok) setBusy(false);
    } catch { setMsg("Could not send the order. Check your connection and try again."); setBusy(false); }
  }
  const f = "w-full rounded border p-3";
  return (
    <form onSubmit={submit} className="space-y-3">
      <select name="variantId" required className={f}>
        {variants.map(v => <option key={v.id} value={v.id} disabled={!v.inStock}>{v.name}{!v.inStock && " (out of stock)"}</option>)}
      </select>
      <input name="quantity" type="number" min={1} max={10} defaultValue={1} aria-label="Quantity" className={f} />
      <input name="name" required placeholder="Full name" className={f} />
      <input name="phone" required inputMode="numeric" pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" className={f} />
      <select name="area" className={f}><option value="inside">Inside Dhaka</option><option value="outside">Outside Dhaka</option></select>
      <textarea name="address" required minLength={10} placeholder="Full address" className={f} />
      <input name="note" placeholder="Order note (optional)" className={f} />
      <button disabled={busy} className="w-full rounded bg-brand p-3 font-bold text-white disabled:opacity-50">Order now, cash on delivery</button>
      <p role="status">{msg}</p>
    </form>
  );
}
