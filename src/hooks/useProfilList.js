// src/hooks/useProfilList.js
import { useState, useEffect, useCallback } from "react";
import { getProfilPB, getProfilProdusen } from "../utils/api";

export function useProfilList(tipe) {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfiles = useCallback(async () => {
    if (!tipe) return;
    setLoading(true);
    setError(null);
    try {
      const res = tipe === "PB" ? await getProfilPB() : await getProfilProdusen();
      const rawList = res.data || [];
      // Filter out deleted profiles
      const filtered = rawList.filter((p) => p.is_deleted !== true && p.is_deleted !== "TRUE");
      setProfiles(filtered);
    } catch (err) {
      setError(err.message || "Gagal mengambil data profil");
    } finally {
      setLoading(false);
    }
  }, [tipe]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  return { profiles, loading, error, refresh: fetchProfiles };
}
