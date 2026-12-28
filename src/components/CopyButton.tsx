"use client";
export default function CopyButton({ text }: { text: string }) {
  return <button type="button" onClick={() => navigator.clipboard.writeText(text)} className="rounded border px-3 py-1">Copy order details</button>;
}
