"use client";

import { useState } from "react";
import { X, Loader2, Sparkles, AlertTriangle } from "lucide-react";
import { useAuth } from "@/shared/lib/AuthContext";
import { useEvents } from "@/features/events/hooks/useEvents";
import { SETUP_LABELS, SetupType } from "@/features/events/types";
import { suggestInventory } from "@/features/events/lib/eventCalculations";
import { createItem, updateItem } from "../services/inventoryService";
import { InventoryItem, InventoryCategory, CATEGORY_LABELS } from "../types";

interface Props {
  items: InventoryItem[];
  onClose: () => void;
  onSaved: () => void;
}

interface Row {
  name: string;
  category: InventoryCategory;
  need: number;
  cost: number;
  include: boolean;
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const stem = (w: string) =>
  w.length > 4 && w.endsWith("es") ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w;
const firstStem = (name: string) => stem(norm(name).split(/\s+/)[0] ?? "");

const inputClass =
  "bg-white/[0.04] border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-brand-bronze/60 transition-colors";

export default function AutoInventoryModal({ items, onClose, onSaved }: Props) {
  const { user } = useAuth();
  const { events } = useEvents();
  const [eventId, setEventId] = useState("");
  const [guests, setGuests] = useState(100);
  const [setup, setSetup] = useState<SetupType>("banquet");
  const [dishwashing, setDishwashing] = useState(true);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const matchOf = (name: string, category: InventoryCategory) =>
    items.find((i) => i.category === category && firstStem(i.name) === firstStem(name));

  const handleEventChange = (id: string) => {
    setEventId(id);
    const ev = events.find((e) => e.id === id);
    if (ev) {
      setGuests(ev.guestCount);
      setSetup(ev.venueConfig?.setupType ?? "banquet");
    }
  };

  const calculate = () => {
    setRows(
      suggestInventory(guests, setup, dishwashing).map((s) => {
        const m = matchOf(s.name, s.category);
        const missing = Math.max(0, s.quantity - (m?.quantity ?? 0));
        return {
          name: s.name,
          category: s.category,
          need: s.quantity,
          cost: m?.replacementCostBs ?? s.replacementCostBs,
          include: missing > 0 || (!!m && m.replacementCostBs == null),
        };
      })
    );
  };

  const patchRow = (i: number, patch: Partial<Row>) =>
    setRows((prev) => (prev ? prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) : prev));

  const view = (rows ?? []).map((r) => {
    const m = matchOf(r.name, r.category);
    const have = m?.quantity ?? 0;
    return { ...r, m, have, missing: Math.max(0, r.need - have) };
  });
  const selected = view.filter((r) => r.include);

  const handleSave = async () => {
    if (!user || selected.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      for (const r of selected) {
        if (r.m?.id) {
          await updateItem(r.m.id, { quantity: r.have + r.missing, replacementCostBs: r.cost });
        } else {
          await createItem({
            name: r.name,
            category: r.category,
            quantity: r.need,
            status: "disponible",
            notes: "Autocompletado según invitados",
            replacementCostBs: r.cost,
            adminId: user.uid,
          });
        }
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      setError("No se pudo guardar todo. Revisa el inventario antes de reintentar.");
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl bg-[#0d131f] border border-white/10 rounded-[2rem] shadow-2xl p-8 max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white">Autocompletar inventario</h2>
            <p className="text-xs text-brand-porcelain/50">Calcula lo necesario según invitados y montaje, y propone solo lo que te falta.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors" title="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs text-brand-porcelain/60 font-medium mb-1 block">Evento (opcional)</label>
            <select value={eventId} onChange={(e) => handleEventChange(e.target.value)} className={`${inputClass} w-full`}>
              <option value="" className="bg-[#0d131f]">Manual (sin evento)</option>
              {events.map((e) => (
                <option key={e.id} value={e.id} className="bg-[#0d131f]">{e.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-brand-porcelain/60 font-medium mb-1 block">Invitados</label>
            <input type="number" min={1} value={guests} onChange={(e) => setGuests(Number(e.target.value) || 0)} className={`${inputClass} w-full`} />
          </div>
          <div>
            <label className="text-xs text-brand-porcelain/60 font-medium mb-1 block">Tipo de montaje</label>
            <select value={setup} onChange={(e) => setSetup(e.target.value as SetupType)} className={`${inputClass} w-full`}>
              {Object.entries(SETUP_LABELS).map(([value, label]) => (
                <option key={value} value={value} className="bg-[#0d131f]">{label}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-3 text-sm text-brand-porcelain/80 md:mt-6">
            <input type="checkbox" checked={dishwashing} onChange={(e) => setDishwashing(e.target.checked)} className="accent-[#B8863E] w-4 h-4" />
            Hay lavado rápido de cristalería
          </label>
        </div>

        <button
          onClick={calculate}
          disabled={guests < 1}
          className="mb-4 py-3 bg-gradient-to-r from-brand-bronze to-[#FFD700] text-brand-night rounded-xl text-sm font-bold hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Sparkles size={16} />
          {rows ? "Recalcular" : "Calcular necesidades"}
        </button>

        {rows && (
          <>
            <div className="overflow-y-auto no-scrollbar flex-1 min-h-0 border border-white/10 rounded-xl">
              <table className="w-full text-left text-sm min-w-[640px]">
                <thead className="sticky top-0 bg-[#0d131f]">
                  <tr className="text-[11px] uppercase tracking-wider text-brand-porcelain/50 border-b border-white/10">
                    <th className="px-3 py-3 font-bold w-10"></th>
                    <th className="px-3 py-3 font-bold">Ítem</th>
                    <th className="px-3 py-3 font-bold">Necesito</th>
                    <th className="px-3 py-3 font-bold">Ya tengo</th>
                    <th className="px-3 py-3 font-bold">Faltan</th>
                    <th className="px-3 py-3 font-bold">Reposición (Bs.)</th>
                  </tr>
                </thead>
                <tbody>
                  {view.map((r, i) => (
                    <tr key={r.name} className="border-b border-white/5 last:border-0">
                      <td className="px-3 py-2">
                        <input type="checkbox" checked={r.include} onChange={(e) => patchRow(i, { include: e.target.checked })} className="accent-[#B8863E] w-4 h-4" />
                      </td>
                      <td className="px-3 py-2">
                        <p className="font-bold text-white">{r.name}</p>
                        <p className="text-[11px] text-brand-porcelain/40">{CATEGORY_LABELS[r.category]}</p>
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" min={0} value={r.need} onChange={(e) => patchRow(i, { need: Number(e.target.value) || 0 })} className={`${inputClass} w-20`} />
                      </td>
                      <td className="px-3 py-2 text-brand-porcelain/70">
                        {r.have}
                        {r.m && <span className="block text-[10px] text-brand-porcelain/40 truncate max-w-[120px]">{r.m.name}</span>}
                      </td>
                      <td className={`px-3 py-2 font-bold ${r.missing > 0 ? "text-yellow-400" : "text-green-400"}`}>{r.missing}</td>
                      <td className="px-3 py-2">
                        <input type="number" min={0} value={r.cost} onChange={(e) => patchRow(i, { cost: Number(e.target.value) || 0 })} className={`${inputClass} w-24`} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {error && (
              <div className="flex gap-2 items-start mt-3 text-sm text-red-400">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <button
              onClick={handleSave}
              disabled={saving || selected.length === 0}
              className="mt-4 py-3 bg-gradient-to-r from-brand-bronze to-[#FFD700] text-brand-night rounded-xl text-sm font-bold hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              Guardar {selected.length} {selected.length === 1 ? "ítem" : "ítems"} en el inventario
            </button>
          </>
        )}
      </div>
    </div>
  );
}
