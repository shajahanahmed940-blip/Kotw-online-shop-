export type Rule = { markupType: "FIXED" | "PERCENT" | null; markupValue: number | null };

/** Priority: product rule, then category rule, then global. Whole taka, rounded up. */
export function sellingPrice(source: number, product?: Rule, category?: Rule | null): number {
  const rule = [product, category].find(r => r?.markupType && r.markupValue != null);
  const type = rule?.markupType ?? process.env.GLOBAL_MARKUP_TYPE ?? "PERCENT";
  const value = rule?.markupValue ?? Number(process.env.GLOBAL_MARKUP_VALUE ?? 25);
  if (!Number.isFinite(value) || value < 0) throw new Error("Invalid markup");
  return type === "FIXED" ? source + value : Math.ceil((source * (100 + value)) / 100);
}
