import { EventItem } from "../types";

export interface PlannedTable {
  name: string;
  capacity: number;
}

export interface SeatingPlan {
  tables: PlannedTable[];
  totalSeats: number;
  warning?: string;
}

const isTable = (name: string) => /mesa/i.test(name);
const isSeat = (name: string) => /silla|sillón|sofá/i.test(name);

// Reparte las sillas pedidas entre las mesas pedidas lo más parejo posible.
// No inventa una capacidad "típica": usa lo que el organizador puso en los ítems del evento.
export const buildSeatingPlan = (items: EventItem[]): SeatingPlan => {
  const tableRows = items.filter((i) => isTable(i.name));
  const totalTables = tableRows.reduce((sum, r) => sum + r.qty, 0);
  const totalSeats = items.filter((i) => isSeat(i.name)).reduce((sum, r) => sum + r.qty, 0);

  if (totalTables === 0) {
    return { tables: [], totalSeats, warning: "Agrega mesas a los ítems del evento antes de generar la distribución." };
  }

  const base = Math.floor(totalSeats / totalTables);
  const remainder = totalSeats % totalTables;

  const tables: PlannedTable[] = [];
  let index = 0;
  for (const row of tableRows) {
    for (let n = 1; n <= row.qty; n++) {
      const capacity = base + (index < remainder ? 1 : 0);
      tables.push({ name: `${row.name} ${n}`, capacity });
      index++;
    }
  }

  return {
    tables,
    totalSeats,
    warning: totalSeats === 0 ? "No hay sillas en los ítems del evento: las mesas se crearán sin capacidad." : undefined,
  };
};
