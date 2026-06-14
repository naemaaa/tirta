// src/hooks/useLaporanList.js
import { useState, useEffect } from "react";
import { getLaporanRingkasan, getArusMasuk, getArusKeluar } from "../utils/api";

export function useLaporanList() {
  const [laporanList, setLaporanList] = useState([]);
  const [arusMasuk, setArusMasuk] = useState([]);
  const [arusKeluar, setArusKeluar] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resLaporan, resMasuk, resKeluar] = await Promise.all([
        getLaporanRingkasan(),
        getArusMasuk(),
        getArusKeluar(),
      ]);

      setLaporanList(resLaporan.data || []);
      setArusMasuk(resMasuk.data || []);
      setArusKeluar(resKeluar.data || []);
    } catch (err) {
      setError(err.message || "Gagal memuat data laporan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    laporanList,
    arusMasuk,
    arusKeluar,
    loading,
    error,
    refresh: fetchData,
  };
}
