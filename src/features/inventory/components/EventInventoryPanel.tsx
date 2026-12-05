"use client";

import { AlertTriangle, Armchair, Check, ClipboardList, Sparkles, Trash2 } from "lucide-react";
import { useEventItems } from "../hooks/useEventItems";
import { useSeatingTables } from "../hooks/useSeatingTables";
import { findStockMatch } from "../lib/matchStock";
import { InventoryItem, CATEGORY_LABELS } from "../types";
import Button, { IconButton } from "@/shared/components/ui/Button";
import DataTable, { Cell, Row } from "@/shared/components/ui/DataTable";
import EmptyState, { LoadError } from "@/shared/components/ui/EmptyState";
import KpiCard, { KpiStrip } from "@/shared/components/ui/KpiCard";
import Loading from "@/shared/components/ui/Loading";
import StatusPill from "@/shared/components/ui/StatusPill";

const COLUMNS = [
  { label: "Ítem" },
  { label: "Categoría" },
  { label: "Necesito", align: "right" as const },
  { label: "En stock", align: "right" as const },
  { label: "Cobertura" },
  { label: "Reposición", align: "right" as const },
  { label: "Quitar", align: "right" as const },
];

interface Props {
  eventId: string;
  eventName: string;
  stock: InventoryItem[];
  onCalculate: () => void;
}

export default function EventInventoryPanel({ eventId, eventName, stock, onCalculate }: Props) {
  const { items, loading, error, reload, removeItem } = useEventItems(eventId);
  const { tables, loading: loadingTables, generating, generate } = useSeatingTables(eventId, items);

  const rows = items.map((e) => {
    const m = findStockMatch(stock, e.name);
    const have = m?.quantity ?? 0;
    return { ...e, m, have, missing: Math.max(0, e.qty - have) };
  });
  const units = rows.reduce((s, r) => s + r.qty, 0);
  const short = rows.filter((r) => r.missing > 0).length;

  if (loading) return <Loading label="Cargando los ítems del evento" />;
  if (error) return <LoadError what="los ítems del evento" onRetry={reload} />;
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Este evento aún no tiene ítems"
        description="Calcula lo que necesita según sus invitados y su montaje. Verás qué tienes en stock y qué te falta."
        action={<Button icon={Sparkles} onClick={onCalculate}>Calcular necesidades</Button>}
      />
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] text-soft">
          Lo que necesita <strong className="font-semibold text-brand-porcelain">{eventName}</strong>. Esta lista no modifica tu stock.
        </p>
        <Button icon={Sparkles} onClick={onCalculate}>Recalcular</Button>
      </div>

      <KpiStrip>
        <KpiCard label="Ítems cubiertos" value={`${rows.length - short} de ${rows.length}`} progress={{ value: rows.length - short, max: rows.length }} />
        <KpiCard label="Ítems con faltante" value={short} tone={short > 0 ? "bad" : "ok"} />
        <KpiCard label="Unidades necesarias" value={units} />
      </KpiStrip>

      <div className="glass flex flex-col gap-3 rounded-[24px] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-lg">Mesas para la distribución</h2>
          <p className="mt-1 text-sm text-soft">
            {loadingTables ? (
              "Revisando las mesas de este evento…"
            ) : tables.length > 0 ? (
              <>
                {tables.length} {tables.length === 1 ? "mesa generada" : "mesas generadas"}, con {tables.reduce((s, t) => s + t.capacity, 0)} sillas repartidas. Se usan en la app móvil para distribuir a los invitados.
              </>
            ) : (
              "Todavía no hay mesas para este evento. Se generan a partir de las mesas y sillas de esta lista."
            )}
          </p>
        </div>
        <Button icon={Armchair} onClick={generate} loading={generating} disabled={loadingTables}>
          {tables.length > 0 ? "Regenerar mesas" : "Generar mesas"}
        </Button>
      </div>

      <DataTable caption={`Ítems de ${eventName}`} minWidth={820} columns={COLUMNS}>
        {rows.map((r) => (
          <Row key={r.id}>
            <Cell strong>{r.name}</Cell>
            <Cell>{CATEGORY_LABELS[r.category]}</Cell>
            <Cell align="right" strong>{r.qty}</Cell>
            <Cell align="right">
              {r.have}
              {r.m && (r.m.lots.length > 1 || r.m.name !== r.name) && <span className="ml-auto block max-w-[140px] truncate text-xs text-muted">{r.m.lots.length > 1 ? `${r.m.lots.length} lotes` : r.m.name}</span>}
            </Cell>
            <Cell>
              {r.missing > 0 ? <StatusPill tone="bad" icon={AlertTriangle}>Faltan {r.missing}</StatusPill> : <StatusPill tone="ok" icon={Check}>Cubierto</StatusPill>}
            </Cell>
            <Cell align="right" className="whitespace-nowrap">Bs. {r.unitCostBs}</Cell>
            <Cell>
              <div className="-mr-2 flex justify-end">
                <IconButton icon={Trash2} danger label={`Quitar ${r.name} del evento`} onClick={() => removeItem(r.id)} />
              </div>
            </Cell>
          </Row>
        ))}
      </DataTable>
    </>
  );
}
