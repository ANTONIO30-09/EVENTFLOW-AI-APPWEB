import { InventoryItem } from "../types";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
export const stockKey = (s: string) => norm(s).replace(/s$/, "");

export interface StockMatch {
  quantity: number; // suma de todos los lotes con ese nombre
  lots: InventoryItem[];
  id?: string; // primer lote
  name: string;
  replacementCostBs?: number;
}

export const findStockMatch = (stock: InventoryItem[], name: string): StockMatch | undefined => {
  const lots = stock.filter((i) => stockKey(i.name) === stockKey(name));
  if (lots.length === 0) return undefined;
  return {
    quantity: lots.reduce((sum, i) => sum + (i.quantity || 0), 0),
    lots,
    id: lots[0].id,
    name: lots[0].name,
    replacementCostBs: lots.find((l) => l.replacementCostBs != null)?.replacementCostBs,
  };
};
