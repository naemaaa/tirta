// src/pages/DetailPage.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useLaporanList } from "../hooks/useLaporanList";
import { updateLaporan, softDelete } from "../utils/api";
import { formatDateRange, formatDateTime, formatCurrency, formatNumber } from "../utils/helpers";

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
import Badge from "../components/ui/Badge";
import { LoadingScreen } from "../components/ui/Loading";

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

export default function DetailPage({ isAdmin = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const { laporanList, arusMasuk, arusKeluar, loading: loadingData, error: loadError, refresh } = useLaporanList();
  
  const [report, setReport] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editValues, setEditValues] = useState(null);
  
  const [errors, setErrors] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);
  const [toast, setToast] = useState(null);
  
  // Modals state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [confirmSave, setConfirmSave] = useState(false);

  // Load report and related streams
  useEffect(() => {
    if (!loadingData && laporanList.length > 0) {
      const foundReport = laporanList.find((l) => l.row_id === id);
      if (foundReport) {
        // Access control: Non-admin enumerator can only see their own report
        if (!isAdmin && foundReport.submitted_by !== user?.email) {
          navigate("/dashboard");
          return;
        }

        const filteredMasuk = arusMasuk.filter((item) => item.id_laporan === id && item.is_deleted !== true && item.is_deleted !== "TRUE");
        const filteredKeluar = arusKeluar.filter((item) => item.id_laporan === id && item.is_deleted !== true && item.is_deleted !== "TRUE");
        
        const completeReport = {
          ...foundReport,
          arus_masuk: filteredMasuk.map(item => ({
            ...item,
            volume: Number(item.volume),
            harga_beli: Number(item.harga_beli)
          })),
          arus_keluar: filteredKeluar.map(item => ({
            ...item,
            volume: Number(item.volume),
            harga_jual: Number(item.harga_jual),
            keluar_diy: item.keluar_diy === true || item.keluar_diy === "true"
          }))
        };

        setReport(completeReport);
        
        // Prepare initial edit values
        setEditValues({
          ...completeReport,
          stok_awal: Number(completeReport.stok_awal),
          susut_volume: Number(completeReport.susut_volume) || 0,
          stok_cukup_hari: Number(completeReport.stok_cukup_hari),
          harga_beli: completeReport.harga_beli ? Number(completeReport.harga_beli) : "",
          harga_jual: Number(completeReport.harga_jual),
          penyebab_perubahan: completeReport.penyebab_perubahan ? completeReport.penyebab_perubahan.split(",").filter(Boolean) : [],
          ada_kendala_distribusi: completeReport.ada_kendala_distribusi === true || completeReport.ada_kendala_distribusi === "true",
          ada_kendala_produksi: completeReport.ada_kendala_produksi === true || completeReport.ada_kendala_produksi === "true",
          biaya_produksi_naik: completeReport.biaya_produksi_naik === true || completeReport.biaya_produksi_naik === "true",
          ada_kejadian_khusus: completeReport.ada_kejadian_khusus === true || completeReport.ada_kejadian_khusus === "true",
        });
      }
    }
  }, [id, laporanList, arusMasuk, arusKeluar, loadingData, user, isAdmin, navigate]);

  if (loadingData || !report) {
    return (
      <LoadingScreen
        message="Memuat Detail Laporan..."
        submessage="Mengambil rincian data survei dari Google Sheets"
      />
    );
  }

  const isPB = report.tipe_responden === "PB";

  // Dynamic values for EDIT MODE
  const edit_vol_masuk = editValues?.arus_masuk.reduce((sum, row) => sum + (Number(row.volume) || 0), 0) || 0;
  const edit_vol_keluar = editValues?.arus_keluar.reduce((sum, row) => sum + (Number(row.volume) || 0), 0) || 0;
  const edit_susut_volume = editValues ? Number(editValues.susut_volume) || 0 : 0;
  const edit_susut_persen = edit_vol_masuk > 0 ? Number(((edit_susut_volume / edit_vol_masuk) * 100).toFixed(2)) : 0;
  const edit_stok_awal = editValues ? Number(editValues.stok_awal) || 0 : 0;
  const edit_stok_akhir = editValues ? Number((edit_stok_awal + edit_vol_masuk - edit_vol_keluar - edit_susut_volume).toFixed(4)) : 0;

  const edit_keluarDiyRows = editValues?.arus_keluar.filter((row) => row.keluar_diy === true || row.keluar_diy === "true") || [];
  const edit_vol_keluar_diy = edit_keluarDiyRows.reduce((sum, row) => sum + (Number(row.volume) || 0), 0);
  const edit_tujuan_keluar_diy = edit_keluarDiyRows.map((row) => row.daerah_tujuan).filter(Boolean).join(", ");
  const edit_ada_keluar_diy = edit_vol_keluar_diy > 0;

  // Edit helper setters
  const setEditField = (field, val) => {
    setEditValues((v) => ({ ...v, [field]: val }));
    setErrors((e) => ({ ...e, [field]: null }));
  };

  const updateArusMasukRow = (idx, updatedRow) => {
    setEditValues((v) => {
      const arr = [...v.arus_masuk];
      arr[idx] = updatedRow;
      return { ...v, arus_masuk: arr };
    });
    setErrors((e) => ({ ...e, arus_masuk: null }));
  };

  const addArusMasukRow = () => {
    setEditValues((v) => ({
      ...v,
      arus_masuk: [
        ...v.arus_masuk,
        { daerah_asal: "", jenis_pemasok: "", volume: "", satuan: report.satuan, harga_beli: "", keterangan: "" }
      ]
    }));
  };

  const removeArusMasukRow = (idx) => {
    if (editValues.arus_masuk.length <= 1) return;
    setEditValues((v) => ({
      ...v,
      arus_masuk: v.arus_masuk.filter((_, i) => i !== idx)
    }));
  };

  const updateArusKeluarRow = (idx, updatedRow) => {
    setEditValues((v) => {
      const arr = [...v.arus_keluar];
      arr[idx] = updatedRow;
      return { ...v, arus_keluar: arr };
    });
    setErrors((e) => ({ ...e, arus_keluar: null }));
  };

  const addArusKeluarRow = () => {
    setEditValues((v) => ({
      ...v,
      arus_keluar: [
        ...v.arus_keluar,
        { daerah_tujuan: "", jenis_pembeli: "", volume: "", satuan: report.satuan, harga_jual: "", keluar_diy: false, keterangan: "" }
      ]
    }));
  };

  const removeArusKeluarRow = (idx) => {
    if (editValues.arus_keluar.length <= 1) return;
    setEditValues((v) => ({
      ...v,
      arus_keluar: v.arus_keluar.filter((_, i) => i !== idx)
    }));
  };

  const handlePenyebabChange = (opt, checked) => {
    setEditValues((v) => {
      const list = v.penyebab_perubahan || [];
      if (checked) {
        return { ...v, penyebab_perubahan: [...list, opt] };
      } else {
        return { ...v, penyebab_perubahan: list.filter((item) => item !== opt) };
      }
    });
  };

  // Validations & Submit Edit
  const handleSaveEdit = () => {
    const errs = {};
    let hasError = false;

    if (!editValues.periode_mulai) { errs.periode_mulai = "Wajib diisi"; hasError = true; }
    if (!editValues.periode_akhir) {
      errs.periode_akhir = "Wajib diisi";
      hasError = true;
    } else if (editValues.periode_mulai) {
      const start = new Date(editValues.periode_mulai);
      const end = new Date(editValues.periode_akhir);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (end < start) {
        errs.periode_akhir = "Akhir harus setelah mulai";
        hasError = true;
      } else if (end > today) {
        errs.periode_akhir = "Tidak boleh di masa depan";
        hasError = true;
      }
    }

    if (editValues.stok_awal === "" || isNaN(editValues.stok_awal)) { errs.stok_awal = "Wajib diisi"; hasError = true; }
    else if (Number(editValues.stok_awal) < 0) { errs.stok_awal = "Tidak boleh negatif"; hasError = true; }

    if (editValues.susut_volume === "" || isNaN(editValues.susut_volume)) { errs.susut_volume = "Wajib diisi"; hasError = true; }
    else if (Number(editValues.susut_volume) < 0) { errs.susut_volume = "Tidak boleh negatif"; hasError = true; }
    else if (Number(editValues.susut_volume) > 0 && !editValues.penyebab_susut) {
      errs.penyebab_susut = "Penyebab susut wajib dipilih";
      hasError = true;
    }

    if (editValues.stok_cukup_hari === "" || isNaN(editValues.stok_cukup_hari)) { errs.stok_cukup_hari = "Wajib diisi"; hasError = true; }
    else if (Number(editValues.stok_cukup_hari) < 0) { errs.stok_cukup_hari = "Tidak boleh negatif"; hasError = true; }

    if (isPB) {
      if (editValues.harga_beli === "" || isNaN(editValues.harga_beli)) { errs.harga_beli = "Wajib diisi"; hasError = true; }
      else if (Number(editValues.harga_beli) < 0) { errs.harga_beli = "Tidak boleh negatif"; hasError = true; }
      if (!editValues.perubahan_harga_beli) { errs.perubahan_harga_beli = "Wajib dipilih"; hasError = true; }
    }

    if (editValues.harga_jual === "" || isNaN(editValues.harga_jual)) { errs.harga_jual = "Wajib diisi"; hasError = true; }
    else if (Number(editValues.harga_jual) < 0) { errs.harga_jual = "Tidak boleh negatif"; hasError = true; }

    if (!editValues.status_stok) { errs.status_stok = "Wajib dipilih"; hasError = true; }
    if (!editValues.kondisi_pasokan) { errs.kondisi_pasokan = "Wajib dipilih"; hasError = true; }
    if (!editValues.kondisi_permintaan) { errs.kondisi_permintaan = "Wajib dipilih"; hasError = true; }

    if (!editValues.perubahan_vol_masuk) { errs.perubahan_vol_masuk = "Wajib dipilih"; hasError = true; }
    if (!editValues.perubahan_vol_keluar) { errs.perubahan_vol_keluar = "Wajib dipilih"; hasError = true; }
    if (!editValues.perubahan_stok) { errs.perubahan_stok = "Wajib dipilih"; hasError = true; }
    if (!editValues.perubahan_harga_jual) { errs.perubahan_harga_jual = "Wajib dipilih"; hasError = true; }

    if (editValues.ada_kendala_distribusi && !editValues.kendala_distribusi) {
      errs.kendala_distribusi = "Wajib dipilih";
      hasError = true;
    }
    if (!isPB) {
      if (editValues.ada_kendala_produksi && !editValues.kendala_produksi) { errs.kendala_produksi = "Wajib dipilih"; hasError = true; }
      if (editValues.biaya_produksi_naik && !editValues.input_naik) { errs.input_naik = "Wajib dipilih"; hasError = true; }
    }
    if (editValues.ada_kejadian_khusus) {
      if (!editValues.kejadian_khusus || !editValues.kejadian_khusus.trim()) { errs.kejadian_khusus = "Wajib diisi"; hasError = true; }
      if (!editValues.dampak_kejadian) { errs.dampak_kejadian = "Wajib dipilih"; hasError = true; }
    }

    // Dynamic stream validations
    const incomingErrs = [];
    let incomingHasError = false;
    editValues.arus_masuk.forEach((row) => {
      const rErr = {};
      if (!row.daerah_asal || !row.daerah_asal.trim()) { rErr.daerah_asal = "Wajib"; incomingHasError = true; }
      if (!row.jenis_pemasok) { rErr.jenis_pemasok = "Wajib"; incomingHasError = true; }
      if (row.volume === "" || isNaN(row.volume)) { rErr.volume = "Harus angka"; incomingHasError = true; }
      else if (Number(row.volume) <= 0) { rErr.volume = "Harus > 0"; incomingHasError = true; }
      if (row.harga_beli === "" || isNaN(row.harga_beli)) { rErr.harga_beli = "Harus angka"; incomingHasError = true; }
      else if (Number(row.harga_beli) < 0) { rErr.harga_beli = "Negatif"; incomingHasError = true; }
      incomingErrs.push(rErr);
    });
    if (incomingHasError) { errs.arus_masuk = incomingErrs; hasError = true; }

    const outgoingErrs = [];
    let outgoingHasError = false;
    editValues.arus_keluar.forEach((row) => {
      const rErr = {};
      if (!row.daerah_tujuan || !row.daerah_tujuan.trim()) { rErr.daerah_tujuan = "Wajib"; outgoingHasError = true; }
      if (!row.jenis_pembeli) { rErr.jenis_pembeli = "Wajib"; outgoingHasError = true; }
      if (row.volume === "" || isNaN(row.volume)) { rErr.volume = "Harus angka"; outgoingHasError = true; }
      else if (Number(row.volume) <= 0) { rErr.volume = "Harus > 0"; outgoingHasError = true; }
      if (row.harga_jual === "" || isNaN(row.harga_jual)) { rErr.harga_jual = "Harus angka"; outgoingHasError = true; }
      else if (Number(row.harga_jual) < 0) { rErr.harga_jual = "Negatif"; outgoingHasError = true; }
      outgoingErrs.push(rErr);
    });
    if (outgoingHasError) { errs.arus_keluar = outgoingErrs; hasError = true; }

    if (edit_stok_akhir < 0) {
      errs.stok_akhir = `Stok akhir tidak boleh negatif (${edit_stok_akhir}).`;
      hasError = true;
    }

    setErrors(errs);
    if (hasError) {
      setToast({ message: "Ada field yang belum terisi dengan benar.", type: "error" });
      return;
    }

    setConfirmSave(true);
  };

  const handleConfirmSave = async () => {
    setConfirmSave(false);
    setSubmitLoading(true);
    try {
      const payload = {
        tipe_responden: report.tipe_responden,
        id_responden: report.id_responden,
        nama_responden: report.nama_responden,
        kab_kota_responden: report.kab_kota_responden,
        periode_mulai: editValues.periode_mulai,
        periode_akhir: editValues.periode_akhir,
        komoditas: report.komoditas,
        satuan: report.satuan,
        stok_awal: Number(editValues.stok_awal),
        vol_masuk: edit_vol_masuk,
        vol_keluar: edit_vol_keluar,
        stok_akhir: edit_stok_akhir,
        stok_cukup_hari: Number(editValues.stok_cukup_hari),
        harga_beli: isPB ? Number(editValues.harga_beli) : "",
        harga_jual: Number(editValues.harga_jual),
        perubahan_vol_masuk: editValues.perubahan_vol_masuk,
        perubahan_vol_keluar: editValues.perubahan_vol_keluar,
        perubahan_stok: editValues.perubahan_stok,
        perubahan_harga_beli: isPB ? editValues.perubahan_harga_beli : "",
        perubahan_harga_jual: editValues.perubahan_harga_jual,
        penyebab_perubahan: editValues.penyebab_perubahan,
        susut_volume: edit_susut_volume,
        susut_persen: edit_susut_persen,
        penyebab_susut: edit_susut_volume > 0 ? editValues.penyebab_susut : "",
        ada_keluar_diy: edit_ada_keluar_diy,
        vol_keluar_diy: edit_vol_keluar_diy || "",
        tujuan_keluar_diy: edit_tujuan_keluar_diy || "",
        ada_kendala_distribusi: editValues.ada_kendala_distribusi,
        kendala_distribusi: editValues.ada_kendala_distribusi ? editValues.kendala_distribusi : "",
        ada_kendala_produksi: !isPB ? editValues.ada_kendala_produksi : false,
        kendala_produksi: !isPB && editValues.ada_kendala_produksi ? editValues.kendala_produksi : "",
        biaya_produksi_naik: !isPB ? editValues.biaya_produksi_naik : false,
        input_naik: !isPB && editValues.biaya_produksi_naik ? editValues.input_naik : "",
        status_stok: editValues.status_stok,
        kondisi_pasokan: editValues.kondisi_pasokan,
        kondisi_permintaan: editValues.kondisi_permintaan,
        ada_kejadian_khusus: editValues.ada_kejadian_khusus,
        kejadian_khusus: editValues.ada_kejadian_khusus ? editValues.kejadian_khusus : "",
        dampak_kejadian: editValues.ada_kejadian_khusus ? editValues.dampak_kejadian : "",
        catatan_enumerator: editValues.catatan_enumerator,
        status_validasi: report.status_validasi || "Lengkap",
        arus_masuk: editValues.arus_masuk.map((row) => ({
          daerah_asal: row.daerah_asal,
          pointer: row.row_id,
          jenis_pemasok: row.jenis_pemasok,
          volume: Number(row.volume),
          satuan: report.satuan,
          harga_beli: Number(row.harga_beli),
          keterangan: row.keterangan || "",
        })),
        arus_keluar: editValues.arus_keluar.map((row) => ({
          daerah_tujuan: row.daerah_tujuan,
          pointer: row.row_id,
          jenis_pembeli: row.jenis_pembeli,
          volume: Number(row.volume),
          satuan: report.satuan,
          harga_jual: Number(row.harga_jual),
          keluar_diy: row.keluar_diy === true || row.keluar_diy === "true",
          keterangan: row.keterangan || "",
        })),
      };

      await updateLaporan(id, payload, user.email);
      setToast({ message: "Laporan berhasil diperbarui!", type: "success" });
      setIsEditMode(false);
      setTimeout(() => {
        refresh();
      }, 1000);
    } catch (err) {
      setToast({ message: `Gagal memperbarui: ${err.message}`, type: "error" });
    } finally {
      setSubmitLoading(false);
    }
  };

  // Soft Delete handler
  const handleDeleteReport = async () => {
    if (isAdmin && !deleteReason.trim()) {
      setDeleteError("Alasan penghapusan wajib diisi");
      return;
    }
    setSubmitLoading(true);
    try {
      await softDelete(id, deleteReason, user.email);
      setToast({ message: "Laporan berhasil dihapus!", type: "success" });
      setShowDeleteModal(false);
      setTimeout(() => {
        navigate(isAdmin ? "/admin" : "/riwayat");
      }, 1500);
    } catch (err) {
      setToast({ message: `Gagal menghapus: ${err.message}`, type: "error" });
    } finally {
      setSubmitLoading(false);
    }
  };

  const f = (field) => ({
    value: editValues?.[field] ?? "",
    error: errors[field] ?? null,
    onChange: (e) => setEditField(field, e.target.value),
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative">
      {/* Loading Overlay saat menyimpan */}
      {submitLoading && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-6 shadow-xl flex flex-col items-center gap-3 text-center max-w-xs border border-gray-150">
            <svg className="animate-spin w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <div>
              <p className="text-sm font-bold text-gray-800">Sedang Memproses Data</p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Jangan tutup halaman ini. Perubahan sedang dikirim ke Google Sheets...
              </p>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (isEditMode) setIsEditMode(false);
                else navigate(isAdmin ? "/admin" : "/riwayat");
              }}
              className="text-gray-400 hover:text-gray-600 flex items-center gap-1 shrink-0 text-sm font-medium transition"
            >
              <span className="text-lg">←</span>
              <span className="hidden sm:inline">Kembali</span>
            </button>
            <div>
              <h1 className="text-base font-semibold text-gray-800">
                {isEditMode ? "Edit Laporan Mingguan" : "Detail Laporan Mingguan"}
              </h1>
              <p className="text-xs text-gray-500">
                {report.nama_responden} ({report.tipe_responden})
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {!isEditMode && (
              <>
                <Button variant="secondary" onClick={() => setIsEditMode(true)} className="px-3 py-1.5 text-xs">
                  Edit Laporan
                </Button>
                <Button variant="danger" onClick={() => setShowDeleteModal(true)} className="px-3 py-1.5 text-xs">
                  Hapus
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto w-full px-4 py-6 flex flex-col gap-5">
        {isEditMode ? (
          /* EDIT MODE VIEW */
          <>
            <FormSection title="B1. Identitas Responden & Periode Laporan">
              <div className="md:col-span-2 p-3 bg-gray-100 rounded-xl">
                <span className="text-xs text-gray-500 block">Nama Responden:</span>
                <span className="font-bold text-gray-800 text-sm">{report.nama_responden}</span>
                <span className="text-[10px] text-gray-400 block mt-1">
                  Komoditas: {report.komoditas} | Satuan: {report.satuan}
                </span>
              </div>
              <Input label="Periode Mulai" required type="date" {...f("periode_mulai")} />
              <Input label="Periode Akhir" required type="date" {...f("periode_akhir")} />
            </FormSection>

            {/* Dynamic Arus Masuk */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-sm font-semibold text-gray-800">B2. Aliran Pasokan Masuk (Arus Masuk)</h3>
                <Button type="button" variant="ghost" onClick={addArusMasukRow} className="text-xs">
                  + Tambah Pasokan
                </Button>
              </div>
              <div className="p-6 flex flex-col gap-4">
                {editValues.arus_masuk.map((row, idx) => (
                  <ArusMasukRow
                    key={idx}
                    index={idx}
                    row={row}
                    errors={errors.arus_masuk?.[idx] || {}}
                    onChange={updateArusMasukRow}
                    onDelete={removeArusMasukRow}
                    showDelete={editValues.arus_masuk.length > 1}
                    satuan={report.satuan}
                  />
                ))}
              </div>
            </div>

            {/* Dynamic Arus Keluar */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-sm font-semibold text-gray-800">B3. Aliran Penjualan / Arus Keluar</h3>
                <Button type="button" variant="ghost" onClick={addArusKeluarRow} className="text-xs">
                  + Tambah Distribusi
                </Button>
              </div>
              <div className="p-6 flex flex-col gap-4">
                {editValues.arus_keluar.map((row, idx) => (
                  <ArusKeluarRow
                    key={idx}
                    index={idx}
                    row={row}
                    errors={errors.arus_keluar?.[idx] || {}}
                    onChange={updateArusKeluarRow}
                    onDelete={removeArusKeluarRow}
                    showDelete={editValues.arus_keluar.length > 1}
                    satuan={report.satuan}
                    tipe={report.tipe_responden}
                  />
                ))}
              </div>
            </div>

            {/* B4 — Calculations & Prices */}
            <FormSection title="B4. Ringkasan Ketersediaan, Stok, & Harga">
              <StokAwalField
                value={editValues.stok_awal}
                error={errors.stok_awal}
                isFirstSubmission={true}
                loadingCarryOver={false}
                onChange={(e) => setEditField("stok_awal", e.target.value)}
                satuan={report.satuan}
              />
              <Input
                label="Volume Masuk (Kalkulasi)"
                disabled
                suffix={report.satuan}
                value={edit_vol_masuk}
              />
              <Input
                label="Volume Keluar (Kalkulasi)"
                disabled
                suffix={report.satuan}
                value={edit_vol_keluar}
              />
              <Input
                label="Susut Volume"
                required
                type="number"
                min="0"
                suffix={report.satuan}
                {...f("susut_volume")}
              />
              <Input
                label="Susut %"
                disabled
                suffix="%"
                value={edit_susut_persen}
              />
              <Select
                label="Penyebab Susut"
                options={PENYEBAB_SUSUT_LIST}
                disabled={edit_susut_volume <= 0}
                {...f("penyebab_susut")}
              />
              <div className="md:col-span-2">
                <Input
                  label="Stok Akhir Kalkulasi"
                  disabled
                  suffix={report.satuan}
                  value={edit_stok_akhir}
                  error={errors.stok_akhir}
                  className={errors.stok_akhir ? "text-red-700 font-bold" : "text-gray-800 font-bold"}
                  hint="Formula: Awal + Masuk - Keluar - Susut"
                />
              </div>
              <Input label="Stok Cukup (Hari)" required type="number" {...f("stok_cukup_hari")} />
              {isPB && <Input label="Harga Beli Mingguan" required type="number" {...f("harga_beli")} />}
              <Input label="Harga Jual Mingguan" required type="number" {...f("harga_jual")} />
            </FormSection>

            {/* B5 — Kondisi Pasar & Perubahan */}
            <FormSection title="B5. Kondisi Pasar & Indikator Perubahan">
              <Select label="Status Stok" required options={STATUS_STOK_LIST} {...f("status_stok")} />
              <Select label="Kondisi Pasokan" required options={KONDISI_LIST} {...f("kondisi_pasokan")} />
              <Select label="Kondisi Permintaan" required options={KONDISI_LIST} {...f("kondisi_permintaan")} />
              <div className="hidden md:block"></div>
              <Select label="Perubahan Vol Masuk" required options={PERUBAHAN_LIST} {...f("perubahan_vol_masuk")} />
              <Select label="Perubahan Vol Keluar" required options={PERUBAHAN_LIST} {...f("perubahan_vol_keluar")} />
              <Select label="Perubahan Stok" required options={PERUBAHAN_LIST} {...f("perubahan_stok")} />
              {isPB && <Select label="Perubahan Harga Beli" required options={PERUBAHAN_LIST} {...f("perubahan_harga_beli")} />}
              <Select label="Perubahan Harga Jual" required options={PERUBAHAN_LIST} {...f("perubahan_harga_jual")} />
              
              {/* Penyebab Perubahan checkbox grid */}
              <div className="md:col-span-2 flex flex-col gap-2 mt-2">
                <label className="text-sm font-semibold text-gray-700">Penyebab Perubahan (Multi-pilih)</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl">
                  {PENYEBAB_PERUBAHAN_PB_LIST.map((opt) => (
                    <label key={opt} className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 border-gray-300"
                        checked={editValues.penyebab_perubahan.includes(opt)}
                        onChange={(e) => handlePenyebabChange(opt, e.target.checked)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            </FormSection>

            {/* B6 — Kendala & Kejadian Khusus */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-gray-800 border-b border-gray-100 pb-3">B6. Kendala & Kejadian Khusus</h3>
              
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editValues.ada_kendala_distribusi}
                    onChange={(e) => setEditField("ada_kendala_distribusi", e.target.checked)}
                  />
                  <span>Ada kendala distribusi?</span>
                </label>
                {editValues.ada_kendala_distribusi && (
                  <div className="pl-6 pt-1">
                    <Select label="Pilih Kendala Distribusi" options={KENDALA_DISTRIBUSI_LIST} {...f("kendala_distribusi")} />
                  </div>
                )}
              </div>

              {!isPB && (
                <>
                  <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={editValues.ada_kendala_produksi}
                        onChange={(e) => setEditField("ada_kendala_produksi", e.target.checked)}
                      />
                      <span>Ada kendala produksi?</span>
                    </label>
                    {editValues.ada_kendala_produksi && (
                      <div className="pl-6 pt-1">
                        <Select label="Pilih Kendala Produksi" options={KENDALA_PRODUKSI_LIST} {...f("kendala_produksi")} />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={editValues.biaya_produksi_naik}
                        onChange={(e) => setEditField("biaya_produksi_naik", e.target.checked)}
                      />
                      <span>Biaya produksi naik?</span>
                    </label>
                    {editValues.biaya_produksi_naik && (
                      <div className="pl-6 pt-1">
                        <Select label="Input Produksi yang Mengalami Kenaikan Harga" options={INPUT_PRODUKSI_LIST} {...f("input_naik")} />
                      </div>
                    )}
                  </div>
                </>
              )}

              <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editValues.ada_kejadian_khusus}
                    onChange={(e) => setEditField("ada_kejadian_khusus", e.target.checked)}
                  />
                  <span>Ada kejadian khusus?</span>
                </label>
                {editValues.ada_kejadian_khusus && (
                  <div className="pl-6 pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Deskripsi Kejadian Khusus" placeholder="cth: Gagal panen" {...f("kejadian_khusus")} />
                    <Select label="Dampak Kejadian Khusus" options={KONDISI_LIST} {...f("dampak_kejadian")} />
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 pt-4">
                <Textarea
                  label="Catatan Tambahan Enumerator (Opsional)"
                  value={editValues.catatan_enumerator}
                  onChange={(e) => setEditField("catatan_enumerator", e.target.value)}
                />
              </div>
            </div>

            {/* Footer actions for Edit Mode */}
            <div className="flex items-center justify-end gap-3 py-2">
              <Button variant="secondary" onClick={() => setIsEditMode(false)}>Batal</Button>
              <Button onClick={handleSaveEdit} loading={submitLoading}>Simpan Perubahan</Button>
            </div>
          </>
        ) : (
          /* READ-ONLY VIEW MODE */
          <>
            {/* Soft Deleted Audit Banner */}
            {(report.is_deleted === true || report.is_deleted === "TRUE") && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl flex flex-col gap-1 shadow-sm">
                <span className="font-bold flex items-center gap-2">
                  <Badge variant="danger">DIHAPUS</Badge> Laporan Ini Telah Ditandai Sebagai Tidak Valid
                </span>
                <span className="text-xs text-red-750">
                  <span className="font-semibold">Alasan Hapus:</span> {report.delete_reason || "Tidak dicantumkan"}
                </span>
              </div>
            )}

            {/* Metadata Section */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Identitas Responden</span>
                <Badge variant={report.tipe_responden === "PB" ? "info" : "success"}>
                  {report.tipe_responden === "PB" ? "Pedagang Besar" : "Produsen"}
                </Badge>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-gray-400 block font-medium">Nama Usaha</span>
                  <span className="font-bold text-gray-800 text-sm mt-0.5 block">{report.nama_responden}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Kabupaten / Kota</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.kab_kota_responden}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Komoditas & Satuan</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">
                    {report.komoditas} ({report.satuan})
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Periode Laporan</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">
                    {formatDateRange(report.periode_mulai, report.periode_akhir)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Disubmit Oleh</span>
                  <span className="font-medium text-gray-600 mt-0.5 block">{report.submitted_by}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Disubmit Pada</span>
                  <span className="font-medium text-gray-600 mt-0.5 block">{formatDateTime(report.submitted_at)}</span>
                </div>
                {report.last_edited_by && (
                  <div className="col-span-2 md:col-span-3 border-t border-gray-100 pt-3 mt-1 text-[10px] text-gray-400">
                    Terakhir diedit oleh <span className="font-bold">{report.last_edited_by}</span> pada{" "}
                    <span className="font-bold">{formatDateTime(report.last_edited_at)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Dynamic Arus Masuk Table List */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-800">Aliran Pasokan Masuk (Arus Masuk)</h3>
              </div>
              <div className="p-6 flex flex-col gap-3">
                {report.arus_masuk.length === 0 ? (
                  <div className="text-xs text-gray-400 text-center py-4">Tidak ada data arus masuk.</div>
                ) : (
                  report.arus_masuk.map((item, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-150 grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-gray-400 block">Asal Pasokan</span>
                        <span className="font-bold text-gray-800">{item.daerah_asal}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Jenis Pemasok</span>
                        <span className="font-semibold text-gray-700">{item.jenis_pemasok}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Volume & Harga</span>
                        <span className="font-semibold text-gray-700">
                          {formatNumber(item.volume)} {report.satuan} @ {formatCurrency(item.harga_beli)}
                        </span>
                      </div>
                      {item.keterangan && (
                        <div className="col-span-2 md:col-span-3 text-[10px] text-gray-400 mt-1 border-t border-gray-200 pt-1.5">
                          <span className="font-semibold">Keterangan:</span> {item.keterangan}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Dynamic Arus Keluar Table List */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <h3 className="text-sm font-semibold text-gray-800">Aliran Distribusi Keluar (Arus Keluar)</h3>
              </div>
              <div className="p-6 flex flex-col gap-3">
                {report.arus_keluar.length === 0 ? (
                  <div className="text-xs text-gray-400 text-center py-4">Tidak ada data arus keluar.</div>
                ) : (
                  report.arus_keluar.map((item, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-150 grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-gray-400 block">Daerah Tujuan</span>
                        <span className="font-bold text-gray-800">
                          {item.daerah_tujuan}{" "}
                          {item.keluar_diy && (
                            <span className="text-[9px] font-bold bg-amber-100 text-amber-850 px-1 py-0.5 rounded ml-1 uppercase">
                              Luar DIY
                            </span>
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Jenis Pembeli</span>
                        <span className="font-semibold text-gray-700">{item.jenis_pembeli}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Volume & Harga</span>
                        <span className="font-semibold text-gray-700">
                          {formatNumber(item.volume)} {report.satuan} @ {formatCurrency(item.harga_jual)}
                        </span>
                      </div>
                      {item.keterangan && (
                        <div className="col-span-2 md:col-span-3 text-[10px] text-gray-400 mt-1 border-t border-gray-200 pt-1.5">
                          <span className="font-semibold">Keterangan:</span> {item.keterangan}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Calculations & Summary Section */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col gap-4 shadow-sm">
              <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2">Ringkasan Angka & Estimasi Stok</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-gray-400 block font-medium">Stok Awal</span>
                  <span className="font-bold text-gray-800 text-sm mt-0.5 block">
                    {formatNumber(report.stok_awal)} {report.satuan}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">{isPB ? "Volume Masuk (Pasokan)" : "Volume Produksi"}</span>
                  <span className="font-bold text-gray-800 text-sm mt-0.5 block">
                    {formatNumber(report.vol_masuk)} {report.satuan}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">{isPB ? "Volume Keluar (Distribusi)" : "Volume Terjual"}</span>
                  <span className="font-bold text-gray-800 text-sm mt-0.5 block">
                    {formatNumber(report.vol_keluar)} {report.satuan}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Volume Susut (Penyusutan)</span>
                  <span className="font-bold text-gray-800 text-sm mt-0.5 block">
                    {formatNumber(report.susut_volume)} {report.satuan}{" "}
                    {Number(report.susut_volume) > 0 && report.susut_persen && (
                      <span className="text-xs font-semibold text-gray-450">({report.susut_persen}%)</span>
                    )}
                  </span>
                </div>
                {Number(report.susut_volume) > 0 && (
                  <div>
                    <span className="text-gray-400 block font-medium">Penyebab Susut</span>
                    <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.penyebab_susut || "-"}</span>
                  </div>
                )}
                <div>
                  <span className="text-gray-400 block font-medium">Stok Akhir</span>
                  <span className="font-bold text-blue-700 text-sm mt-0.5 block">
                    {formatNumber(report.stok_akhir)} {report.satuan}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Estimasi Stok Cukup</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.stok_cukup_hari} Hari</span>
                </div>
                {isPB && (
                  <div>
                    <span className="text-gray-400 block font-medium">Harga Beli Terbesar</span>
                    <span className="font-bold text-gray-800 text-sm mt-0.5 block">{formatCurrency(report.harga_beli)}</span>
                  </div>
                )}
                <div>
                  <span className="text-gray-400 block font-medium">Harga Jual Terbesar</span>
                  <span className="font-bold text-gray-800 text-sm mt-0.5 block">{formatCurrency(report.harga_jual)}</span>
                </div>
                {report.ada_keluar_diy && (
                  <div className="col-span-2 md:col-span-3 p-3 bg-amber-50/50 border border-amber-100 rounded-xl">
                    <span className="font-semibold text-amber-800 block text-[10px] uppercase">Distribusi Ke Luar DIY</span>
                    <p className="mt-1">
                      Mengirim total <span className="font-bold">{formatNumber(report.vol_keluar_diy)} {report.satuan}</span> menuju{" "}
                      <span className="font-bold">{report.tujuan_keluar_diy}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Change Indicators */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col gap-4 shadow-sm">
              <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2">Analisis & Perubahan Dibanding Minggu Lalu</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-gray-400 block font-medium">Status Ketersediaan Stok</span>
                  <Badge variant={report.status_stok === "Aman" ? "success" : report.status_stok === "Menipis" ? "warning" : "info"}>
                    {report.status_stok}
                  </Badge>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Kondisi Pasokan Masuk</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.kondisi_pasokan}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Kondisi Permintaan Pembeli</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.kondisi_permintaan}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Perubahan Volume Masuk/Produksi</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.perubahan_vol_masuk}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Perubahan Volume Keluar/Terjual</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.perubahan_vol_keluar}</span>
                </div>
                <div>
                  <span className="text-gray-400 block font-medium">Perubahan Cadangan Stok</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.perubahan_stok}</span>
                </div>
                {isPB && (
                  <div>
                    <span className="text-gray-400 block font-medium">Perubahan Harga Beli</span>
                    <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.perubahan_harga_beli}</span>
                  </div>
                )}
                <div>
                  <span className="text-gray-400 block font-medium">Perubahan Harga Jual</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.perubahan_harga_jual}</span>
                </div>
                {report.penyebab_perubahan && (
                  <div className="col-span-2 md:col-span-3">
                    <span className="text-gray-400 block font-medium">Penyebab Perubahan Pasar</span>
                    <span className="font-semibold text-gray-700 text-sm mt-0.5 block">{report.penyebab_perubahan.split(",").join(", ")}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Constraints & Events */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col gap-4 shadow-sm">
              <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2">Kendala & Kejadian Khusus</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-gray-400 block font-medium">Kendala Distribusi</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">
                    {report.ada_kendala_distribusi ? `Ya, karena: ${report.kendala_distribusi}` : "Tidak ada kendala"}
                  </span>
                </div>
                {!isPB && (
                  <>
                    <div>
                      <span className="text-gray-400 block font-medium">Kendala Produksi Pertanian</span>
                      <span className="font-semibold text-gray-700 text-sm mt-0.5 block">
                        {report.ada_kendala_produksi ? `Ya, karena: ${report.kendala_produksi}` : "Tidak ada kendala"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-medium">Kenaikan Biaya Operasional/Input</span>
                      <span className="font-semibold text-gray-700 text-sm mt-0.5 block">
                        {report.biaya_produksi_naik ? `Ya, pada: ${report.input_naik}` : "Tidak ada kenaikan"}
                      </span>
                    </div>
                  </>
                )}
                <div>
                  <span className="text-gray-400 block font-medium">Kejadian Luar Biasa (Khusus)</span>
                  <span className="font-semibold text-gray-700 text-sm mt-0.5 block">
                    {report.ada_kejadian_khusus ? `${report.kejadian_khusus} (Dampak: ${report.dampak_kejadian})` : "Tidak ada"}
                  </span>
                </div>
                {report.catatan_enumerator && (
                  <div className="col-span-2 border-t border-gray-100 pt-3 mt-1">
                    <span className="text-gray-400 block font-medium">Catatan Enumerator</span>
                    <span className="font-medium text-gray-600 mt-1 block bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                      {report.catatan_enumerator}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <Modal
          title={isAdmin ? "Hapus Laporan (Soft-delete Admin)" : "Hapus Laporan (Soft-delete)"}
          onClose={() => setShowDeleteModal(false)}
        >
          <div className="text-sm text-gray-600 mb-4 flex flex-col gap-2">
            <p>Apakah Anda yakin ingin menandai laporan mingguan responden ini sebagai tidak valid?</p>
            <p className="text-xs text-red-500">
              * Data tidak akan terhapus permanen dari basis data tetapi disembunyikan dari dashboard visual Power BI.
            </p>
          </div>
          
          {isAdmin && (
            <div className="mb-4">
              <Input
                label="Alasan Penghapusan (Wajib)"
                required
                placeholder="Masukkan alasan audit..."
                value={deleteReason}
                error={deleteError}
                onChange={(e) => {
                  setDeleteReason(e.target.value);
                  setDeleteError("");
                }}
              />
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Batal
            </Button>
            <Button variant="danger" onClick={handleDeleteReport} loading={submitLoading}>
              Ya, Hapus Laporan
            </Button>
          </div>
        </Modal>
      )}

      {/* Save Edit Confirmation Modal */}
      {confirmSave && (
        <Modal title="Simpan Perubahan Laporan" onClose={() => setConfirmSave(false)}>
          <p className="text-sm text-gray-600 mb-5">
            Apakah Anda yakin ingin memperbarui data laporan mingguan ini? Tindakan ini akan mencatat perubahan
            ke dalam histori audit.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setConfirmSave(false)}>
              Batal
            </Button>
            <Button onClick={handleConfirmSave} loading={submitLoading}>
              Ya, Perbarui
            </Button>
          </div>
        </Modal>
      )}

      {/* Toast */}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
