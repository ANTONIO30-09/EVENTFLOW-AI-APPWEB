"use client";

import { useMemo, useState } from "react";
import { X, Loader2, Sparkles, AlertTriangle, Search } from "lucide-react";
import { useAuth } from "@/shared/lib/AuthContext";
import { useEvents } from "@/features/events/hooks/useEvents";
import { SETUP_LABELS, SetupType } from "@/features/events/types";
import { replaceEventItems } from "../services/eventItemService";
import { findStockMatch, stockKey } from "../lib/matchStock";
import { CHAIR_VARIANTS, DEFAULT_COST_BS, needQty } from "../lib/eventNeeds";
import { INVENTORY_CATALOG } from "../catalog";
import { InventoryItem, InventoryCategory, CATEGORY_LABELS } from "../types";

interface Props {
  items: InventoryItem[];
  defaultEventId?: string;
  onClose: () => void;
  onSaved: () => void;
}

interface Entry {
  name: string;
  category: InventoryCategory;
}

const inputClass =
  "bg-white/[0.04] border border-white/10 rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-brand-bronze/60 transition-colors";

export default function AutoInventoryModal({ items, defaultEventId, onClose, onSaved }: Props) {
  const { user } = useAuth();
  const { events } = useEvents();
  const [eventId, setEventId] = useState(defaultEventId ?? "");
  const [guestsInput, setGuestsInput] = useState<number | null>(null);
  const [setupInput, setSetupInput] = useState<SetupType | null>(null);
  const [dishwashing, setDishwashing] = useState(true);
  const [calculated, setCalculated] = useState(false);
  const [qtys, setQtys] = useState<Record<string, number>>({});
  const [costs, setCosts] = useState<Record<string, number>>({});
  const [suggested, setSuggested] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const event = events.find((e) => e.id === eventId);
  const guests = guestsInput ?? event?.guestCount ?? 0;
  const setup: SetupType = setupInput ?? event?.venueConfig?.setupType ?? "banquet";

  // Catalogo de sugerencias + items de tu stock que no estan en el catalogo
  const entries = useMemo<Entry[]>(() => {
    const base: Entry[] = INVENTORY_CATALOG.map((e) => ({ name: e.name, category: e.category }));
    const known = new Set(base.map((e) => stockKey(e.name)));
    const extra: Entry[] = items
      .filter((i) => !known.has(stockKey(i.name)))
      .map((i) => ({ name: i.name, category: i.category }));
    return [...base, ...extra];
  }, [items]);

  const handleEventChange = (id: string) => {
    setEventId(id);
    setGuestsInput(null);
    setSetupInput(null);
    setCalculated(false);
  };

  const calculate = () => {
    const chairName =
      CHAIR_VARIANTS.find((v) => items.some((i) => stockKey(i.name) === stockKey(v))) ?? CHAIR_VARIANTS[0];
    const ctx = { guests, setup, dishwashing, chairName };
    const q: Record<string, number> = {};
    const c: Record<string, number> = {};
    for (const e of entries) {
      q[e.name] = needQty(e.name, ctx);
      c[e.name] = findStockMatch(items, e.name)?.replacementCostBs ?? DEFAULT_COST_BS[e.name] ?? 0;
    }
    setQtys(q);
    setCosts(c);
    setSuggested(entries.filter((e) => q[e.name] > 0).map((e) => e.name));
    setShowAll(false);
    setSearch("");
    setCalculated(true);
  };

  const toSave = entries.filter((e) => (qtys[e.name] ?? 0) > 0);
  const withShortage = toSave.filter((e) => (qtys[e.name] ?? 0) > (findStockMatch(items, e.name)?.quantity ?? 0)).length;

  const handleSave = async () => {
    if (!user || !eventId || toSave.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      await replaceEventItems(
        user.uid,
        eventId,
        toSave.map((e) => ({
          itemId: findStockMatch(items, e.name)?.id ?? "",
          name: e.name,
          category: e.category,
          qty: qtys[e.name] ?? 0,
          unitCostBs: costs[e.name] ?? 0,
        }))
      );
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      setError("No se pudo guardar. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const renderRow = (e: Entry) => {
    const m = findStockMatch(items, e.name);
    const have = m?.quantity ?? 0;
    const qty = qtys[e.name] ?? 0;
    const missing = Math.max(0, qty - have);
    return (
      <tr key={e.name} className="border-b border-white/5 last:border-0">
        <td className="px-3 py-2">
          <p className="font-bold text-white">{e.name}</p>
          <p className="text-[11px] text-brand-porcelain/40">{CATEGORY_LABELS[e.category]}</p>
        </td>
        <td className="px-3 py-2">
          <input type="number" min={0} value={qty} onChange={(ev) => setQtys((p) => ({ ...p, [e.name]: Number(ev.target.value) || 0 }))} className={`${inputClass} w-20`} />
        </td>
        <td className="px-3 py-2 text-brand-porcelain/70">{have}</td>
        <td className={`px-3 py-2 font-bold ${qty === 0 ? "text-brand-porcelain/30" : missing > 0 ? "text-red-400" : "text-green-400"}`}>{qty === 0 ? "—" : missing}</td>
        <td className="px-3 py-2">
          <input type="number" min={0} value={costs[e.name] ?? 0} onChange={(ev) => setCosts((p) => ({ ...p, [e.name]: Number(ev.target.value) || 0 }))} className={`${inputClass} w-24`} />
        </td>
      </tr>
    );
  };

  const renderTable = (rows: Entry[]) => (
    <div className="border border-white/10 rounded-xl overflow-x-auto">
      <table className="w-full text-left text-sm min-w-[600px]">
        <thead className="bg-[#0d131f]">
          <tr className="text-[11px] uppercase tracking-wider text-brand-porcelain/50 border-b border-white/10">
            <th className="px-3 py-3 font-bold">Ítem</th>
            <th className="px-3 py-3 font-bold">Necesito</th>
            <th className="px-3 py-3 font-bold">En stock</th>
            <th className="px-3 py-3 font-bold">Faltan</th>
            <th className="px-3 py-3 font-bold">Reposición (Bs.)</th>
          </tr>
        </thead>
        <tbody>{rows.map(renderRow)}</tbody>
      </table>
    </div>
  );

  const suggestedEntries = entries.filter((e) => suggested.includes(e.name));
  const others = entries.filter(
    (e) => !suggested.includes(e.name) && (search.trim() === "" || e.name.toLowerCase().includes(search.trim().toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl bg-[#0d131f] border border-white/10 rounded-[2rem] shadow-2xl p-8 max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between mb-4 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-white">Calcular inventario de un evento</h2>
            <p className="text-xs text-brand-porcelain/50">Usa tu catálogo de sugerencias. Se guarda en la lista del evento; tu stock general no se modifica.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors" title="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto no-scrollbar flex-1 min-h-0 pr-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-brand-porcelain/60 font-medium mb-1 block">Evento</label>
              <select value={eventId} onChange={(e) => handleEventChange(e.target.value)} className={`${inputClass} w-full`}>
                <option value="" className="bg-[#0d131f]">Selecciona un evento…</option>
                {events.map((e) => (
                  <option key={e.id} value={e.id} className="bg-[#0d131f]">{e.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-brand-porcelain/60 font-medium mb-1 block">Invitados</label>
              <input type="number" min={1} value={guests || ""} onChange={(e) => setGuestsInput(Number(e.target.value) || 0)} className={`${inputClass} w-full`} />
            </div>
            <div>
              <label className="text-xs text-brand-porcelain/60 font-medium mb-1 block">Tipo de montaje</label>
              <select value={setup} onChange={(e) => setSetupInput(e.target.value as SetupType)} className={`${inputClass} w-full`}>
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
            disabled={!eventId || guests < 1}
            className="mb-4 w-full py-3 bg-gradient-to-r from-brand-bronze to-[#FFD700] text-brand-night rounded-xl text-sm font-bold hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Sparkles size={16} />
            {calculated ? "Recalcular" : "Calcular necesidades"}
          </button>

          {calculated && (
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-bronze mb-2">Sugeridos para este evento</p>
                {suggestedEntries.length > 0 ? (
                  renderTable(suggestedEntries)
                ) : (
                  <p className="text-sm text-brand-porcelain/50">Con este montaje no hay ítems con cálculo automático. Agrégalos desde el catálogo.</p>
                )}
              </div>

              <button
                onClick={() => setShowAll((v) => !v)}
                className="py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white hover:bg-white/10 hover:border-brand-bronze transition-all"
              >
                {showAll ? "Ocultar el resto del catálogo" : "Ver el resto del catálogo y agregar ítems"}
              </button>

              {showAll && (
                <div className="flex flex-col gap-3">
                  <div className="relative">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-porcelain/40" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar en el catálogo…"
                      className={`${inputClass} w-full pl-10`}
                    />
                  </div>
                  {others.length > 0 ? renderTable(others) : <p className="text-sm text-brand-porcelain/50">Sin resultados.</p>}
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="flex gap-2 items-start mt-3 text-sm text-red-400 shrink-0">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {calculated && (
          <button
            onClick={handleSave}
            disabled={saving || toSave.length === 0}
            className="mt-4 shrink-0 py-3 bg-gradient-to-r from-brand-bronze to-[#FFD700] text-brand-night rounded-xl text-sm font-bold hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Guardar {toSave.length} {toSave.length === 1 ? "ítem" : "ítems"} en el evento
            {withShortage > 0 ? ` (${withShortage} con faltante)` : ""}
          </button>
        )}
      </div>
    </div>
  );
}
