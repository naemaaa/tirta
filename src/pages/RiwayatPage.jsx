// src/pages/RiwayatPage.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useLaporanList } from "../hooks/useLaporanList";
import { useProfilList } from "../hooks/useProfilList";
import { formatDateRange, formatDateTime } from "../utils/helpers";
import { updateRow } from "../utils/api";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Toast from "../components/ui/Toast";
import { LoadingSpinner } from "../components/ui/Loading";

export default function RiwayatPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { laporanList, loading: laporanLoading, error: laporanError, refresh: refreshLaporan } = useLaporanList();
  const { profiles: profilesPB, loading: loadingPB, error: errorPB, refresh: refreshPB } = useProfilList("PB");
  const { profiles: profilesProdusen, loading: loadingProdusen, error: errorProdusen, refresh: refreshProdusen } = useProfilList("Produsen");

  const [activeTab, setActiveTab] = useState("profil");
  const [searchTerm, setSearchTerm] = useState("");
  const [profileToDelete, setProfileToDelete] = useState(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleDeleteProfile = async () => {
    if (!profileToDelete) return;
    setDeleteLoading(true);
    try {
      const sheetName = profileToDelete.tipe === "Produsen" ? "profil_Produsen" : "profil_PB";
      await updateRow(
        sheetName,
        profileToDelete.row_id,
        { is_deleted: true, delete_reason: deleteReason },
        user.email
      );
      setToast({ message: "Profil responden berhasil dihapus!", type: "success" });
      setProfileToDelete(null);
      setDeleteReason("");
      refreshPB();
      refreshProdusen();
    } catch (err) {
      setToast({ message: `Gagal menghapus profil: ${err.message}`, type: "error" });
    } finally {
      setDeleteLoading(false);
    }
  };

  const refreshAll = () => {
    refreshLaporan();
    refreshPB();
    refreshProdusen();
  };

  // Trigger refresh on mount to ensure fresh data
  useEffect(() => {
    refreshAll();
  }, []);

  // Filter: only active reports submitted by current user (exclude soft-deleted)
  const myLaporan = laporanList.filter(
    (l) =>
      l.submitted_by === user?.email &&
      l.is_deleted !== true &&
      l.is_deleted !== "TRUE"
  );

  // Search filter for Reports
  const filteredLaporan = myLaporan.filter(
    (l) =>
      l.nama_responden?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.komoditas?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.kab_kota_responden?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter & Unify: user's submitted profiles
  const myProfiles = [
    ...profilesPB
      .filter((p) => p.submitted_by === user?.email)
      .map((p) => ({
        row_id: p.row_id,
        nama: p.nama_usaha,
        tipe: "Pedagang Besar",
        komoditas: p.komoditas_utama,
        kab_kota: p.kab_kota,
        kecamatan: p.kecamatan,
        submitted_at: p.submitted_at,
      })),
    ...profilesProdusen
      .filter((p) => p.submitted_by === user?.email)
      .map((p) => ({
        row_id: p.row_id,
        nama: p.nama_produsen,
        tipe: "Produsen",
        komoditas: p.tipe_komoditas,
        kab_kota: p.kab_kota,
        kecamatan: p.kecamatan,
        submitted_at: p.submitted_at,
      })),
  ];
  myProfiles.sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at));

  // Search filter for Profiles
  const filteredProfiles = myProfiles.filter(
    (p) =>
      p.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.komoditas?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.kab_kota?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.kecamatan?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const loading = laporanLoading || loadingPB || loadingProdusen;
  const error = laporanError || errorPB || errorProdusen;

  const getStatusVariant = (status) => {
    if (status === "Lengkap") return "success";
    if (status === "Perlu klarifikasi") return "warning";
    return "default";
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="text-gray-400 hover:text-gray-600 flex items-center gap-1 shrink-0 text-sm font-medium transition"
            >
              <span className="text-lg">←</span>
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <div>
              <h1 className="text-base font-semibold text-gray-800">
                Riwayat Submission Saya
              </h1>
              <p className="text-xs text-gray-500">Laporan mingguan dan profil responden yang Anda kirim</p>
            </div>
          </div>
          <Button onClick={refreshAll} disabled={loading} variant="secondary" className="px-3 py-1.5 text-xs">
            {loading ? "Memuat..." : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col gap-4">
        
        {/* Tab Switcher */}
        <div className="flex border-b border-gray-200 gap-2 px-1">
          <button
            onClick={() => {
              setActiveTab("profil");
              setSearchTerm("");
            }}
            className={`py-2.5 px-4 font-bold text-xs border-b-2 transition -mb-px ${
              activeTab === "profil"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-450 hover:text-gray-650"
            }`}
          >
            Profil Responden ({myProfiles.length})
          </button>
          <button
            onClick={() => {
              setActiveTab("laporan");
              setSearchTerm("");
            }}
            className={`py-2.5 px-4 font-bold text-xs border-b-2 transition -mb-px ${
              activeTab === "laporan"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            Laporan Mingguan ({myLaporan.length})
          </button>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-3">
          <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder={
              activeTab === "laporan"
                ? "Cari responden, komoditas, kab/kota..."
                : "Cari nama responden/usaha, komoditas utama, lokasi..."
            }
            className="w-full text-sm outline-none bg-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm("")} className="text-gray-400 hover:text-gray-600 text-xs">
              ✕ Clear
            </button>
          )}
        </div>

        {/* Content Body */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 shadow-sm flex flex-col items-center justify-center gap-3">
            <LoadingSpinner size="md" />
            <span>Memuat riwayat laporan...</span>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-6 text-center shadow-sm">
            <p className="font-semibold">Terjadi Kesalahan</p>
            <p className="text-xs mt-1">{error}</p>
            <Button onClick={refreshAll} className="mt-3 text-xs" variant="danger">
              Coba Lagi
            </Button>
          </div>
        ) : activeTab === "laporan" ? (
          filteredLaporan.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 shadow-sm">
              <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
              {searchTerm ? (
                <p className="text-sm">Tidak menemukan hasil pencarian untuk "{searchTerm}"</p>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-gray-700">Belum ada submission aktif</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Mulai laporkan survei arus perdagangan komoditas Anda.
                  </p>
                  <Button onClick={() => navigate("/input")} className="mt-4 text-xs">
                    Mulai Input Data
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table View for Reports */}
              <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-150">
                      <th className="px-6 py-3">Responden</th>
                      <th className="px-6 py-3">Komoditas</th>
                      <th className="px-6 py-3">Periode</th>
                      <th className="px-6 py-3">Dikirim Pada</th>
                      <th className="px-6 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredLaporan.map((l) => (
                      <tr
                        key={l.row_id}
                        onClick={() => navigate(`/riwayat/${l.row_id}`)}
                        className="hover:bg-blue-50/10 cursor-pointer transition"
                      >
                        <td className="px-6 py-4">
                          <span className="font-bold text-gray-800 text-sm block">
                            {l.nama_responden}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            {l.tipe_responden} • {l.kab_kota_responden}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-gray-700 block">
                            {l.komoditas}
                          </span>
                          <span className="text-[10px] text-gray-400">Satuan: {l.satuan}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-semibold text-gray-600 block">
                            {formatDateRange(l.periode_mulai, l.periode_akhir)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[11px] text-gray-500 block">
                            {formatDateTime(l.submitted_at)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={getStatusVariant(l.status_validasi)}>
                            {l.status_validasi || "Lengkap"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View for Reports */}
              <div className="flex flex-col gap-3 md:hidden">
                {filteredLaporan.map((l) => (
                  <div
                    key={l.row_id}
                    onClick={() => navigate(`/riwayat/${l.row_id}`)}
                    className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-2 hover:border-blue-400 active:bg-gray-50 transition cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-gray-800 text-sm block">
                          {l.nama_responden}
                        </span>
                        <span className="text-[9px] text-gray-400">
                          {l.tipe_responden} • {l.kab_kota_responden}
                        </span>
                      </div>
                      <Badge variant={getStatusVariant(l.status_validasi)}>
                        {l.status_validasi || "Lengkap"}
                      </Badge>
                    </div>
                    
                    <div className="flex justify-between text-xs border-t border-gray-100 pt-2 mt-1">
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase font-semibold">Komoditas</span>
                        <span className="font-medium text-gray-700">{l.komoditas}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-gray-400 block text-[9px] uppercase font-semibold">Periode</span>
                        <span className="font-medium text-gray-700">
                          {formatDateRange(l.periode_mulai, l.periode_akhir)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )
        ) : (
          filteredProfiles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 shadow-sm">
              <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              {searchTerm ? (
                <p className="text-sm">Tidak menemukan hasil pencarian untuk "{searchTerm}"</p>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-gray-700">Belum ada profil responden terdaftar</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Silakan daftarkan profil Pedagang Besar atau Produsen baru terlebih dahulu.
                  </p>
                  <Button onClick={() => navigate("/input")} className="mt-4 text-xs">
                    Daftarkan Responden
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table View for Profiles */}
              <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-150">
                      <th className="px-6 py-3">Nama Responden / Usaha</th>
                      <th className="px-6 py-3">Tipe</th>
                      <th className="px-6 py-3">Komoditas Utama</th>
                      <th className="px-6 py-3">Lokasi</th>
                      <th className="px-6 py-3">Terdaftar Pada</th>
                      <th className="px-6 py-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredProfiles.map((p) => (
                      <tr
                        key={p.row_id}
                        className="hover:bg-blue-50/10 transition"
                      >
                        <td className="px-6 py-4">
                          <span className="font-bold text-gray-800 text-sm block">
                            {p.nama}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={p.tipe === "Produsen" ? "info" : "default"}>
                            {p.tipe}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-gray-700 block">
                            {p.komoditas}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-semibold text-gray-600 block">
                            {p.kecamatan}, {p.kab_kota}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[11px] text-gray-500 block">
                            {formatDateTime(p.submitted_at)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => navigate(`/input/${p.tipe === "Produsen" ? "produsen" : "pb"}/a/${p.row_id}`)}
                              className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg transition"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setProfileToDelete(p)}
                              className="text-xs font-bold text-red-650 hover:text-red-800 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg transition"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View for Profiles */}
              <div className="flex flex-col gap-3 md:hidden">
                {filteredProfiles.map((p) => (
                  <div
                    key={p.row_id}
                    className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-2 transition"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-gray-800 text-sm block">
                          {p.nama}
                        </span>
                        <span className="text-[9px] text-gray-400">
                          {p.kecamatan} • {p.kab_kota}
                        </span>
                      </div>
                      <Badge variant={p.tipe === "Produsen" ? "info" : "default"}>
                        {p.tipe}
                      </Badge>
                    </div>
                    
                    <div className="flex justify-between text-xs border-t border-gray-100 pt-2 mt-1">
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase font-semibold">Komoditas Utama</span>
                        <span className="font-medium text-gray-700">{p.komoditas}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-gray-400 block text-[9px] uppercase font-semibold">Terdaftar Pada</span>
                        <span className="font-medium text-gray-700 block text-[10px]">
                          {formatDateTime(p.submitted_at).split(",")[0]}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-2.5 mt-2">
                      <button
                        onClick={() => navigate(`/input/${p.tipe === "Produsen" ? "produsen" : "pb"}/a/${p.row_id}`)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition flex-1 text-center"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setProfileToDelete(p)}
                        className="text-xs font-bold text-red-650 hover:text-red-850 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition flex-1 text-center"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )
        )}
      </div>

      {/* Modal Hapus Profil */}
      {profileToDelete && (
        <Modal
          title="Hapus Profil Responden"
          onClose={() => {
            setProfileToDelete(null);
            setDeleteReason("");
          }}
        >
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus profil responden <strong>{profileToDelete.nama}</strong> ({profileToDelete.tipe})?
              Data akan diarsipkan dan disembunyikan dari sistem aktif.
            </p>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500">
                Alasan Penghapusan <span className="text-red-500">*</span>
              </label>
              <textarea
                className="border rounded-lg p-2.5 text-sm outline-none border-gray-300 focus:ring-2 focus:ring-blue-500 bg-white"
                placeholder="Tulis alasan mengapa profil responden ini dihapus..."
                rows="3"
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
              />
            </div>
            <div className="flex gap-3 justify-end mt-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setProfileToDelete(null);
                  setDeleteReason("");
                }}
              >
                Batal
              </Button>
              <Button
                variant="danger"
                disabled={!deleteReason.trim()}
                loading={deleteLoading}
                onClick={handleDeleteProfile}
              >
                Ya, Hapus
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Toast notifications */}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
