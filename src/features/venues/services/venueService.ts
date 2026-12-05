import { collection, addDoc, query, where, getDocs, deleteDoc, doc, updateDoc, deleteField } from "firebase/firestore";
import { db } from "@/shared/lib/firebase";
import { Venue } from "../types";

export type VenueInput = Omit<Venue, "id" | "createdAt">;

export const getUserVenues = async (adminId: string) => {
  const q = query(collection(db, "venues"), where("adminId", "==", adminId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Venue[];
};

// Firestore no acepta undefined: al crear se omiten esos campos
export const createVenue = async (data: VenueInput) => {
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  const ref = await addDoc(collection(db, "venues"), { ...clean, createdAt: Date.now() });
  return ref.id;
};

// Al editar, un campo undefined se borra del documento
export const updateVenue = async (id: string, data: Partial<VenueInput>) => {
  const payload = Object.fromEntries(
    Object.entries(data).map(([k, v]) => [k, v === undefined ? deleteField() : v])
  );
  await updateDoc(doc(db, "venues", id), payload);
};

export const deleteVenue = async (id: string) => {
  await deleteDoc(doc(db, "venues", id));
};
