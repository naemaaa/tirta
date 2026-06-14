// src/pages/FormAPage.jsx
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { submitProfilPB, submitProfilProdusen, getProfilPB, getProfilProdusen, updateRow } from "../utils/api";
import { validateAll, required, isNumber, isPositive, isPhone, isLat, isLng } from "../utils/validation";

import FormSection    from "../components/form/FormSection";
import KoordinatField from "../components/form/KoordinatField";
import Input     from "../components/ui/Input";
import Select    from "../components/ui/Select";
import Textarea  from "../components/ui/Textarea";
import Button    from "../components/ui/Button";
import Toast     from "../components/ui/Toast";
import Modal     from "../components/ui/Modal";
import { LoadingScreen } from "../components/ui/Loading";

import {
  KAB_KOTA_LIST, KECAMATAN_MAP, POSISI_USAHA_LIST, STATUS_USAHA_LIST,
  KOMODITAS_LIST, SATUAN_LIST, ASAL_PASOKAN_LIST,
  JENIS_PEMASOK_PB_LIST, FREKUENSI_MASUK_LIST,
  SISTEM_PEMBELIAN_LIST, CARA_PENGIRIMAN_LIST,
  PEMBELI_UTAMA_PB_LIST, PEMBELI_UTAMA_PRODUSEN_LIST,
  WILAYAH_PEMASARAN_LIST, SISTEM_PENJUALAN_LIST,
  MODA_TRANSPORTASI_LIST, PENCATATAN_LIST, MEDIA_LAPORAN_LIST,
  PERIODE_PRODUKSI_LIST, INPUT_PRODUKSI_LIST,
  TUJUAN_UTAMA_PRODUSEN_LIST, MODA_ANGKUT_PRODUSEN_LIST,
} from "../constants/options";

// ─── Schema validasi per tipe ────────────────────────────────────────────────

const SCHEMA_PB = {
  nama_usaha:               [required],
  nama_narasumber:          [required],
  alamat:                   [required],
  kab_kota:                 [required],
  kecamatan:                [required],
  latitude:                 [required, isLat],
  longitude:                [required, isLng],
  lama_usaha_tahun:         [required, isNumber, isPositive],
  posisi_usaha:             [required],
  komoditas_utama:          [required],
  satuan_utama:             [required],
  no_hp:                    [required, isPhone],
  asal_pasokan:             [required],
  daerah_asal_terbesar:     [required],
  jenis_pemasok:            [required],
  pemasok_tetap:            [required],
  frekuensi_masuk:          [required],
  ketergantungan_luar_diy:  [required],
  sistem_pembelian:         [required],
  cara_pengiriman_masuk:    [required],
  kapasitas_normal:         [required, isNumber, isPositive],
  kapasitas_satuan_periode: [required],
  pembeli_utama:            [required],
  wilayah_pemasaran:        [required],
  daerah_tujuan_utama:      [required],
  sistem_penjualan:         [required],
  moda_transportasi:        [required],
  pencatatan:               [required],
  media_laporan:            [required],
  kontak_pic:               [required],
};

const SCHEMA_PRODUSEN = {
  nama_produsen:               [required],
  nama_narasumber:             [required],
  alamat:                      [required],
  kab_kota:                    [required],
  kecamatan:                   [required],
  latitude:                    [required, isLat],
  longitude:                   [required, isLng],
  lama_usaha_tahun:            [required, isNumber, isPositive],
  status_usaha:                [required],
  tipe_komoditas:              [required],
  satuan_utama:                [required],
  no_hp:                       [required, isPhone],
  kapasitas_normal:            [required, isNumber, isPositive],
  kapasitas_satuan_periode:    [required],
  periode_produksi:            [required],
  puncak_produksi:             [required],
  produksi_terendah:           [required],
  input_paling_penting:        [required],
  estimasi_produksi_per_tahun: [required, isNumber, isPositive],
  pembeli_utama:               [required],
  tujuan_utama:                [required],
  daerah_tujuan_1:             [required],
  proporsi_tujuan_1:           [required, isNumber, isPositive],
  moda_angkut:                 [required],
  pencatatan_produksi:         [required],
  media_laporan:               [required],
  kontak_pic:                  [required],
};

// ─── Initial state ────────────────────────────────────────────────────────────

const INIT_PB = {
  nama_usaha: "", nama_narasumber: "", alamat: "", kab_kota: "", kecamatan: "",
  latitude: "", longitude: "", lama_usaha_tahun: "", posisi_usaha: "",
  komoditas_utama: "", satuan_utama: "", no_hp: "", asal_pasokan: "",
  daerah_asal_terbesar: "", jenis_pemasok: "", pemasok_tetap: "",
  frekuensi_masuk: "", ketergantungan_luar_diy: "", sistem_pembelian: "",
  cara_pengiriman_masuk: "", kapasitas_normal: "", kapasitas_satuan_periode: "",
  pembeli_utama: "", wilayah_pemasaran: "", daerah_tujuan_utama: "",
  sistem_penjualan: "", moda_transportasi: "", ada_grade: false,
  pencatatan: "", media_laporan: "", kontak_pic: "", catatan_keluar_diy: "",
};

const INIT_PRODUSEN = {
  nama_produsen: "", nama_narasumber: "", alamat: "", kab_kota: "", kecamatan: "",
  latitude: "", longitude: "", lama_usaha_tahun: "", status_usaha: "",
  tipe_komoditas: "", satuan_utama: "", no_hp: "", luas_lahan: "",
  kapasitas_normal: "", kapasitas_satuan_periode: "", periode_produksi: "",
  puncak_produksi: "", produksi_terendah: "", dipengaruhi_musim: false,
  input_paling_penting: "", estimasi_produksi_per_tahun: "", pembeli_utama: "",
  tujuan_utama: "", daerah_tujuan_1: "", proporsi_tujuan_1: "",
  daerah_tujuan_2: "", proporsi_tujuan_2: "", daerah_tujuan_3: "",
  proporsi_tujuan_3: "", moda_angkut: "", pencatatan_produksi: "",
  media_laporan: "", kontak_pic: "", catatan_keluar_diy: "",
};

// ─── Komponen utama ───────────────────────────────────────────────────────────

export default function FormAPage({ tipe = "PB" }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { rowId } = useParams();

  const isPB = tipe === "PB";
  const isEdit = !!rowId;
  const [values, setValues] = useState(isPB ? INIT_PB : INIT_PRODUSEN);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast,   setToast]   = useState(null);
  const [confirm, setConfirm] = useState(false);

  // Load existing profile in edit mode
  useEffect(() => {
    if (!isEdit) return;

    const loadProfileData = async () => {
      setLoading(true);
      try {
        const res = isPB ? await getProfilPB() : await getProfilProdusen();
        const profile = (res.data || []).find((p) => p.row_id === rowId);
        if (profile) {
          const initialValues = {};
          const keys = isPB ? Object.keys(INIT_PB) : Object.keys(INIT_PRODUSEN);
          keys.forEach((k) => {
            initialValues[k] = profile[k] ?? "";
          });

          // Auto-heal coordinates if they have been stripped of decimals (e.g. -7797023 to -7.797023)
          const sanitizeCoordinateFromSheet = (val, minBound, maxBound) => {
            if (val === undefined || val === null || val === "") return "";
            let n = Number(val);
            if (isNaN(n)) return String(val);
            if (n > 90 || n < -90) {
              while (n > maxBound || n < minBound) {
                n = n / 10;
                if (Math.abs(n) < 0.1) break; // safety break
              }
            }
            return String(Math.round(n * 1000000) / 1000000);
          };

          initialValues.latitude = sanitizeCoordinateFromSheet(initialValues.latitude, -8.5, -7.2);
          initialValues.longitude = sanitizeCoordinateFromSheet(initialValues.longitude, 109.9, 111.3);

          setValues(initialValues);
        } else {
          setToast({ message: "Data profil tidak ditemukan.", type: "error" });
        }
      } catch (err) {
        setToast({ message: `Gagal memuat profil: ${err.message}`, type: "error" });
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, [rowId, isPB, isEdit]);

  const set = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: null }));
  };

  const handleSubmit = () => {
    const schema = isPB ? SCHEMA_PB : SCHEMA_PRODUSEN;
    const { errors: errs, hasError } = validateAll(values, schema);
    setErrors(errs);
    if (hasError) {
      setToast({ message: "Ada field yang belum terisi dengan benar.", type: "error" });
      // Scroll ke error pertama
      setTimeout(() => document.querySelector("[data-error]")?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
      return;
    }
    setConfirm(true);
  };

  const handleConfirm = async () => {
    setConfirm(false);
    setLoading(true);
    try {
      // Parse coordinates as numbers (handling both dots and commas)
      const latVal = Number(String(values.latitude).replace(",", "."));
      const lngVal = Number(String(values.longitude).replace(",", "."));

      const payload = {
        ...values,
        latitude: latVal,
        longitude: lngVal,
        submitted_by: user.email
      };

      if (isEdit) {
        const sheetName = isPB ? "profil_PB" : "profil_Produsen";
        const updates = {
          ...values,
          latitude: latVal,
          longitude: lngVal
        };
        delete updates.row_id;
        delete updates.submitted_by;
        delete updates.submitted_at;
        delete updates.last_edited_by;
        delete updates.last_edited_at;
        delete updates.is_deleted;
        delete updates.delete_reason;

        await updateRow(sheetName, rowId, updates, user.email);
        setToast({ message: "Profil berhasil diperbarui!", type: "success" });
      } else {
        if (isPB) {
          await submitProfilPB(payload);
        } else {
          await submitProfilProdusen(payload);
        }
        setToast({ message: "Profil berhasil disimpan!", type: "success" });
      }
      setTimeout(() => navigate("/riwayat"), 1500);
    } catch (err) {
      setToast({ message: `Gagal menyimpan: ${err.message}`, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const f = (field) => ({
    value:    values[field] ?? "",
    error:    errors[field] ?? null,
    onChange: (e) => set(field, e.target.value),
    ...(errors[field] ? { "data-error": true } : {}),
  });

  const komoditasOptions = KOMODITAS_LIST.map((k) => k.label);

  if (isEdit && loading && Object.values(values).every((v) => v === "")) {
    return (
      <LoadingScreen
        message="Memuat Profil Responden..."
        submessage="Sistem sedang mengambil data lama Anda dari Google Sheets"
      />
    );
  }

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
                Jangan tutup halaman ini. Data sedang dikirim ke Google Sheets...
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
              {isEdit ? "Ubah" : "Bagian A — Profil"} {isPB ? "Pedagang Besar" : "Produsen"}
            </h1>
            <p className="text-xs text-gray-500">
              {isEdit ? "Perbarui informasi profil responden" : "Diisi sekali saat kunjungan pertama"}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col gap-5">

        {/* A1 — Identitas */}
        <FormSection title="A1. Identitas Responden / Usaha">
          <Input label={isPB ? "Nama Usaha / Pedagang Besar" : "Nama Produsen / Kelompok / Usaha"} required {...f(isPB ? "nama_usaha" : "nama_produsen")} />
          <Input label="Nama Narasumber & Jabatan" required {...f("nama_narasumber")} />
          <div className="md:col-span-2">
            <Input label="Alamat Usaha / Gudang" required {...f("alamat")} />
          </div>
          <Select
            label="Kabupaten / Kota"
            required
            options={KAB_KOTA_LIST}
            value={values.kab_kota}
            error={errors.kab_kota}
            onChange={(e) => {
              const newKab = e.target.value;
              setValues((v) => ({ ...v, kab_kota: newKab, kecamatan: "" }));
              setErrors((errs) => ({ ...errs, kab_kota: null, kecamatan: null }));
            }}
          />
          <Select
            label="Kecamatan"
            required
            disabled={!values.kab_kota}
            placeholder={values.kab_kota ? "Pilih Kecamatan..." : "Pilih Kabupaten/Kota terlebih dahulu"}
            options={values.kab_kota ? (KECAMATAN_MAP[values.kab_kota] || []) : []}
            {...f("kecamatan")}
          />
          <Input label="Lama Usaha (tahun)" required type="number" min="0" {...f("lama_usaha_tahun")} />
          {isPB ? (
            <Select label="Posisi Usaha" required options={POSISI_USAHA_LIST} {...f("posisi_usaha")} />
          ) : (
            <Select label="Status Usaha" required options={STATUS_USAHA_LIST} {...f("status_usaha")} />
          )}
          <Select
            label={isPB ? "Komoditas Utama" : "Tipe Komoditas"}
            required
            options={komoditasOptions}
            {...f(isPB ? "komoditas_utama" : "tipe_komoditas")}
          />
          <Select label="Satuan Utama" required options={SATUAN_LIST} {...f("satuan_utama")} />
          <Input label="No. HP / WA Monitoring" required placeholder="08xxxxxxxxxx" {...f("no_hp")} />
          <KoordinatField values={values} errors={errors} onChange={set} />
        </FormSection>

        {/* A2 — PB: Pola Pasokan | Produsen: Kapasitas & Produksi */}
        {isPB ? (
          <FormSection title="A2. Pola Pasokan / Arus Masuk Barang">
            <Select label="Asal Pasokan Utama" required options={ASAL_PASOKAN_LIST} {...f("asal_pasokan")} />
            <Input label="Daerah Asal Terbesar" required placeholder="Nama daerah/provinsi" {...f("daerah_asal_terbesar")} />
            <Select label="Jenis Pemasok Utama" required options={JENIS_PEMASOK_PB_LIST} {...f("jenis_pemasok")} />
            <Select label="Pemasok Tetap?" required options={["Ya", "Tidak", "Campuran"]} {...f("pemasok_tetap")} />
            <Select label="Frekuensi Barang Masuk" required options={FREKUENSI_MASUK_LIST} {...f("frekuensi_masuk")} />
            <Select label="Ketergantungan Luar DIY" required options={["Ya", "Tidak", "Sebagian"]} {...f("ketergantungan_luar_diy")} />
            <Select label="Sistem Pembelian" required options={SISTEM_PEMBELIAN_LIST} {...f("sistem_pembelian")} />
            <Select label="Cara Pengiriman Masuk" required options={CARA_PENGIRIMAN_LIST} {...f("cara_pengiriman_masuk")} />
            <Input label="Kapasitas Pasokan Normal" required type="number" min="0" placeholder="Angka" {...f("kapasitas_normal")} />
            <Select label="Per" required options={["hari", "minggu", "bulan"]} {...f("kapasitas_satuan_periode")} />
          </FormSection>
        ) : (
          <FormSection title="A2. Kapasitas, Musim, dan Input Produksi">
            <Input label="Luas Lahan / Kandang / Unit Produksi" placeholder="cth: 2 ha / 500 ekor / 3 unit" {...f("luas_lahan")} />
            <Input label="Kapasitas Normal" required type="number" min="0" {...f("kapasitas_normal")} />
            <Select label="Per" required options={["minggu", "bulan", "musim"]} {...f("kapasitas_satuan_periode")} />
            <Select label="Periode Produksi" required options={PERIODE_PRODUKSI_LIST} {...f("periode_produksi")} />
            <Input label="Puncak Produksi (Bulan/Periode)" required placeholder="cth: Juni–Agustus" {...f("puncak_produksi")} />
            <Input label="Produksi Terendah (Bulan/Periode)" required placeholder="cth: Desember–Januari" {...f("produksi_terendah")} />
            <Select label="Input Produksi Paling Penting" required options={INPUT_PRODUKSI_LIST} {...f("input_paling_penting")} />
            <Input label="Estimasi Produksi Normal per Tahun" required type="number" min="0" hint="dalam satuan yang dipilih" {...f("estimasi_produksi_per_tahun")} />
          </FormSection>
        )}

        {/* A3 — PB: Pola Penjualan | Produsen: Pola Penjualan & Penyimpanan */}
        <FormSection title={isPB ? "A3. Pola Penjualan, Stok, Transportasi, dan Pencatatan" : "A3. Pola Penjualan, Penyimpanan, Transportasi, dan Pencatatan"}>
          <Select label="Pembeli Utama" required options={isPB ? PEMBELI_UTAMA_PB_LIST : PEMBELI_UTAMA_PRODUSEN_LIST} {...f("pembeli_utama")} />
          {isPB ? (
            <>
              <Select label="Wilayah Pemasaran" required options={WILAYAH_PEMASARAN_LIST} {...f("wilayah_pemasaran")} />
              <Input label="Daerah Tujuan Utama" required {...f("daerah_tujuan_utama")} />
              <Select label="Sistem Penjualan" required options={SISTEM_PENJUALAN_LIST} {...f("sistem_penjualan")} />
              <Select label="Moda Transportasi Utama" required options={MODA_TRANSPORTASI_LIST} {...f("moda_transportasi")} />
            </>
          ) : (
            <>
              <Select label="Tujuan Utama" required options={TUJUAN_UTAMA_PRODUSEN_LIST} {...f("tujuan_utama")} />
              <Input label="Daerah Tujuan 1" required {...f("daerah_tujuan_1")} />
              <Input label="Proporsi Tujuan 1 (%)" required type="number" min="0" max="100" {...f("proporsi_tujuan_1")} />
              <Input label="Daerah Tujuan 2 (opsional)" {...f("daerah_tujuan_2")} />
              <Input label="Proporsi Tujuan 2 (%)" type="number" min="0" max="100" {...f("proporsi_tujuan_2")} />
              <Input label="Daerah Tujuan 3 (opsional)" {...f("daerah_tujuan_3")} />
              <Input label="Proporsi Tujuan 3 (%)" type="number" min="0" max="100" {...f("proporsi_tujuan_3")} />
              <Select label="Moda Angkut Utama" required options={MODA_ANGKUT_PRODUSEN_LIST} {...f("moda_angkut")} />
            </>
          )}
          <Select label="Pencatatan" required options={PENCATATAN_LIST} {...f(isPB ? "pencatatan" : "pencatatan_produksi")} />
          <Select label="Media Laporan Mingguan" required options={MEDIA_LAPORAN_LIST} {...f("media_laporan")} />
          <Input label="Kontak PIC Monitoring (Nama/WA)" required {...f("kontak_pic")} />
          <div className="md:col-span-2">
            <Textarea
              label="Catatan Arus Keluar DIY Rutin (opsional)"
              placeholder="Tujuan luar DIY + volume rata-rata per minggu"
              value={values.catatan_keluar_diy}
              onChange={(e) => set("catatan_keluar_diy", e.target.value)}
            />
          </div>
        </FormSection>

        {/* Footer actions */}
        <div className="flex items-center justify-between py-2">
          <p className="text-xs text-gray-400">
            <span className="text-red-500">*</span> Field wajib diisi
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => navigate(-1)}>Batal</Button>
            <Button onClick={handleSubmit} loading={loading}>
              {isEdit ? "Perbarui Profil" : "Simpan Profil"}
            </Button>
          </div>
        </div>
      </div>

      {/* Konfirmasi modal */}
      {confirm && (
        <Modal title={isEdit ? "Konfirmasi Perubahan" : "Konfirmasi Submit"} onClose={() => setConfirm(false)}>
          <p className="text-sm text-gray-600 mb-5">
            {isEdit
              ? "Pastikan perubahan data sudah benar. Data profil ini akan diperbarui di sistem."
              : "Pastikan semua data sudah benar. Data profil ini akan disimpan ke sistem. Setelah disimpan, data bisa diedit dari halaman Riwayat."}
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setConfirm(false)}>Periksa Lagi</Button>
            <Button onClick={handleConfirm} loading={loading}>{isEdit ? "Ya, Perbarui" : "Ya, Simpan"}</Button>
          </div>
        </Modal>
      )}

      {/* Toast */}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
