import { SetupType } from "@/features/events/types";

export interface NeedsContext {
  guests: number;
  setup: SetupType;
  dishwashing: boolean;
  chairName: string;
}

export const CHAIR_VARIANTS = ["Silla Tiffany", "Silla Crossback", "Silla fantasma"];

// Costo de reposicion sugerido (Bs.) por unidad; el admin puede cambiarlo
export const DEFAULT_COST_BS: Record<string, number> = {
  "Mesa redonda": 350,
  "Mesa rectangular": 350,
  "Mesa alta cóctel": 300,
  "Silla Tiffany": 120,
  "Silla Crossback": 120,
  "Silla fantasma": 120,
  "Mantel": 80,
  "Servilleta de tela": 15,
  "Vajilla completa": 60,
  "Cubertería": 25,
  "Copa de champán": 20,
  "Copa de agua": 18,
  "Copa de vino": 22,
  "Centro de mesa bajo": 40,
  "Número de mesa": 10,
  "Plano de mesas": 30,
};

// Cantidad sugerida para un item del catalogo. 0 = sin regla (el admin lo agrega a mano).
export const needQty = (name: string, ctx: NeedsContext): number => {
  const { guests: g, setup, dishwashing } = ctx;
  const seated = setup === "banquet" || setup === "imperial";
  const tables = setup === "banquet" ? Math.ceil(g / 10) : setup === "imperial" ? Math.ceil(g / 12) : 0;

  if (name === ctx.chairName) return setup === "cocktail" ? Math.ceil(g * 0.25) : g + 5;

  switch (name) {
    case "Mesa redonda": return setup === "banquet" ? tables : 0;
    case "Mesa rectangular": return setup === "imperial" ? tables : 0;
    case "Mesa alta cóctel": return setup === "cocktail" ? Math.ceil(g / 8) : 0;
    case "Mantel": return seated ? tables + 3 : setup === "cocktail" ? Math.ceil(g / 8) : 0;
    case "Servilleta de tela": return setup === "auditorium" ? 0 : Math.ceil(g * 1.2);
    case "Vajilla completa": return seated ? Math.ceil(g * 1.15) : 0;
    case "Cubertería": return seated ? Math.ceil(g * 1.15) : 0;
    case "Copa de champán": return setup === "auditorium" ? 0 : Math.ceil(g * 1.1);
    case "Copa de agua": return setup === "auditorium" ? 0 : Math.ceil(g * (dishwashing ? 1.3 : 2.2));
    case "Centro de mesa bajo": return seated ? tables : 0;
    case "Número de mesa": return seated ? tables : 0;
    case "Plano de mesas": return seated ? 1 : 0;
    default: return 0;
  }
};
