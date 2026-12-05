export type PriceTableLayout = "grouped" | "cards" | "flat";
export interface PriceTableDesign { layout: PriceTableLayout; showRepeatedVariety: boolean; showGroupCount: boolean; groupOrder: string[]; }
export const DEFAULT_PRICE_TABLE_DESIGN: PriceTableDesign = { layout: "grouped", showRepeatedVariety: false, showGroupCount: true, groupOrder: [] };
export const PRICE_TABLE_DESIGN_KEY = "pistachio_price_table_design";
export function normalizePriceTableDesign(value: unknown): PriceTableDesign {
  if (!value || typeof value !== "object") return { ...DEFAULT_PRICE_TABLE_DESIGN };
  const source = value as Partial<PriceTableDesign>;
  return { layout: source.layout === "cards" || source.layout === "flat" ? source.layout : "grouped", showRepeatedVariety: source.showRepeatedVariety === true, showGroupCount: source.showGroupCount !== false, groupOrder: Array.isArray(source.groupOrder) ? source.groupOrder.filter((item): item is string => typeof item === "string").slice(0, 100) : [] };
}