// src/hooks/useStokCarryOver.js
import { useState, useEffect } from "react";
import { getStokAkhirTerakhir } from "../utils/api";

export function useStokCarryOver(idResponden, komoditas) {
  const [stokAwal, setStokAwal] = useState(0);
  const [isFirstSubmission, setIsFirstSubmission] = useState(true);
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState(null);

  useEffect(() => {
    if (!idResponden || !komoditas) {
      setStokAwal(0);
      setIsFirstSubmission(true);
      setWarning(null);
      return;
    }

    let active = true;
    const fetchStok = async () => {
      setLoading(true);
      setWarning(null);
      try {
        const res = await getStokAkhirTerakhir(idResponden, komoditas);
        if (active) {
          if (res.success && res.stok_akhir !== null && res.stok_akhir !== undefined && res.stok_akhir !== "") {
            const lastStok = Number(res.stok_akhir);
            setStokAwal(isNaN(lastStok) ? 0 : lastStok);
            setIsFirstSubmission(false);

            // Check if last submission was more than 14 days ago
            if (res.periode_akhir) {
              const lastDate = new Date(res.periode_akhir);
              const today = new Date();
              const diffTime = Math.abs(today - lastDate);
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              if (diffDays > 14) {
                setWarning(`Peringatan: Stok awal carry-over berasal dari laporan ${diffDays} hari yang lalu (> 2 minggu).`);
              }
            }
          } else {
            setStokAwal(0);
            setIsFirstSubmission(true);
          }
        }
      } catch (err) {
        if (active) {
          // Fallback to manual entry if request fails
          setStokAwal(0);
          setIsFirstSubmission(true);
          setWarning("Gagal memuat carry-over stok otomatis. Silakan isi stok awal secara manual.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchStok();
    return () => {
      active = false;
    };
  }, [idResponden, komoditas]);

  return { stokAwal, isFirstSubmission, loading, warning };
}
