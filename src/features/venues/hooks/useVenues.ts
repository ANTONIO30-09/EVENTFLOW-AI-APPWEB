"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/shared/lib/AuthContext";
import { Venue } from "../types";
import { getUserVenues, deleteVenue } from "../services/venueService";

export function useVenues() {
  const { user } = useAuth();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (!user) return;
      await Promise.resolve();
      if (!isMounted) return;
      setLoading(true);
      try {
        const data = await getUserVenues(user.uid);
        data.sort((a, b) => a.name.localeCompare(b.name));
        if (isMounted) setVenues(data);
      } catch (error) {
        console.error("Error cargando salones:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => { isMounted = false; };
  }, [user, refresh]);

  const reload = useCallback(() => setRefresh((p) => p + 1), []);

  const removeVenue = useCallback(async (id?: string) => {
    if (!id) return;
    const ok = window.confirm("¿Eliminar este salón? Los eventos que ya lo usan conservan sus medidas.");
    if (!ok) return;
    try {
      await deleteVenue(id);
      setRefresh((p) => p + 1);
    } catch (error) {
      console.error("Error al eliminar salón:", error);
    }
  }, []);

  return { venues, loading, reload, removeVenue };
}
