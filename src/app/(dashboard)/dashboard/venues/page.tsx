"use client";

import { useState } from "react";
import { Plus, Loader2, Building2, MapPin, Ruler, Users, Edit, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useVenues } from "@/features/venues/hooks/useVenues";
import VenueModal from "@/features/venues/components/VenueModal";
import { Venue } from "@/features/venues/types";
import { SETUP_LABELS } from "@/features/events/types";
import { calculateMaxCapacity, calculateUsableArea } from "@/features/events/lib/eventCalculations";

export default function VenuesPage() {
  const { venues, loading, reload, removeVenue } = useVenues();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [venueToEdit, setVenueToEdit] = useState<Venue | null>(null);

  const openCreate = () => {
    setVenueToEdit(null);
    setIsModalOpen(true);
  };
  const openEdit = (v: Venue) => {
    setVenueToEdit(v);
    setIsModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6 relative px-6 py-8 md:px-10 md:py-10 overflow-x-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-5%] left-[10%] w-[600px] h-[600px] bg-brand-bronze/15 rounded-full blur-[140px]" />
        <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-between items-end pt-4"
      >
        <div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight drop-shadow-lg">Mis Salones</h1>
          <p className="text-brand-porcelain/60">Registra tus locales una vez y reutilízalos en cada evento.</p>
        </div>
        <button
          onClick={openCreate}
          className="group flex items-center gap-2 bg-gradient-to-r from-brand-bronze to-[#FFD700] text-brand-night font-bold py-3 px-6 rounded-xl hover:scale-105 transition-all shadow-[0_0_30px_rgba(184,134,62,0.4)] overflow-hidden relative"
        >
          <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:translate-x-full transition-transform duration-700 ease-in-out" />
          <Plus size={20} className="relative z-10" />
          <span className="relative z-10">Nuevo Salón</span>
        </button>
      </motion.div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-brand-bronze" size={40} /></div>
      ) : venues.length === 0 ? (
        <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-16 flex flex-col items-center justify-center text-center min-h-[350px]">
          <div className="w-24 h-24 bg-gradient-to-br from-brand-bronze/20 to-transparent rounded-full flex items-center justify-center mb-6 border border-brand-bronze/30">
            <Building2 size={36} className="text-brand-bronze" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">Aún no registraste ningún salón</h3>
          <p className="text-brand-porcelain/50 max-w-md mb-8 text-sm">Guarda las medidas y el aforo de tu local para no calcularlos en cada evento. Puedes registrar varios.</p>
          <button onClick={openCreate} className="flex items-center gap-2 bg-white/5 border border-white/10 text-white font-bold py-3 px-8 rounded-xl hover:bg-white/10 hover:border-brand-bronze transition-all">
            <Plus size={18} className="text-brand-bronze" />
            Registrar mi primer salón
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {venues.map((v) => {
            const capacity = v.capacityOverride || calculateMaxCapacity(v.totalAreaM2, v.nonUsableAreaM2, v.defaultSetupType);
            return (
              <div key={v.id} className="relative overflow-hidden bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.1)] hover:bg-white/[0.06] hover:-translate-y-1 transition-all duration-300 group">
                <div className="absolute top-5 right-5 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <button onClick={() => openEdit(v)} className="p-2.5 bg-white/5 rounded-full hover:bg-brand-bronze/20 hover:text-brand-bronze transition-all text-white/50 border border-white/10" title="Editar">
                    <Edit size={16} />
                  </button>
                  <button onClick={() => removeVenue(v.id)} className="p-2.5 bg-white/5 rounded-full hover:bg-red-500/20 hover:text-red-400 transition-all text-white/50 border border-white/10" title="Eliminar">
                    <Trash2 size={16} />
                  </button>
                </div>

                <span className="px-3 py-1.5 bg-gradient-to-r from-brand-bronze/20 to-[#FFD700]/10 text-[#FFD700] text-[10px] font-black uppercase tracking-wider rounded-lg border border-[#FFD700]/20">
                  {SETUP_LABELS[v.defaultSetupType]}
                </span>
                <h3 className="text-2xl font-bold text-white mt-4 mb-4 truncate pr-16">{v.name}</h3>

                <div className="flex flex-col gap-2.5">
                  {v.address && <p className="text-brand-porcelain/60 text-sm flex items-center gap-3"><MapPin size={16} className="text-brand-bronze/70 shrink-0" /> <span className="truncate">{v.address}</span></p>}
                  <p className="text-brand-porcelain/60 text-sm flex items-center gap-3"><Ruler size={16} className="text-brand-bronze/70" /> {v.totalAreaM2} m² totales · {calculateUsableArea(v.totalAreaM2, v.nonUsableAreaM2)} m² útiles</p>
                  <p className="text-brand-porcelain/60 text-sm flex items-center gap-3">
                    <Users size={16} className="text-brand-bronze/70" /> Aforo: <span className="text-white font-bold">{capacity} personas</span>
                    {v.capacityOverride ? <span className="text-[10px] text-brand-bronze">(definido por ti)</span> : null}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && <VenueModal onClose={() => setIsModalOpen(false)} onSaved={reload} venueToEdit={venueToEdit} />}
    </div>
  );
}
