// src/pages/FormBPage.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useProfilList } from "../hooks/useProfilList";
import { useStokCarryOver } from "../hooks/useStokCarryOver";
import { submitLaporan } from "../utils/api";
import { validateAll, required, isNumber, isPositive } from "../utils/validation";

import FormSection from "../components/form/FormSection";
import ArusMasukRow from "../components/form/ArusMasukRow";
import ArusKeluarRow from "../components/form/ArusKeluarRow";
import StokAwalField from "../components/form/StokAwalField";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Textarea from "../components/ui/Textarea";
import Button from "../components/ui/Button";
import Toast from "../components/ui/Toast";
import Modal from "../components/ui/Modal";

import {
  PERUBAHAN_LIST,
  STATUS_STOK_LIST,
  KONDISI_LIST,
  PENYEBAB_PERUBAHAN_PB_LIST,
  PENYEBAB_SUSUT_LIST,
  KENDALA_DISTRIBUSI_LIST,
  KENDALA_PRODUKSI_LIST,
  INPUT_PRODUKSI_LIST,
} from "../constants/options";

// ─── Initial state per tipe ──────────────────────────────────────────────────

const INIT_B_PB = {
  id_responden: "",
  nama_responden: "",
  kab_kota_responden: "",
  periode_mulai: "",
  periode_akhir: "",
  komoditas: "",
  satuan: "",
  stok_awal: "",
  stok_cukup_hari: "",
  harga_beli: "",
  harga_jual: "",
  perubahan_vol_masuk: "",
  perubahan_vol_keluar: "",
  perubahan_stok: "",
  perubahan_harga_beli: "",
  perubahan_harga_jual: "",
  penyebab_perubahan: [],
  susut_volume: 0,
  penyebab_susut: "",
  ada_kendala_distribusi: false,
  kendala_distribusi: "",
  status_stok: "",
  kondisi_pasokan: "",
  kondisi_permintaan: "",
  ada_kejadian_khusus: false,
  kejadian_khusus: "",
  dampak_kejadian: "",
  catatan_enumerator: "",
  arus_masuk: [
    { daerah_asal: "", jenis_pemasok: "", volume: "", harga_beli: "", keterangan: "" }
  ],
  arus_keluar: [
    { daerah_tujuan: "", jenis_pembeli: "", volume: "", harga_jual: "", keluar_diy: false, keterangan: "" }
  ]
};

const INIT_B_PRODUSEN = {
  id_responden: "",
  nama_responden: "",
  kab_kota_responden: "",
  periode_mulai: "",
  periode_akhir: "",
  komoditas: "",
  satuan: "",
  stok_awal: "",
  stok_cukup_hari: "",
  harga_jual: "",
  perubahan_vol_masuk: "",
  perubahan_vol_keluar: "",
  perubahan_stok: "",
  perubahan_harga_jual: "",
  penyebab_perubahan: [],
  susut_volume: 0,
  penyebab_susut: "",
  ada_kendala_distribusi: false,
  kendala_distribusi: "",
  ada_kendala_produksi: false,
  kendala_produksi: "",
  biaya_produksi_naik: false,
  input_naik: "",
  status_stok: "",
  kondisi_pasokan: "",
  kondisi_permintaan: "",
  ada_kejadian_khusus: false,
  kejadian_khusus: "",
  dampak_kejadian: "",
  catatan_enumerator: "",
  arus_masuk: [
    { daerah_asal: "", jenis_pemasok: "", volume: "", harga_beli: "", keterangan: "" }
  ],
  arus_keluar: [
    { daerah_tujuan: "", jenis_pembeli: "", volume: "", harga_jual: "", keluar_diy: false, keterangan: "" }
  ]
};

export default function FormBPage({ tipe = "PB" }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isPB = tipe === "PB";

  const { profiles, loading: loadingProfiles } = useProfilList(tipe);
  const [selectedProfil, setSelectedProfil] = useState(null);
  const [values, setValues] = useState(isPB ? INIT_B_PB : INIT_B_PRODUSEN);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(false);

  // Load Carry Over Stock Hook
  const {
    stokAwal: carryOverStok,
    isFirstSubmission,
    loading: loadingStokCarryOver,
    warning: stokWarning,
  } = useStokCarryOver(selectedProfil?.row_id, selectedProfil?.komoditas_utama || selectedProfil?.tipe_komoditas);

  // Sync carry-over stock when retrieved
  useEffect(() => {
    if (selectedProfil) {
      setValues((v) => ({ ...v, stok_awal: carryOverStok }));
      setErrors((e) => ({ ...e, stok_awal: null }));
    }
  }, [carryOverStok, selectedProfil]);

  // Show Toast warning if carry-over date is older than 2 weeks
  useEffect(() => {
    if (stokWarning) {
      setToast({ message: stokWarning, type: "warning" });
    }
  }, [stokWarning]);

  const set = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: null }));
  };

  const handleProfilChange = (e) => {
    const rowId = e.target.value;
    const profile = profiles.find((p) => p.row_id === rowId);
    setSelectedProfil(profile);

    if (profile) {
      const unit = profile.satuan_utama || "kg";
      setValues((v) => ({
        ...v,
        id_responden: rowId,
        nama_responden: isPB ? profile.nama_usaha : profile.nama_produsen,
        kab_kota_responden: profile.kab_kota,
        komoditas: isPB ? profile.komoditas_utama : profile.tipe_komoditas,
        satuan: unit,
        arus_masuk: v.arus_masuk.map((row) => ({ ...row, satuan: unit })),
        arus_keluar: v.arus_keluar.map((row) => ({ ...row, satuan: unit, keluar_diy: false })),
      }));
    } else {
      setValues((v) => ({
        ...v,
        id_responden: "",
        nama_responden: "",
        kab_kota_responden: "",
        komoditas: "",
        satuan: "",
      }));
    }
    setErrors((e) => ({ ...e, id_responden: null }));
  };

  // Dynamic row helper functions
  const updateArusMasuk = (idx, updatedRow) => {
    setValues((v) => {
      const arr = [...v.arus_masuk];
      arr[idx] = updatedRow;
      return { ...v, arus_masuk: arr };
    });
    if (errors.arus_masuk) {
      setErrors((e) => ({ ...e, arus_masuk: null }));
    }
  };

  const addArusMasukRow = () => {
    setValues((v) => ({
      ...v,
      arus_masuk: [
        ...v.arus_masuk,
        {
          daerah_asal: "",
          jenis_pemasok: "",
          volume: "",
          satuan: values.satuan || "satuan",
          harga_beli: "",
          keterangan: "",
        },
      ],
    }));
  };

  const removeArusMasukRow = (idx) => {
    if (values.arus_masuk.length <= 1) return;
    setValues((v) => ({
      ...v,
      arus_masuk: v.arus_masuk.filter((_, i) => i !== idx),
    }));
  };

  const updateArusKeluar = (idx, updatedRow) => {
    setValues((v) => {
      const arr = [...v.arus_keluar];
      arr[idx] = updatedRow;
      return { ...v, arus_keluar: arr };
    });
    if (errors.arus_keluar) {
      setErrors((e) => ({ ...e, arus_keluar: null }));
    }
  };

  const addArusKeluarRow = () => {
    setValues((v) => ({
      ...v,
      arus_keluar: [
        ...v.arus_keluar,
        {
          daerah_tujuan: "",
          jenis_pembeli: "",
          volume: "",
          satuan: values.satuan || "satuan",
          harga_jual: "",
          keluar_diy: false,
          keterangan: "",
        },
      ],
    }));
  };

  const removeArusKeluarRow = (idx) => {
    if (values.arus_keluar.length <= 1) return;
    setValues((v) => ({
      ...v,
      arus_keluar: v.arus_keluar.filter((_, i) => i !== idx),
    }));
  };

  const handlePenyebabChange = (opt, checked) => {
    setValues((v) => {
      const list = v.penyebab_perubahan || [];
      if (checked) {
        return { ...v, penyebab_perubahan: [...list, opt] };
      } else {
        return { ...v, penyebab_perubahan: list.filter((item) => item !== opt) };
      }
    });
  };

  // Real-time calculated fields
  const vol_masuk = values.arus_masuk.reduce((sum, row) => sum + (Number(row.volume) || 0), 0);
  const vol_keluar = values.arus_keluar.reduce((sum, row) => sum + (Number(row.volume) || 0), 0);
  const susut_volume = Number(values.susut_volume) || 0;
  const susut_persen = vol_masuk > 0 ? Number(((susut_volume / vol_masuk) * 100).toFixed(2)) : 0;
  const stok_awal = Number(values.stok_awal) || 0;
  const stok_akhir = Number((stok_awal + vol_masuk - vol_keluar - susut_volume).toFixed(4));

  // Carry Out Keluar DIY calculations from dynamic rows
  const keluarDiyRows = values.arus_keluar.filter((row) => row.keluar_diy === true || row.keluar_diy === "true");
  const vol_keluar_diy = keluarDiyRows.reduce((sum, row) => sum + (Number(row.volume) || 0), 0);
  const tujuan_keluar_diy = keluarDiyRows.map((row) => row.daerah_tujuan).filter(Boolean).join(", ");
  const ada_keluar_diy = vol_keluar_diy > 0;

  const handleSubmit = () => {
    const errs = {};
    let hasError = false;

    // Standard Field validations
    if (!values.id_responden) { errs.id_responden = "Responden harus dipilih"; hasError = true; }
    if (!values.periode_mulai) { errs.periode_mulai = "Tanggal mulai wajib diisi"; hasError = true; }
    if (!values.periode_akhir) {
      errs.periode_akhir = "Tanggal akhir wajib diisi";
      hasError = true;
    } else if (values.periode_mulai) {
      const start = new Date(values.periode_mulai);
      const end = new Date(values.periode_akhir);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (end < start) {
        errs.periode_akhir = "Tanggal akhir harus setelah tanggal mulai";
        hasError = true;
      } else if (end > today) {
        errs.periode_akhir = "Tanggal akhir tidak boleh di masa depan";
        hasError = true;
      }
    }

    if (values.stok_awal === "" || isNaN(values.stok_awal)) {
      errs.stok_awal = "Stok awal wajib diisi";
      hasError = true;
    } else if (Number(values.stok_awal) < 0) {
      errs.stok_awal = "Tidak boleh negatif";
      hasError = true;
    }

    if (values.susut_volume === "" || isNaN(values.susut_volume)) {
      errs.susut_volume = "Susut volume wajib diisi";
      hasError = true;
    } else if (Number(values.susut_volume) < 0) {
      errs.susut_volume = "Tidak boleh negatif";
      hasError = true;
    } else if (Number(values.susut_volume) > 0 && !values.penyebab_susut) {
      errs.penyebab_susut = "Penyebab susut wajib dipilih jika ada penyusutan";
      hasError = true;
    }

    if (values.stok_cukup_hari === "" || isNaN(values.stok_cukup_hari)) {
      errs.stok_cukup_hari = "Stok cukup hari wajib diisi";
      hasError = true;
    } else if (Number(values.stok_cukup_hari) < 0) {
      errs.stok_cukup_hari = "Tidak boleh negatif";
      hasError = true;
    }

    if (isPB) {
      if (values.harga_beli === "" || isNaN(values.harga_beli)) {
        errs.harga_beli = "Harga beli wajib diisi";
        hasError = true;
      } else if (Number(values.harga_beli) < 0) {
        errs.harga_beli = "Tidak boleh negatif";
        hasError = true;
      }
      if (!values.perubahan_harga_beli) { errs.perubahan_harga_beli = "Perubahan harga beli wajib dipilih"; hasError = true; }
    }

    if (values.harga_jual === "" || isNaN(values.harga_jual)) {
      errs.harga_jual = "Harga jual wajib diisi";
      hasError = true;
    } else if (Number(values.harga_jual) < 0) {
      errs.harga_jual = "Tidak boleh negatif";
      hasError = true;
    }

    if (!values.status_stok) { errs.status_stok = "Status stok wajib dipilih"; hasError = true; }
    if (!values.kondisi_pasokan) { errs.kondisi_pasokan = "Kondisi pasokan wajib dipilih"; hasError = true; }
    if (!values.kondisi_permintaan) { errs.kondisi_permintaan = "Kondisi permintaan wajib dipilih"; hasError = true; }

    if (!values.perubahan_vol_masuk) { errs.perubahan_vol_masuk = "Perubahan volume masuk wajib dipilih"; hasError = true; }
    if (!values.perubahan_vol_keluar) { errs.perubahan_vol_keluar = "Perubahan volume keluar wajib dipilih"; hasError = true; }
    if (!values.perubahan_stok) { errs.perubahan_stok = "Perubahan stok wajib dipilih"; hasError = true; }
    if (!values.perubahan_harga_jual) { errs.perubahan_harga_jual = "Perubahan harga jual wajib dipilih"; hasError = true; }

    // Conditional field validations
    if (values.ada_kendala_distribusi && !values.kendala_distribusi) {
      errs.kendala_distribusi = "Kendala distribusi wajib dipilih";
      hasError = true;
    }
    if (!isPB) {
      if (values.ada_kendala_produksi && !values.kendala_produksi) {
        errs.kendala_produksi = "Kendala produksi wajib dipilih";
        hasError = true;
      }
      if (values.biaya_produksi_naik && !values.input_naik) {
        errs.input_naik = "Input produksi yang naik wajib dipilih";
        hasError = true;
      }
    }
    if (values.ada_kejadian_khusus) {
      if (!values.kejadian_khusus || !values.kejadian_khusus.trim()) {
        errs.kejadian_khusus = "Kejadian khusus wajib diisi";
        hasError = true;
      }
      if (!values.dampak_kejadian) {
        errs.dampak_kejadian = "Dampak kejadian wajib dipilih";
        hasError = true;
      }
    }

    // Dynamic Row Validations: Arus Masuk
    const incomingErrs = [];
    let incomingHasError = false;
    values.arus_masuk.forEach((row, idx) => {
      const rErr = {};
      if (!row.daerah_asal || !row.daerah_asal.trim()) { rErr.daerah_asal = "Wajib diisi"; incomingHasError = true; }
      if (!row.jenis_pemasok) { rErr.jenis_pemasok = "Wajib dipilih"; incomingHasError = true; }
      if (row.volume === "" || isNaN(row.volume)) { rErr.volume = "Harus angka"; incomingHasError = true; }
      else if (Number(row.volume) <= 0) { rErr.volume = "Harus > 0"; incomingHasError = true; }
      if (row.harga_beli === "" || isNaN(row.harga_beli)) { rErr.harga_beli = "Harus angka"; incomingHasError = true; }
      else if (Number(row.harga_beli) < 0) { rErr.harga_beli = "Tidak boleh negatif"; incomingHasError = true; }

      incomingErrs.push(rErr);
    });
    if (incomingHasError) {
      errs.arus_masuk = incomingErrs;
      hasError = true;
    }

    // Dynamic Row Validations: Arus Keluar
    const outgoingErrs = [];
    let outgoingHasError = false;
    values.arus_keluar.forEach((row, idx) => {
      const rErr = {};
      if (!row.daerah_tujuan || !row.daerah_tujuan.trim()) { rErr.daerah_tujuan = "Wajib diisi"; outgoingHasError = true; }
      if (!row.jenis_pembeli) { rErr.jenis_pembeli = "Wajib dipilih"; outgoingHasError = true; }
      if (row.volume === "" || isNaN(row.volume)) { rErr.volume = "Harus angka"; outgoingHasError = true; }
      else if (Number(row.volume) <= 0) { rErr.volume = "Harus > 0"; incomingHasError = true; }
      if (row.harga_jual === "" || isNaN(row.harga_jual)) { rErr.harga_jual = "Harus angka"; outgoingHasError = true; }
      else if (Number(row.harga_jual) < 0) { rErr.harga_jual = "Tidak boleh negatif"; outgoingHasError = true; }

      outgoingErrs.push(rErr);
    });
    if (outgoingHasError) {
      errs.arus_keluar = outgoingErrs;
      hasError = true;
    }

    // Stok Akhir Validation (cannot be negative)
    if (stok_akhir < 0) {
      errs.stok_akhir = `Stok akhir tidak boleh negatif (${stok_akhir}). Silakan kurangi volume keluar/susut atau sesuaikan stok awal.`;
      hasError = true;
    }

    setErrors(errs);

    if (hasError) {
      setToast({ message: "Ada field yang belum terisi dengan benar atau stok akhir negatif.", type: "error" });
      setTimeout(() => {
        document.querySelector("[data-error]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
      return;
    }

    setConfirm(true);
  };

  const handleConfirm = async () => {
    setConfirm(false);
    setLoading(true);
    try {
      // Build output payload
      const payload = {
        tipe_responden: tipe,
        id_responden: values.id_responden,
        nama_responden: values.nama_responden,
        kab_kota_responden: values.kab_kota_responden,
        submitted_by: user.email,
        periode_mulai: values.periode_mulai,
        periode_akhir: values.periode_akhir,
        komoditas: values.komoditas,
        satuan: values.satuan,
        stok_awal: Number(values.stok_awal),
        vol_masuk: vol_masuk,
        vol_keluar: vol_keluar,
        stok_akhir: stok_akhir,
        stok_cukup_hari: Number(values.stok_cukup_hari),
        harga_beli: isPB ? Number(values.harga_beli) : "",
        harga_jual: Number(values.harga_jual),
        perubahan_vol_masuk: values.perubahan_vol_masuk,
        perubahan_vol_keluar: values.perubahan_vol_keluar,
        perubahan_stok: values.perubahan_stok,
        perubahan_harga_beli: isPB ? values.perubahan_harga_beli : "",
        perubahan_harga_jual: values.perubahan_harga_jual,
        penyebab_perubahan: values.penyebab_perubahan,
        susut_volume: susut_volume,
        susut_persen: susut_persen,
        penyebab_susut: susut_volume > 0 ? values.penyebab_susut : "",
        ada_keluar_diy: ada_keluar_diy,
        vol_keluar_diy: vol_keluar_diy || "",
        tujuan_keluar_diy: tujuan_keluar_diy || "",
        ada_kendala_distribusi: values.ada_kendala_distribusi,
        kendala_distribusi: values.ada_kendala_distribusi ? values.kendala_distribusi : "",
        ada_kendala_produksi: !isPB ? values.ada_kendala_produksi : false,
        kendala_produksi: !isPB && values.ada_kendala_produksi ? values.kendala_produksi : "",
        biaya_produksi_naik: !isPB ? values.biaya_produksi_naik : false,
        input_naik: !isPB && values.biaya_produksi_naik ? values.input_naik : "",
        status_stok: values.status_stok,
        kondisi_pasokan: values.kondisi_pasokan,
        kondisi_permintaan: values.kondisi_permintaan,
        ada_kejadian_khusus: values.ada_kejadian_khusus,
        kejadian_khusus: values.ada_kejadian_khusus ? values.kejadian_khusus : "",
        dampak_kejadian: values.ada_kejadian_khusus ? values.dampak_kejadian : "",
        catatan_enumerator: values.catatan_enumerator,
        status_validasi: "Lengkap",
        arus_masuk: values.arus_masuk.map((row) => ({
          daerah_asal: row.daerah_asal,
          jenis_pemasok: row.jenis_pemasok,
          volume: Number(row.volume),
          satuan: values.satuan,
          harga_beli: Number(row.harga_beli),
          keterangan: row.keterangan || "",
        })),
        arus_keluar: values.arus_keluar.map((row) => ({
          daerah_tujuan: row.daerah_tujuan,
          jenis_pembeli: row.jenis_pembeli,
          volume: Number(row.volume),
          satuan: values.satuan,
          harga_jual: Number(row.harga_jual),
          keluar_diy: row.keluar_diy === true || row.keluar_diy === "true",
          keterangan: row.keterangan || "",
        })),
      };

      await submitLaporan(payload);
      setToast({ message: "Laporan mingguan berhasil disimpan!", type: "success" });
      setTimeout(() => navigate("/riwayat"), 1500);
    } catch (err) {
      setToast({ message: `Gagal menyimpan: ${err.message}`, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const f = (field) => ({
    value: values[field] ?? "",
    error: errors[field] ?? null,
    onChange: (e) => set(field, e.target.value),
    ...(errors[field] ? { "data-error": true } : {}),
  });

  const profileOptions = profiles.map((p) => ({
    value: p.row_id,
    label: isPB
      ? `${p.nama_usaha} (${p.komoditas_utama} - ${p.kab_kota})`
      : `${p.nama_produsen} (${p.tipe_komoditas} - ${p.kab_kota})`,
  }));

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Loading Overlay saat menyimpan */}
      {loading && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-6 shadow-xl flex flex-col items-center gap-3 text-center max-w-xs border border-gray-150">
            <svg className="animate-spin w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <div>
              <p className="text-sm font-bold text-gray-800">Sedang Menyimpan Data</p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Jangan tutup halaman ini. Laporan sedang dikirim ke Google Sheets...
              </p>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-400 hover:text-gray-600 flex items-center gap-1 shrink-0 text-sm font-medium transition"
          >
            <span className="text-lg">←</span>
            <span className="hidden sm:inline">Kembali</span>
          </button>
          <div>
            <h1 className="text-base font-semibold text-gray-800">
              Bagian B — Laporan Mingguan {isPB ? "Pedagang Besar" : "Produsen"}
            </h1>
            <p className="text-xs text-gray-500">Pilih responden untuk mengisi detail laporan</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col gap-5">
        {/* B1 — Profil & Periode */}
        <FormSection title="B1. Identitas Responden & Periode Laporan">
          <div className="md:col-span-2">
            {loadingProfiles ? (
              <div className="text-sm text-gray-500">Memuat profil responden...</div>
            ) : (
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Pilih Responden <span className="text-red-500">*</span>
                </label>
                <select
                  className={`border rounded-lg px-3 py-2 text-sm outline-none transition bg-white
                    focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                    ${errors.id_responden ? "border-red-400 bg-red-50" : "border-gray-300"}`}
                  value={values.id_responden}
                  onChange={handleProfilChange}
                  {...(errors.id_responden ? { "data-error": true } : {})}
                >
                  <option value="">Pilih Profil Responden...</option>
                  {profileOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.id_responden && (
                  <p className="text-xs text-red-500">{errors.id_responden}</p>
                )}
              </div>
            )}
          </div>

          {selectedProfil && (
            <div className="md:col-span-2 p-3.5 bg-blue-50 rounded-xl border border-blue-150 flex flex-col gap-1.5">
              <div className="grid grid-cols-2 text-xs">
                <div>
                  <span className="font-semibold text-blue-800 block">Komoditas Utama</span>
                  <span className="text-blue-900 font-medium">
                    {selectedProfil.komoditas_utama || selectedProfil.tipe_komoditas}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-blue-800 block">Satuan</span>
                  <span className="text-blue-900 font-medium">
                    {selectedProfil.satuan_utama}
                  </span>
                </div>
              </div>
            </div>
          )}

          <Input label="Periode Mulai" required type="date" {...f("periode_mulai")} />
          <Input label="Periode Akhir" required type="date" {...f("periode_akhir")} />
        </FormSection>

        {selectedProfil ? (
          <>
            {/* B2 — Arus Masuk (Dynamic) */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-semibold text-gray-800">
                    B2. Aliran Pasokan Masuk (Arus Masuk)
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Masukkan dari mana saja pasokan masuk minggu ini
                  </p>
                </div>
                <Button type="button" variant="ghost" onClick={addArusMasukRow} className="text-xs">
                  + Tambah Pasokan
                </Button>
              </div>
              <div className="p-6 flex flex-col gap-4">
                {values.arus_masuk.map((row, idx) => (
                  <ArusMasukRow
                    key={idx}
                    index={idx}
                    row={row}
                    errors={errors.arus_masuk?.[idx] || {}}
                    onChange={updateArusMasuk}
                    onDelete={removeArusMasukRow}
                    showDelete={values.arus_masuk.length > 1}
                    satuan={values.satuan}
                  />
                ))}
                {errors.arus_masuk && typeof errors.arus_masuk === "string" && (
                  <p className="text-xs text-red-500 font-medium">{errors.arus_masuk}</p>
                )}
              </div>
            </div>

            {/* B3 — Arus Keluar (Dynamic) */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-semibold text-gray-800">
                    B3. Aliran Penjualan / Distribusi Keluar (Arus Keluar)
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Masukkan ke mana saja distribusi/penjualan dilakukan minggu ini
                  </p>
                </div>
                <Button type="button" variant="ghost" onClick={addArusKeluarRow} className="text-xs">
                  + Tambah Distribusi
                </Button>
              </div>
              <div className="p-6 flex flex-col gap-4">
                {values.arus_keluar.map((row, idx) => (
                  <ArusKeluarRow
                    key={idx}
                    index={idx}
                    row={row}
                    errors={errors.arus_keluar?.[idx] || {}}
                    onChange={updateArusKeluar}
                    onDelete={removeArusKeluarRow}
                    showDelete={values.arus_keluar.length > 1}
                    satuan={values.satuan}
                    tipe={tipe}
                  />
                ))}
                {errors.arus_keluar && typeof errors.arus_keluar === "string" && (
                  <p className="text-xs text-red-500 font-medium">{errors.arus_keluar}</p>
                )}
              </div>
            </div>

            {/* B4 — Ringkasan Ketersediaan & Stok */}
            <FormSection title="B4. Ringkasan Ketersediaan, Stok, & Harga">
              <StokAwalField
                value={values.stok_awal}
                error={errors.stok_awal}
                isFirstSubmission={isFirstSubmission}
                loadingCarryOver={loadingStokCarryOver}
                onChange={(e) => set("stok_awal", e.target.value)}
                satuan={values.satuan}
              />

              {/* Volume Masuk - Calculated */}
              <Input
                label={isPB ? "Total Volume Masuk" : "Total Volume Produksi"}
                disabled
                suffix={values.satuan}
                value={vol_masuk}
                hint="Total penjumlahan dari Arus Masuk"
              />

              {/* Volume Keluar - Calculated */}
              <Input
                label={isPB ? "Total Volume Keluar" : "Total Volume Terjual"}
                disabled
                suffix={values.satuan}
                value={vol_keluar}
                hint="Total penjumlahan dari Arus Keluar"
              />

              {/* Susut Volume */}
              <Input
                label="Susut Volume"
                required
                type="number"
                min="0"
                step="any"
                suffix={values.satuan}
                {...f("susut_volume")}
              />

              {/* Susut Persen - Calculated */}
              <Input
                label="Persentase Susut"
                disabled
                suffix="%"
                value={susut_persen}
                hint="Formula: (Susut / Vol Masuk) × 100"
              />

              {/* Penyebab Susut - Conditional */}
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Penyebab Susut {susut_volume > 0 && <span className="text-red-500">*</span>}
                </label>
                <select
                  disabled={susut_volume <= 0}
                  className={`border rounded-lg px-3 py-2 text-sm outline-none transition bg-white
                    focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                    ${errors.penyebab_susut ? "border-red-400 bg-red-50" : "border-gray-300"}
                    ${susut_volume <= 0 ? "bg-gray-100 cursor-not-allowed" : ""}`}
                  value={values.penyebab_susut}
                  onChange={(e) => set("penyebab_susut", e.target.value)}
                  {...(errors.penyebab_susut ? { "data-error": true } : {})}
                >
                  <option value="">Pilih Penyebab...</option>
                  {PENYEBAB_SUSUT_LIST.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {errors.penyebab_susut && (
                  <p className="text-xs text-red-500">{errors.penyebab_susut}</p>
                )}
              </div>

              {/* Stok Akhir - Calculated & Critical Validation */}
              <div className="md:col-span-2">
                <Input
                  label="Calculated Stok Akhir"
                  disabled
                  suffix={values.satuan}
                  value={stok_akhir}
                  error={errors.stok_akhir}
                  hint="Formula: Awal + Masuk - Keluar - Susut"
                  className={errors.stok_akhir ? "text-red-700 font-bold" : "text-gray-800 font-semibold"}
                />
              </div>

              {/* Stok Cukup Hari */}
              <Input
                label="Estimasi Stok Cukup (Hari)"
                required
                type="number"
                min="0"
                placeholder="cth: 5"
                {...f("stok_cukup_hari")}
              />

              {/* Keluar DIY Summary - Information Only */}
              <div className="md:col-span-2 p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs flex flex-col gap-1">
                <span className="font-semibold text-gray-700">Distribusi Keluar DIY (Kalkulasi Otomatis)</span>
                <div>
                  <span className="text-gray-500">Ada Kiriman Keluar DIY: </span>
                  <span className="font-semibold text-gray-700">{ada_keluar_diy ? "Ya" : "Tidak"}</span>
                </div>
                {ada_keluar_diy && (
                  <>
                    <div>
                      <span className="text-gray-500">Volume Keluar DIY: </span>
                      <span className="font-semibold text-gray-700">{vol_keluar_diy} {values.satuan}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Tujuan Keluar DIY: </span>
                      <span className="font-semibold text-gray-700">{tujuan_keluar_diy}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Harga Beli - PB Only */}
              {isPB && (
                <Input
                  label="Harga Beli Mingguan Terbesar (Rp)"
                  required
                  type="number"
                  min="0"
                  placeholder="cth: 12500"
                  {...f("harga_beli")}
                />
              )}

              {/* Harga Jual */}
              <Input
                label="Harga Jual Mingguan Terbesar (Rp)"
                required
                type="number"
                min="0"
                placeholder="cth: 13500"
                {...f("harga_jual")}
              />
            </FormSection>

            {/* B5 — Kondisi Pasar & Perubahan */}
            <FormSection title="B5. Kondisi Pasar & Indikator Perubahan">
              <Select label="Status Stok" required options={STATUS_STOK_LIST} {...f("status_stok")} />
              <Select label="Kondisi Pasokan" required options={KONDISI_LIST} {...f("kondisi_pasokan")} />
              <Select label="Kondisi Permintaan" required options={KONDISI_LIST} {...f("kondisi_permintaan")} />

              {/* Space divider */}
              <div className="hidden md:block"></div>

              <Select label="Perubahan Volume Masuk/Produksi" required options={PERUBAHAN_LIST} {...f("perubahan_vol_masuk")} />
              <Select label="Perubahan Volume Keluar/Terjual" required options={PERUBAHAN_LIST} {...f("perubahan_vol_keluar")} />
              <Select label="Perubahan Stok" required options={PERUBAHAN_LIST} {...f("perubahan_stok")} />
              {isPB && (
                <Select label="Perubahan Harga Beli" required options={PERUBAHAN_LIST} {...f("perubahan_harga_beli")} />
              )}
              <Select label="Perubahan Harga Jual" required options={PERUBAHAN_LIST} {...f("perubahan_harga_jual")} />

              {/* Penyebab Perubahan - Checkbox Grid */}
              <div className="md:col-span-2 flex flex-col gap-2 mt-2">
                <label className="text-sm font-semibold text-gray-700">
                  Penyebab Perubahan (Multi-pilih)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl">
                  {PENYEBAB_PERUBAHAN_PB_LIST.map((opt) => (
                    <label key={opt} className="flex items-center gap-2 text-xs font-medium text-gray-700 select-none cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300"
                        checked={values.penyebab_perubahan.includes(opt)}
                        onChange={(e) => handlePenyebabChange(opt, e.target.checked)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            </FormSection>

            {/* B6 — Kendala & Kejadian Khusus */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-800">
                  B6. Kendala & Kejadian Khusus
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Isi kendala distribusi, produksi, atau kejadian luar biasa lainnya
                </p>
              </div>

              <div className="p-6 flex flex-col gap-5">
                {/* Kendala Distribusi */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2 select-none cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300"
                      checked={values.ada_kendala_distribusi}
                      onChange={(e) => set("ada_kendala_distribusi", e.target.checked)}
                    />
                    <span>Ada kendala distribusi?</span>
                  </label>
                  {values.ada_kendala_distribusi && (
                    <div className="pl-6 pt-1">
                      <Select
                        label="Pilih Kendala Distribusi"
                        required
                        options={KENDALA_DISTRIBUSI_LIST}
                        {...f("kendala_distribusi")}
                      />
                    </div>
                  )}
                </div>

                {/* Produsen Only: Kendala Produksi & Biaya Produksi */}
                {!isPB && (
                  <>
                    <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
                      <label className="text-sm font-medium text-gray-700 flex items-center gap-2 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300"
                          checked={values.ada_kendala_produksi}
                          onChange={(e) => set("ada_kendala_produksi", e.target.checked)}
                        />
                        <span>Ada kendala produksi?</span>
                      </label>
                      {values.ada_kendala_produksi && (
                        <div className="pl-6 pt-1">
                          <Select
                            label="Pilih Kendala Produksi"
                            required
                            options={KENDALA_PRODUKSI_LIST}
                            {...f("kendala_produksi")}
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
                      <label className="text-sm font-medium text-gray-700 flex items-center gap-2 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300"
                          checked={values.biaya_produksi_naik}
                          onChange={(e) => set("biaya_produksi_naik", e.target.checked)}
                        />
                        <span>Biaya produksi naik?</span>
                      </label>
                      {values.biaya_produksi_naik && (
                        <div className="pl-6 pt-1">
                          <Select
                            label="Input Produksi yang Mengalami Kenaikan Harga"
                            required
                            options={INPUT_PRODUKSI_LIST}
                            {...f("input_naik")}
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* Kejadian Khusus */}
                <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2 select-none cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300"
                      checked={values.ada_kejadian_khusus}
                      onChange={(e) => set("ada_kejadian_khusus", e.target.checked)}
                    />
                    <span>Ada kejadian khusus (seperti cuaca ekstrem, festival keagamaan, penimbunan, dll)?</span>
                  </label>
                  {values.ada_kejadian_khusus && (
                    <div className="pl-6 pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Deskripsi Kejadian Khusus"
                        required
                        placeholder="cth: Gagal panen karena banjir bandang"
                        {...f("kejadian_khusus")}
                      />
                      <Select
                        label="Dampak Kejadian Khusus"
                        required
                        options={KONDISI_LIST}
                        placeholder="Pilih Dampak..."
                        {...f("dampak_kejadian")}
                      />
                    </div>
                  )}
                </div>

                {/* Catatan Enumerator */}
                <div className="border-t border-gray-100 pt-4">
                  <Textarea
                    label="Catatan Tambahan Enumerator (Opsional)"
                    placeholder="Tulis informasi tambahan atau klarifikasi lapangan di sini..."
                    value={values.catatan_enumerator}
                    onChange={(e) => set("catatan_enumerator", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-between py-2">
              <p className="text-xs text-gray-400">
                <span className="text-red-500">*</span> Field wajib diisi
              </p>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => navigate(-1)}>
                  Batal
                </Button>
                <Button onClick={handleSubmit} loading={loading}>
                  Simpan Laporan
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500 shadow-sm">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
            </svg>
            Silakan pilih responden terlebih dahulu untuk memuat form laporan mingguan.
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirm && (
        <Modal title="Konfirmasi Simpan Laporan" onClose={() => setConfirm(false)}>
          <p className="text-sm text-gray-600 mb-5">
            Apakah Anda yakin ingin menyimpan laporan mingguan ini? Pastikan data pasokan (arus masuk),
            distribusi (arus keluar), harga, serta sisa stok sudah sesuai dengan kuesioner lapangan.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              Periksa Lagi
            </Button>
            <Button onClick={handleConfirm} loading={loading}>
              Ya, Simpan Laporan
            </Button>
          </div>
        </Modal>
      )}

      {/* Toast notifications */}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
