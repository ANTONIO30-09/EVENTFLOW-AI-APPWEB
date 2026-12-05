import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/shared/lib/firebase";
import { PlannedTable } from "../lib/seatingPlan";

export interface SeatingTable {
  id: string;
  eventId: string;
  name: string;
  capacity: number;
}

export const getSeatingTables = async (eventId: string): Promise<SeatingTable[]> => {
  const q = query(collection(db, "seating_tables"), where("eventId", "==", eventId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as SeatingTable[];
};

// Reemplaza por completo las mesas del evento (lo que usa la app móvil para distribuir invitados).
export const generateSeatingTables = async (eventId: string, tables: PlannedTable[]) => {
  const existing = await getSeatingTables(eventId);
  await Promise.all(existing.map((t) => deleteDoc(doc(db, "seating_tables", t.id))));
  await Promise.all(
    tables.map((t) => addDoc(collection(db, "seating_tables"), { eventId, name: t.name, capacity: t.capacity }))
  );
};
