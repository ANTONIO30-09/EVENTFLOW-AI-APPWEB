"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { useAuth } from "@/shared/lib/AuthContext";
import { SETUP_LABELS, SetupType } from "@/features/events/types";
import { calculateMaxCapacity, calculateUsableArea } from "@/features/events/lib/eventCalculations";
import { createVenue, updateVenue } from "../services/venueService";
import { Venue } from "../types";

interface Props {
  onClose: () => void;
  onSaved: () => void;
  venueToEdit?: Venue | null;
}

const inputClass =
  "w-full bg-white/[0.04] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder:text-brand-porcelain/40 focus:outline-none focus:border-brand-bronze/60 transition-colors";
const labelClass = "text-xs text-brand-porcelain/60 font-medium mb-1 block";
const toNum = (s: string) => (s.trim() === "" ? undefined : Number(s));

export default function VenueModal({ onClose, onSaved, venueToEdit }: Props) {
  const { user } = useAuth();
  const [name, setName] = useState(venueToEdit?.name ?? "");
  const [address, setAddress] = useState(venueToEdit?.address ?? "");
  const [total, setTotal] = useState(venueToEdit ? String(venueToEdit.totalAreaM2) : "");
  const [nonUsable, setNonUsable] = useState(venueToEdit ? String(venueToEdit.nonUsableAreaM2) : "");
  const [setup, setSetup] = useState<SetupType>(venueToEdit?.defaultSetupType ?? "banquet");
  const [override, setOverride] = useState(venueToEdit?.capacityOverride ? String(venueToEdit.capacityOverride) : "");
  const [notes, setNotes] = useState(venueToEdit?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalN = toNum(total) ?? 0;
  const nonN = toNum(nonUsable) ?? 0;
  const recommended = totalN > 0 ? calculateMaxCapacity(totalN, nonN, setup) : null;

  const handleSave = async () => {
    if (!user) return;
    if (name.trim().length < 2) return setError("Ingresa el nombre del salón.");
    if (totalN <= 0) return setError("Ingresa el área total en m².");
    if (nonN < 0 || nonN >= totalN) return setError("El área no utilizable debe ser menor que el área total.");

    setSaving(true);
    setError(null);
    try {
      const data = {
        name: name.trim(),
        address: address.trim(),
        totalAreaM2: totalN,
        nonUsableAreaM2: nonN,
        defaultSetupType: setup,
        capacityOverride: toNum(override) || undefined,
        notes: notes.trim(),
      };
      if (venueToEdit?.id) await updateVenue(venueToEdit.id, data);
      else await createVenue({ ...data, adminId: user.uid });
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      setError("Ocurrió un error. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-[#0d131f] border border-white/10 rounded-[2rem] shadow-2xl p-8 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between mb-5 shrink-0">
          <h2 className="text-2xl font-bold text-white">{venueToEdit ? "Editar salón" : "Nuevo salón"}</h2>
          <button onClick={onClose} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors" title="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto no-scrollbar flex-1 min-h-0 pr-1">
          <div>
            <label className={labelClass}>Nombre del salón</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Salón Principal" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Dirección</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Ej: Av. América y Pando, Cochabamba" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Área total (m²)</label>
              <input type="number" min={0} step="any" value={total} onChange={(e) => setTotal(e.target.value)} placeholder="300" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>No utilizable (m²)</label>
              <input type="number" min={0} step="any" value={nonUsable} onChange={(e) => setNonUsable(e.target.value)} placeholder="60" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Montaje habitual</label>
            <select value={setup} onChange={(e) => setSetup(e.target.value as SetupType)} className={`${inputClass} appearance-none`}>
              {Object.entries(SETUP_LABELS).map(([value, label]) => (
                <option key={value} value={value} className="bg-[#0d131f]">{label}</option>
              ))}
            </select>
          </div>

          {recommended !== null && (
            <div className="rounded-xl bg-brand-bronze/10 border border-brand-bronze/30 px-4 py-3 text-xs text-brand-porcelain/80">
              Área útil: <span className="font-bold text-white">{calculateUsableArea(totalN, nonN)} m²</span> — Capacidad recomendada:{" "}
              <span className="font-bold text-white">{recommended} personas</span>
            </div>
          )}

          <div>
            <label className={labelClass}>Aforo real que tú defines (opcional)</label>
            <input type="number" min={0} value={override} onChange={(e) => setOverride(e.target.value)} placeholder="Si lo llenas, reemplaza al cálculo" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Notas</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Ej: tiene pista fija de 40 m²" className={`${inputClass} resize-none`} />
          </div>
        </div>

        {error && <p className="text-sm text-red-400 mt-3 shrink-0">{error}</p>}

        <button
          onClick={handleSave}
          disabled={saving}
          className="mt-4 shrink-0 w-full bg-gradient-to-r from-brand-bronze to-[#FFD700] text-brand-night font-black py-4 rounded-xl hover:scale-[1.02] transition-transform disabled:opacity-50 flex justify-center items-center shadow-[0_0_20px_rgba(184,134,62,0.3)]"
        >
          {saving ? <Loader2 className="animate-spin" size={20} /> : venueToEdit ? "Guardar cambios" : "Registrar salón"}
        </button>
      </div>
    </div>
  );
}
