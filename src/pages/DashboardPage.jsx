// src/pages/DashboardPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useLaporanList } from "../hooks/useLaporanList";
import { useProfilList } from "../hooks/useProfilList";
import { logout } from "../utils/firebase";
import Button from "../components/ui/Button";
import { LoadingScreen } from "../components/ui/Loading";
import Modal from "../components/ui/Modal";
import Toast from "../components/ui/Toast";
import Footer from "../components/layout/Footer";

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // Load submissions and profiles count for stats
  const { laporanList, loading: loadingLaporan } = useLaporanList();
  const { profiles: profilesPB, loading: loadingPB } = useProfilList("PB");
  const { profiles: profilesProdusen, loading: loadingProdusen } = useProfilList("Produsen");

  const isLoading = loadingLaporan || loadingPB || loadingProdusen;

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await logout();
      setShowLogoutModal(false);
      navigate("/login");
    } catch (err) {
      console.error("Logout gagal", err);
      setToast({ message: `Gagal keluar: ${err.message}`, type: "error" });
    } finally {
      setLogoutLoading(false);
    }
  };

  if (isLoading) {
    return (
      <LoadingScreen
        message="Memuat Dashboard..."
        submessage="Menghubungkan ke basis data Google Sheets"
      />
    );
  }

  // Filter user's active submissions (excluding soft-deleted)
  const myActiveLaporan = laporanList.filter(
    (l) => l.submitted_by === user?.email && l.is_deleted !== true && l.is_deleted !== "TRUE"
  );

  // Weekly submission counter
  const getWeeklyCount = () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return myActiveLaporan.filter((l) => new Date(l.submitted_at) >= oneWeekAgo).length;
  };

  const weeklySubmissions = getWeeklyCount();
  const totalMySubmissions = myActiveLaporan.length;

  // Filter user's submitted profiles
  const totalPB = profilesPB.filter(
    (p) => p.submitted_by === user?.email && p.is_deleted !== true && p.is_deleted !== "TRUE"
  ).length;
  const totalProdusen = profilesProdusen.filter(
    (p) => p.submitted_by === user?.email && p.is_deleted !== true && p.is_deleted !== "TRUE"
  ).length;

  const totalProfiles = totalPB + totalProdusen;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white text-lg font-black shadow-md shadow-blue-500/10">
              T
            </div>
            <div>
              <span className="font-bold text-gray-800 text-sm block leading-none">
                TIRTA System
              </span>
              <span className="text-[10px] text-gray-400">Dashboard </span>
            </div>
          </div>
          <Button variant="ghost" onClick={() => setShowLogoutModal(true)} className="text-xs text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg font-medium">
            Keluar
          </Button>
        </div>
      </nav>

      {/* Main Content Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        
        {/* User Profile / Hero Greeting Section */}
        <section className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
          {/* Subtle background circles */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs text-blue-100 uppercase tracking-widest font-semibold">
                Selamat Datang Kembali,
              </span>
              <h2 className="text-2xl font-bold mt-1 tracking-tight">
                {user?.displayName || user?.email?.split("@")[0] || "Enumerator"}
              </h2>
              <p className="text-xs text-blue-150 mt-1 font-medium text-blue-200/90">
                {user?.email}
              </p>
            </div>
            
            <div className="flex items-center gap-2 self-start md:self-center">
              <span className="px-3 py-1 text-xs font-semibold bg-white/25 border border-white/20 rounded-full backdrop-blur-sm">
                Role: {isAdmin ? "Admin Pusat" : "Enumerator Lapangan"}
              </span>
            </div>
          </div>
        </section>

        {/* Statistics Grid */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
              Input Minggu Ini
            </span>
            <span className="text-2xl font-black text-gray-800 mt-2">
              {loadingLaporan ? "..." : weeklySubmissions}
            </span>
            <span className="text-[10px] text-gray-400 mt-1">7 hari terakhir</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
              Total Laporan Saya
            </span>
            <span className="text-2xl font-black text-blue-600 mt-2">
              {loadingLaporan ? "..." : totalMySubmissions}
            </span>
            <span className="text-[10px] text-gray-400 mt-1">Laporan Mingguan</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
              Profil Responden
            </span>
            <span className="text-2xl font-black text-indigo-600 mt-2">
              {loadingPB || loadingProdusen ? "..." : totalProfiles}
            </span>
            <span className="text-[10px] text-gray-400 mt-1">Terdaftar oleh saya</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col col-span-2 md:col-span-1 bg-blue-50/30 border-blue-100">
            <span className="text-[10px] font-semibold text-blue-700 uppercase tracking-wider block">
              Target Periode
            </span>
            <span className="text-sm font-bold text-gray-850 mt-3.5 leading-tight">
              Survei Arus 2026
            </span>
            <span className="text-[10px] text-blue-500 font-semibold mt-1">Status: Aktif</span>
          </div>
        </section>

        {/* Quick Access Menu / Actions */}
        <section className="flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">
            Pilihan Menu
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Card 1: Input Baru */}
            <div
              onClick={() => navigate("/input")}
              className="bg-white hover:bg-blue-50/10 border border-gray-200 hover:border-blue-300 rounded-3xl p-6 shadow-sm hover:shadow-md transition cursor-pointer flex gap-4 group"
            >
              <div className="w-12 h-12 bg-blue-100 group-hover:bg-blue-600 rounded-2xl flex items-center justify-center text-blue-600 group-hover:text-white transition duration-200 shrink-0">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="flex flex-col">
                <h4 className="font-bold text-gray-800 text-base group-hover:text-blue-800 transition-colors">
                  Input Data Baru
                </h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Isi data Profil Usaha (Bagian A) Responden Baru, atau laporkan Laporan Mingguan (Bagian B).
                </p>
              </div>
            </div>

            {/* Card 2: Riwayat Saya */}
            <div
              onClick={() => navigate("/riwayat")}
              className="bg-white hover:bg-indigo-50/10 border border-gray-200 hover:border-indigo-300 rounded-3xl p-6 shadow-sm hover:shadow-md transition cursor-pointer flex gap-4 group"
            >
              <div className="w-12 h-12 bg-indigo-100 group-hover:bg-indigo-600 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:text-white transition duration-200 shrink-0">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div className="flex flex-col">
                <h4 className="font-bold text-gray-800 text-base group-hover:text-indigo-800 transition-colors">
                  Riwayat Submission
                </h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Lihat, edit kembali, atau tandai (soft-delete) laporan mingguan dan profil responden yang sudah Anda submit.
                </p>
              </div>
            </div>

            {/* Card 3: Admin Panel (Restricted) */}
            {isAdmin && (
              <div
                onClick={() => navigate("/admin")}
                className="bg-white hover:bg-emerald-50/10 border border-emerald-100 hover:border-emerald-300 rounded-3xl p-6 shadow-sm hover:shadow-md transition cursor-pointer flex gap-4 group md:col-span-2"
              >
                <div className="w-12 h-12 bg-emerald-100 group-hover:bg-emerald-600 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:text-white transition duration-200 shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-gray-800 text-base group-hover:text-emerald-800 transition-colors">
                      Admin Panel Utama
                    </h4>
                    <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded uppercase">
                      Pusat Kontrol
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Lihat database menyeluruh, filter data arus pedagang besar/produsen DIY, edit/hapus data siapapun, pulihkan baris audit, dan ekspor data CSV siap guna.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <Modal title="Konfirmasi Keluar" onClose={() => setShowLogoutModal(false)}>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-600 leading-relaxed">
              Apakah Anda yakin ingin keluar dari sistem? Anda harus masuk kembali menggunakan akun Google Anda untuk dapat mengakses dashboard dan form survei.
            </p>
            <div className="flex gap-3 justify-end mt-2">
              <Button variant="secondary" onClick={() => setShowLogoutModal(false)}>
                Batal
              </Button>
              <Button variant="danger" loading={logoutLoading} onClick={handleLogout}>
                Ya, Keluar
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Toast Notification */}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
