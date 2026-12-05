"use client";

import { useState } from "react";
import { AlertTriangle, Check, ClipboardPaste, Copy, LucideIcon, X } from "lucide-react";
import { Guest } from "../types";
import { VenueConfig } from "@/features/events/types";
import CapacityBanner from "@/features/events/components/CapacityBanner";
import { parseGuestText, ParsedRow, RowStatus } from "../lib/parseGuests";
import { importGuests } from "../services/guestService";
import Modal from "@/shared/components/ui/Modal";
import Button from "@/shared/components/ui/Button";
import Notice from "@/shared/components/ui/Notice";
import StatusPill, { Tone } from "@/shared/components/ui/StatusPill";
import DataTable, { Cell, Row } from "@/shared/components/ui/DataTable";

interface Props {
  eventId: string;
  eventName: string;
  existing: Guest[];
  venue?: VenueConfig;
  onClose: () => void;
  onImported: () => void;
}

const STATUS: Record<RowStatus, { tone: Tone; label: string; icon: LucideIcon }> = {
  ok: { tone: "ok", label: "Listo", icon: Check },
  warning: { tone: "warn", label: "Revisar", icon: AlertTriangle },
  duplicate: { tone: "neutral", label: "Repetido", icon: Copy },
  error: { tone: "bad", label: "Error", icon: X },
};

const PLACEHOLDER = `Familia García:
Juan Pérez 70123456
María López - 71234567

Amigos del trabajo:
Carlos Ruiz, 68765432
3) Ana Torrez +591 72345678`;

export default function ImportGuestsModal({ eventId, eventName, existing, venue, onClose, onImported }: Props) {
  const [text, setText] = useState("");
  const [rows, setRows] = useState<ParsedRow[] | null>(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const importable = rows ? rows.filter((r) => r.status === "ok" || r.status === "warning") : [];
  const count = (status: RowStatus) => (rows ? rows.filter((r) => r.status === status).length : 0);

  const handleAnalyze = () => {
    setError(null);
    setRows(parseGuestText(text, existing));
  };

  const handleImport = async () => {
    if (importable.length === 0) return;
    setImporting(true);
    setError(null);
    try {
      await importGuests(
        eventId,
        importable.map((r) => ({ name: r.name, phone: r.phone, familyGroup: r.familyGroup }))
      );
      onImported();
      onClose();
    } catch (err) {
      console.error(err);
      setError("No se pudo importar. Algunos invitados pueden haberse guardado: revisa la lista antes de reintentar.");
      onImported();
    } finally {
      setImporting(false);
    }
  };

  return (
    <Modal
      title="Importar invitados"
      subtitle={eventName}
      icon={ClipboardPaste}
      onClose={onClose}
      width="max-w-3xl"
      footer={
        rows === null ? (
          <Button variant="primary" onClick={handleAnalyze} disabled={text.trim() === ""}>Revisar lista</Button>
        ) : (
          <>
            <Button onClick={() => setRows(null)} disabled={importing}>Editar texto</Button>
            <Button variant="primary" onClick={handleImport} loading={importing} disabled={importable.length === 0}>
              Importar {importable.length} {importable.length === 1 ? "invitado" : "invitados"}
            </Button>
          </>
        )
      }
    >
      {rows === null ? (
        <>
          <label htmlFor="import-text" className="mb-3 text-[15px] leading-relaxed text-soft">
            Pega el mensaje del cliente: un invitado por línea, con su nombre y su número. No importa el orden ni los símbolos.
            Para agruparlos (familia, amigos del trabajo, del colegio, etc.) escribe el nombre del grupo seguido de dos puntos antes de esa lista — así la distribución de mesas los sienta juntos.
          </label>
          <textarea id="import-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={PLACEHOLDER} rows={12} className="field resize-none leading-7!" />
        </>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-[15px] leading-relaxed text-soft">
            Se importan los listos y los que dicen &quot;Revisar&quot;, que podrás corregir después. Los repetidos y los que tienen error se omiten.
          </p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(STATUS) as RowStatus[]).filter((k) => count(k) > 0).map((k) => (
              <StatusPill key={k} tone={STATUS[k].tone} icon={STATUS[k].icon}>{STATUS[k].label}: {count(k)}</StatusPill>
            ))}
          </div>

          {error && <Notice tone="error">{error}</Notice>}
          <CapacityBanner venue={venue} people={existing.reduce((s, g) => s + 1 + (g.companions || 0), 0) + importable.length} />

          <div className="-mx-6 border-t border-line">
            <DataTable bare caption="Invitados encontrados en el texto" minWidth={680} columns={[{ label: "Línea" }, { label: "Nombre" }, { label: "Teléfono" }, { label: "Grupo" }, { label: "Estado" }]}>
              {rows.map((r) => {
                const status = STATUS[r.status];
                return (
                  <Row key={r.line}>
                    <Cell className="text-muted!">{r.line}</Cell>
                    <Cell strong={!!r.name}>{r.name || r.raw}</Cell>
                    <Cell>{r.phone || "Sin número"}</Cell>
                    <Cell className={r.familyGroup ? undefined : "text-muted!"}>{r.familyGroup || "—"}</Cell>
                    <Cell>
                      <StatusPill tone={status.tone} icon={status.icon}>{status.label}</StatusPill>
                      {r.note && r.note !== "Sin número" && <span className="mt-1 block text-xs text-muted">{r.note}</span>}
                    </Cell>
                  </Row>
                );
              })}
            </DataTable>
          </div>
        </div>
      )}
    </Modal>
  );
}
