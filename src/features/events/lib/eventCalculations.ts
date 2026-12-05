import { SetupType } from "../types";
import { InventoryCategory } from "@/features/inventory/types";

// m2 por persona segun el montaje
const SETUP_FACTORS: Record<SetupType, number> = {
  banquet: 1.35,
  imperial: 1.1,
  cocktail: 0.8,
  auditorium: 0.7,
};

const SEATS_PER_TABLE: Partial<Record<SetupType, number>> = {
  banquet: 10,
  imperial: 12,
};

export const calculateUsableArea = (totalM2: number, nonUsableM2: number) =>
  Math.max(0, (totalM2 || 0) - (nonUsableM2 || 0));

export const calculateMaxCapacity = (
  totalM2: number,
  nonUsableM2: number,
  type: SetupType
) => Math.floor(calculateUsableArea(totalM2, nonUsableM2) / SETUP_FACTORS[type]);

export interface SuggestedItem {
  name: string;
  category: InventoryCategory;
  quantity: number;
  replacementCostBs: number;
}

export const suggestInventory = (
  guestCount: number,
  setupType: SetupType,
  hasDishwashing: boolean
): SuggestedItem[] => {
  const perTable = SEATS_PER_TABLE[setupType];
  const tables = perTable ? Math.ceil(guestCount / perTable) : 0;
  const up = (factor: number) => Math.ceil(guestCount * factor);

  return [
    { name: "Sillas", category: "mobiliario", quantity: guestCount + 5, replacementCostBs: 120 },
    ...(tables > 0
      ? [
          { name: "Mesas", category: "mobiliario" as const, quantity: tables, replacementCostBs: 350 },
          { name: "Manteles", category: "mobiliario" as const, quantity: tables + 3, replacementCostBs: 80 },
        ]
      : []),
    { name: "Servilletas de tela", category: "mobiliario", quantity: up(1.2), replacementCostBs: 15 },
    { name: "Platos principales", category: "vajilla", quantity: up(1.15), replacementCostBs: 35 },
    { name: "Juego de cubiertos", category: "vajilla", quantity: up(1.15), replacementCostBs: 25 },
    { name: "Copas de brindis", category: "vajilla", quantity: up(1.1), replacementCostBs: 20 },
    {
      name: "Vasos / copas de bebida",
      category: "vajilla",
      quantity: up(hasDishwashing ? 1.3 : 2.2),
      replacementCostBs: 18,
    },
  ];
};

export const settlementBalance = (depositBs: number, totalDamagesBs: number) =>
  depositBs - totalDamagesBs; // >0 devolver, <0 cobrar saldo extra

// Si el dueño definio un aforo propio, manda sobre el calculo
export const effectiveCapacity = (v: {
  totalAreaM2: number;
  nonUsableAreaM2: number;
  setupType: SetupType;
  capacityOverride?: number;
}) => v.capacityOverride || calculateMaxCapacity(v.totalAreaM2, v.nonUsableAreaM2, v.setupType);
