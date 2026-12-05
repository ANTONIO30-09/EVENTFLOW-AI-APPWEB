import { collection, addDoc, query, where, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "@/shared/lib/firebase";
import { EventItem, InventoryCategory } from "../types";

export const getEventItems = async (eventId: string) => {
  const q = query(collection(db, "event_items"), where("eventId", "==", eventId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as EventItem[];
};

export interface EventItemInput {
  itemId: string;
  name: string;
  category: InventoryCategory;
  qty: number;
  unitCostBs: number;
}

const keyOf = (name: string, category: string) => `${category}|${name.trim().toLowerCase()}`;

// La lista enviada pasa a ser la lista del evento: crea, actualiza y elimina lo que sobra.
// Nunca toca el stock general.
export const replaceEventItems = async (adminId: string, eventId: string, rows: EventItemInput[]) => {
  const existing = await getEventItems(eventId);
  const byKey = new Map(existing.map((e) => [keyOf(e.name, e.category), e]));
  const keep = new Set<string>();
  const ops: Promise<unknown>[] = [];

  for (const r of rows) {
    const k = keyOf(r.name, r.category);
    keep.add(k);
    const found = byKey.get(k);
    if (found?.id) ops.push(updateDoc(doc(db, "event_items", found.id), { ...r }));
    else ops.push(addDoc(collection(db, "event_items"), { ...r, adminId, eventId, createdAt: Date.now() }));
  }
  for (const e of existing) {
    if (e.id && !keep.has(keyOf(e.name, e.category))) ops.push(deleteDoc(doc(db, "event_items", e.id)));
  }
  await Promise.all(ops);
};

export const deleteEventItem = async (id: string) => {
  await deleteDoc(doc(db, "event_items", id));
};
