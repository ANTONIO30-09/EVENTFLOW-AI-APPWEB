import { AlertTriangle } from "lucide-react";
import { VenueConfig } from "../types";
import { calculateMaxCapacity } from "../lib/eventCalculations";

interface Props {
  people: number;
  venue?: VenueConfig;
}

// Avisa cuando las personas (invitados + acompanantes) superan el aforo del salon.
export default function CapacityBanner({ people, venue }: Props) {
  if (!venue || !venue.totalAreaM2) return null;
  const max = calculateMaxCapacity(venue.totalAreaM2, venue.nonUsableAreaM2, venue.setupType);
  if (max <= 0 || people <= max) return null;

  const critical = people > max * 1.15;
  const style = critical
    ? "bg-red-500/10 border-red-500/30 text-red-400"
    : "bg-yellow-500/10 border-yellow-500/30 text-yellow-400";

  return (
    <div className={`flex gap-3 items-start rounded-2xl border px-5 py-4 text-sm ${style}`}>
      <AlertTriangle size={18} className="shrink-0 mt-0.5" />
      <p>
        <span className="font-bold">{critical ? "Hacinamiento probable" : "Posible hacinamiento"}:</span>{" "}
        hay {people} personas para una capacidad recomendada de {max} ({people - max} de más). Revisa el
        montaje o el área del salón.
      </p>
    </div>
  );
}
