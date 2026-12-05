"use client";

import { useState, useEffect, useCallback } from "react";
import { confirmAction } from "@/shared/lib/confirm";
import { EventItem } from "../types";
import { buildSeatingPlan } from "../lib/seatingPlan";
import { getSeatingTables, generateSeatingTables, SeatingTable } from "../services/seatingTableService";

export function useSeatingTables(eventId: string, items: EventItem[]) {
  const [tables, setTables] = useState<SeatingTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      await Promise.resolve();
      if (!isMounted) return;
      setLoading(true);
      try {
        const data = await getSeatingTables(eventId);
        if (isMounted) setTables(data);
      } catch (error) {
        console.error("Error cargando las mesas del evento:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => { isMounted = false; };
  }, [eventId, refresh]);

  const generate = useCallback(async () => {
    const plan = buildSeatingPlan(items);
    if (plan.tables.length === 0) {
      await confirmAction({
        title: "No se puede generar la distribución",
        message: plan.warning ?? "Agrega mesas a los ítems del evento primero.",
        confirmLabel: "Entendido",
      });
      return;
    }
    const replacing = tables.length > 0;
    const ok = await confirmAction({
      title: replacing ? "¿Reemplazar las mesas de este evento?" : "¿Generar las mesas de este evento?",
      message: `Se crearán ${plan.tables.length} mesas con ${plan.totalSeats} sillas repartidas entre ellas, listas para la distribución en la app móvil.${
        replacing ? " Esto reemplaza las mesas actuales; si ya habías aprobado una distribución, revísala de nuevo." : ""
      }`,
      confirmLabel: replacing ? "Reemplazar mesas" : "Generar mesas",
      danger: replacing,
    });
    if (!ok) return;
    setGenerating(true);
    try {
      await generateSeatingTables(eventId, plan.tables);
      setRefresh((p) => p + 1);
    } catch (error) {
      console.error("Error al generar las mesas:", error);
    } finally {
      setGenerating(false);
    }
  }, [eventId, items, tables.length]);

  return { tables, loading, generating, generate };
}
