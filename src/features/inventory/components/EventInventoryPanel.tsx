"use client";

import { Loader2, Trash2, Sparkles, ClipboardList } from "lucide-react";
import { useEventItems } from "../hooks/useEventItems";
import { findStockMatch } from "../lib/matchStock";
import { InventoryItem, CATEGORY_LABELS } from "../types";

interface Props {
  eventId: string;
  eventName: string;
  stock: InventoryItem[];
  onCalculate: () => void;
}

export default function EventInventoryPanel({ eventId, eventName, stock, onCalculate }: Props) {
  const { items, loading, removeItem } = useEventItems(eventId);

  const rows = items.map((e) => {
    const m = findStockMatch(stock, e.name);
    const have = m?.quantity ?? 0;
    return { ...e, m, have, missing: Math.max(0, e.qty - have) };
  });
  const units = rows.reduce((s, r) => s + r.qty, 0);
  const short = rows.filter((r) => r.missing > 0).length;

  const kpis = [
    { label: "Ítems del evento", value: rows.length, alert: false },
    { label: "Unidades necesarias", value: units, alert: false },
    { label: "Ítems con faltante", value: short, alert: short > 0 },
  ];

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-brand-bronze" size={40} /></div>;
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-brand-porcelain/60">
          Lo que necesita <span className="font-bold text-white">{eventName}</span>. Esta lista no modifica tu stock general.
        </p>
        <button onClick={onCalculate} className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white font-bold text-sm py-3 px-5 rounded-xl hover:bg-white/10 hover:border-brand-bronze transition-all">
          <Sparkles size={16} className="text-brand-bronze" />
          {rows.length === 0 ? "Calcular necesidades" : "Recalcular"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {kpis.map((k) => (
          <div key={k.label} className="bg-white/[0.04] backdrop-blur-2xl border border-white/10 p-6 rounded-[2rem] shadow-[0_8px_32px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.1)]">
            <p className="text-sm text-brand-porcelain/50 font-medium mb-1">{k.label}</p>
            <p className={`text-4xl font-black ${k.alert ? "text-red-400" : "text-transparent bg-clip-text bg-gradient-to-br from-white to-white/60"}`}>{k.value}</p>
          </div>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center min-h-[250px]">
          <ClipboardList size={36} className="text-brand-bronze mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Este evento aún no tiene ítems</h3>
          <p className="text-brand-porcelain/50 text-sm max-w-md">Calcula lo que necesita según sus invitados y su montaje. Verás qué tienes en stock y qué te falta.</p>
        </div>
      ) : (
        <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-[2rem] overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[720px]">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-brand-porcelain/50 border-b border-white/10">
                  <th className="px-6 py-4 font-bold">Ítem</th>
                  <th className="px-4 py-4 font-bold">Categoría</th>
                  <th className="px-4 py-4 font-bold">Necesito</th>
                  <th className="px-4 py-4 font-bold">En stock</th>
                  <th className="px-4 py-4 font-bold">Faltan</th>
                  <th className="px-4 py-4 font-bold">Reposición</th>
                  <th className="px-6 py-4 font-bold text-right">Quitar</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition-colors">
                    <td className="px-6 py-4 font-bold text-white">{r.name}</td>
                    <td className="px-4 py-4 text-brand-porcelain/70">{CATEGORY_LABELS[r.category]}</td>
                    <td className="px-4 py-4 text-white font-bold">{r.qty}</td>
                    <td className="px-4 py-4 text-brand-porcelain/70">
                      {r.have}
                      {r.m && <span className="block text-[10px] text-brand-porcelain/40 truncate max-w-[140px]">{r.m.lots.length > 1 ? `${r.m.lots.length} lotes` : r.m.name}</span>}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${r.missing > 0 ? "bg-red-500/15 text-red-400 border-red-500/30" : "bg-green-500/15 text-green-400 border-green-500/30"}`}>
                        {r.missing > 0 ? `Faltan ${r.missing}` : "Cubierto"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-brand-porcelain/70">Bs. {r.unitCostBs}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end">
                        <button onClick={() => removeItem(r.id)} className="p-2.5 bg-white/5 rounded-full hover:bg-red-500/20 hover:text-red-400 transition-all text-white/50 border border-white/10" title="Quitar del evento">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
