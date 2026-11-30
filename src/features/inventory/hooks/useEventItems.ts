"use client";

import { useState, useEffect, useCallback } from "react";
import { EventItem } from "../types";
import { getEventItems, deleteEventItem } from "../services/eventItemService";

export function useEventItems(eventId: string) {
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      await Promise.resolve();
      if (!isMounted) return;
      setLoading(true);
      try {
        const data = await getEventItems(eventId);
        data.sort((a, b) => a.name.localeCompare(b.name));
        if (isMounted) setItems(data);
      } catch (error) {
        console.error("Error cargando ítems del evento:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => { isMounted = false; };
  }, [eventId, refresh]);

  const removeItem = useCallback(async (id?: string) => {
    if (!id) return;
    if (!window.confirm("¿Quitar este ítem del evento? Tu stock no cambia.")) return;
    try {
      await deleteEventItem(id);
      setRefresh((p) => p + 1);
    } catch (error) {
      console.error("Error al quitar ítem:", error);
    }
  }, []);

  return { items, loading, removeItem };
}
