// src/pages/AdminPage.jsx
import { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useLaporanList } from "../hooks/useLaporanList";
import { formatDateRange, formatDateTime } from "../utils/helpers";
import { KOMODITAS_LIST } from "../constants/options";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import { LoadingScreen, LoadingSpinner } from "../components/ui/Loading";
import Footer from "../components/layout/Footer";

export default function AdminPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { laporanList, loading, error, refresh } = useLaporanList();

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTipe, setFilterTipe] = useState("");
  const [filterEnumerator, setFilterEnumerator] = useState("");
  const [filterKomoditas, setFilterKomoditas] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPeriodeMulai, setFilterPeriodeMulai] = useState("");
  const [filterPeriodeAkhir, setFilterPeriodeAkhir] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);

  // Trigger refresh on mount
  useEffect(() => {
    refresh();
  }, []);

  // Access guards
  if (authLoading) {
    return <LoadingScreen message="Memverifikasi Sesi..." submessage="Memeriksa otorisasi administrator" />;
  }
  if (!user || !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // Get unique lists for filters
  const enumeratorEmails = [...new Set(laporanList.map((l) => l.submitted_by).filter(Boolean))];
  const commodities = KOMODITAS_LIST.map((k) => k.label);

  // Filter logic
  const filteredList = laporanList.filter((l) => {
    // 1. Search term (respondent name / commodity)
    if (searchTerm && !l.nama_responden?.toLowerCase().includes(searchTerm.toLowerCase()) && !l.komoditas?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    // 2. Responden Type
    if (filterTipe && l.tipe_responden !== filterTipe) {
      return false;
    }
    // 3. Enumerator Email
    if (filterEnumerator && l.submitted_by !== filterEnumerator) {
      return false;
    }
    // 4. Commodity
    if (filterKomoditas && l.komoditas !== filterKomoditas) {
      return false;
    }
    // 5. Validation Status
    if (filterStatus && l.status_validasi !== filterStatus) {
      return false;
    }
    // 6. Periode Mulai
    if (filterPeriodeMulai && new Date(l.periode_mulai) < new Date(filterPeriodeMulai)) {
      return false;
    }
    // 7. Periode Akhir
    if (filterPeriodeAkhir && new Date(l.periode_akhir) > new Date(filterPeriodeAkhir)) {
      return false;
    }
    // 8. Soft-deleted toggle
    const isReportDeleted = l.is_deleted === true || l.is_deleted === "TRUE";
    if (!showDeleted && isReportDeleted) {
      return false;
    }

    return true;
  });

  // KPI Statistics calculations
  const totalSubmissions = laporanList.filter(l => l.is_deleted !== true && l.is_deleted !== "TRUE").length;
  const pbSubmissions = laporanList.filter(l => l.tipe_responden === "PB" && l.is_deleted !== true && l.is_deleted !== "TRUE").length;
  const produsenSubmissions = laporanList.filter(l => l.tipe_responden === "Produsen" && l.is_deleted !== true && l.is_deleted !== "TRUE").length;
  const deletedSubmissions = laporanList.filter(l => l.is_deleted === true || l.is_deleted === "TRUE").length;

  // CSV Export logic
  const handleExportCSV = () => {
    if (filteredList.length === 0) return;

    // Headers matching DB schema
    const headers = [
      "row_id",
      "tipe_responden",
      "id_responden",
      "nama_responden",
      "kab_kota_responden",
      "submitted_by",
      "submitted_at",
      "periode_mulai",
      "periode_akhir",
      "komoditas",
      "satuan",
      "stok_awal",
      "vol_masuk",
      "vol_keluar",
      "stok_akhir",
      "stok_cukup_hari",
      "harga_beli",
      "harga_jual",
      "status_validasi",
      "is_deleted",
      "delete_reason",
    ];

    // Build rows
    const csvRows = [
      headers.join(","), // header row
      ...filteredList.map((l) =>
        headers
          .map((h) => {
            const val = l[h] ?? "";
            // Escape double quotes and commas
            const escaped = String(val).replace(/"/g, '""');
            return `"${escaped}"`;
          })
          .join(",")
      ),
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `tirta_laporan_export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusVariant = (status) => {
    if (status === "Lengkap") return "success";
    if (status === "Perlu klarifikasi") return "warning";
    return "default";
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="text-gray-400 hover:text-gray-600 flex items-center gap-1 shrink-0 text-sm font-medium transition"
            >
              <span className="text-lg">←</span>
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <div className="border-l border-gray-200 h-5 my-1"></div>
            <div>
              <span className="font-bold text-gray-800 text-sm block">Admin Panel Utama</span>
              <span className="text-[10px] text-red-500 font-semibold uppercase tracking-wider">Restricted Access</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={refresh} disabled={loading} variant="secondary" className="px-3 py-1.5 text-xs">
              Refresh
            </Button>
            <Button onClick={handleExportCSV} disabled={filteredList.length === 0} className="px-3 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
              Ekspor CSV ({filteredList.length})
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        
        {/* KPI Cards Grid */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Total Laporan Aktif</span>
            <span className="text-2xl font-black text-gray-800 mt-2 block">{totalSubmissions}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Pedagang Besar (PB)</span>
            <span className="text-2xl font-black text-blue-600 mt-2 block">{pbSubmissions}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Produsen</span>
            <span className="text-2xl font-black text-indigo-600 mt-2 block">{produsenSubmissions}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-red-150 shadow-sm bg-red-50/10">
            <span className="text-[10px] font-semibold text-red-500 uppercase tracking-wider block">Laporan Dihapus</span>
            <span className="text-2xl font-black text-red-600 mt-2 block">{deletedSubmissions}</span>
          </div>
        </section>

        {/* Filters Panel */}
        <section className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm flex flex-col gap-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Filter & Pencarian Laporan</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Input */}
            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="text-xs font-medium text-gray-500">Nama Responden / Komoditas</label>
              <input
                type="text"
                placeholder="Cari..."
                className="border rounded-lg px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-blue-500 border-gray-300 bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Type Responden */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">Tipe Responden</label>
              <select
                className="border rounded-lg px-3 py-2 text-sm outline-none bg-white border-gray-300 focus:ring-2 focus:ring-blue-500"
                value={filterTipe}
                onChange={(e) => setFilterTipe(e.target.value)}
              >
                <option value="">Semua Tipe</option>
                <option value="PB">Pedagang Besar (PB)</option>
                <option value="Produsen">Produsen</option>
              </select>
            </div>

            {/* Status Validasi */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">Status Validasi</label>
              <select
                className="border rounded-lg px-3 py-2 text-sm outline-none bg-white border-gray-300 focus:ring-2 focus:ring-blue-500"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">Semua Status</option>
                <option value="Lengkap">Lengkap</option>
                <option value="Perlu klarifikasi">Perlu klarifikasi</option>
              </select>
            </div>

            {/* Enumerator */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">Enumerator Pengirim</label>
              <select
                className="border rounded-lg px-3 py-2 text-sm outline-none bg-white border-gray-300 focus:ring-2 focus:ring-blue-500"
                value={filterEnumerator}
                onChange={(e) => setFilterEnumerator(e.target.value)}
              >
                <option value="">Semua Enumerator</option>
                {enumeratorEmails.map((email) => (
                  <option key={email} value={email}>
                    {email}
                  </option>
                ))}
              </select>
            </div>

            {/* Komoditas */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">Komoditas</label>
              <select
                className="border rounded-lg px-3 py-2 text-sm outline-none bg-white border-gray-300 focus:ring-2 focus:ring-blue-500"
                value={filterKomoditas}
                onChange={(e) => setFilterKomoditas(e.target.value)}
              >
                <option value="">Semua Komoditas</option>
                {commodities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range Mulai */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">Periode Mulai Setelah</label>
              <input
                type="date"
                className="border rounded-lg px-3 py-2 text-sm outline-none bg-white border-gray-300 focus:ring-2 focus:ring-blue-500"
                value={filterPeriodeMulai}
                onChange={(e) => setFilterPeriodeMulai(e.target.value)}
              />
            </div>

            {/* Date Range Akhir */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">Periode Akhir Sebelum</label>
              <input
                type="date"
                className="border rounded-lg px-3 py-2 text-sm outline-none bg-white border-gray-300 focus:ring-2 focus:ring-blue-500"
                value={filterPeriodeAkhir}
                onChange={(e) => setFilterPeriodeAkhir(e.target.value)}
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
            {/* Show Deleted Toggle */}
            <label className="flex items-center gap-2 text-sm font-semibold text-red-650 cursor-pointer select-none">
              <input
                type="checkbox"
                className="rounded text-red-600 focus:ring-red-500 w-4 h-4 border-gray-300"
                checked={showDeleted}
                onChange={(e) => setShowDeleted(e.target.checked)}
              />
              <span>Tampilkan data terhapus (Soft-deleted)</span>
            </label>

            {/* Clear All Filters */}
            <button
              onClick={() => {
                setSearchTerm("");
                setFilterTipe("");
                setFilterEnumerator("");
                setFilterKomoditas("");
                setFilterStatus("");
                setFilterPeriodeMulai("");
                setFilterPeriodeAkhir("");
                setShowDeleted(false);
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Reset Semua Filter
            </button>
          </div>
        </section>

        {/* Database List Table */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 shadow-sm flex flex-col items-center justify-center gap-3">
            <LoadingSpinner size="md" />
            <span>Memuat database laporan...</span>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-2xl text-center shadow-sm">
            <p className="font-semibold">Kesalahan memuat database</p>
            <p className="text-xs mt-1">{error}</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 shadow-sm">
            Tidak ada laporan yang cocok dengan kriteria filter aktif.
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase border-b border-gray-150">
                      <th className="px-6 py-3">Responden</th>
                      <th className="px-6 py-3">Komoditas</th>
                      <th className="px-6 py-3">Periode</th>
                      <th className="px-6 py-3">Enumerator</th>
                      <th className="px-6 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredList.map((l) => {
                      const isReportDeleted = l.is_deleted === true || l.is_deleted === "TRUE";
                      return (
                        <tr
                          key={l.row_id}
                          onClick={() => navigate(`/admin/${l.row_id}`)}
                          className={`hover:bg-blue-50/10 cursor-pointer transition ${isReportDeleted ? "bg-red-50/20" : ""}`}
                        >
                          <td className="px-6 py-4">
                            <span className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                              {l.nama_responden}
                              {isReportDeleted && (
                                <Badge variant="danger" className="scale-90 origin-left">
                                  DIHAPUS
                                </Badge>
                              )}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {l.tipe_responden} • {l.kab_kota_responden}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-medium text-gray-750 block">{l.komoditas}</span>
                            <span className="text-[10px] text-gray-400">Satuan: {l.satuan}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-semibold text-gray-600">
                              {formatDateRange(l.periode_mulai, l.periode_akhir)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs text-gray-600 block truncate max-w-[150px]">{l.submitted_by}</span>
                            <span className="text-[9px] text-gray-450">{formatDateTime(l.submitted_at)}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <Badge variant={getStatusVariant(l.status_validasi)}>{l.status_validasi || "Lengkap"}</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="bg-gray-50 border-t border-gray-150 px-6 py-3 text-xs text-gray-400 font-semibold">
                Menampilkan {filteredList.length} dari total {laporanList.length} baris laporan.
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="flex flex-col gap-3 md:hidden">
              {filteredList.map((l) => {
                const isReportDeleted = l.is_deleted === true || l.is_deleted === "TRUE";
                return (
                  <div
                    key={l.row_id}
                    onClick={() => navigate(`/admin/${l.row_id}`)}
                    className={`bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-2 hover:border-blue-400 active:bg-gray-50 transition cursor-pointer ${
                      isReportDeleted ? "bg-red-50/10 border-red-200" : ""
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-gray-800 text-sm flex items-center gap-1.5 flex-wrap">
                          {l.nama_responden}
                          {isReportDeleted && (
                            <Badge variant="danger" className="scale-75 origin-left">
                              DIHAPUS
                            </Badge>
                          )}
                        </span>
                        <span className="text-[9px] text-gray-400">
                          {l.tipe_responden} • {l.kab_kota_responden}
                        </span>
                      </div>
                      <Badge variant={getStatusVariant(l.status_validasi)}>
                        {l.status_validasi || "Lengkap"}
                      </Badge>
                    </div>

                    <div className="flex justify-between text-xs border-t border-gray-100 pt-2 mt-1 gap-2 flex-wrap">
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase font-semibold">Komoditas</span>
                        <span className="font-medium text-gray-700 text-xs">{l.komoditas}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-gray-400 block text-[9px] uppercase font-semibold">Periode</span>
                        <span className="font-medium text-gray-700 text-xs">
                          {formatDateRange(l.periode_mulai, l.periode_akhir)}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-2 text-[10px] text-gray-400 flex justify-between items-center flex-wrap">
                      <span>Oleh: {l.submitted_by.split("@")[0]}</span>
                      <span>{formatDateTime(l.submitted_at).split(" ")[0]}</span>
                    </div>
                  </div>
                );
              })}
              <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 text-center text-xs text-gray-400 font-semibold shadow-sm">
                Menampilkan {filteredList.length} dari total {laporanList.length} baris laporan.
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
