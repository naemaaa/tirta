// src/pages/InputChoicePage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Footer from "../components/layout/Footer";

export default function InputChoicePage() {
  const navigate = useNavigate();
  const [selectedPath, setSelectedPath] = useState(null); // { tipe: 'PB'|'Produsen', bagian: 'A'|'B' }

  const handleSelect = (tipe, bagian) => {
    setSelectedPath({ tipe, bagian });
  };

  const handleConfirm = () => {
    if (!selectedPath) return;
    const { tipe, bagian } = selectedPath;
    const path = `/input/${tipe.toLowerCase()}/${bagian.toLowerCase()}`;
    setSelectedPath(null);
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-gray-400 hover:text-gray-600 flex items-center gap-1 shrink-0 text-sm font-medium transition"
          >
            <span className="text-lg">←</span>
            <span className="hidden sm:inline">Dashboard</span>
          </button>
          <div>
            <h1 className="text-base font-semibold text-gray-800">
              Pilih Tipe Responden & Kuesioner
            </h1>
            <p className="text-xs text-gray-500">Tentukan klasifikasi data survei yang akan diinput</p>
          </div>
        </div>
      </div>

      {/* Main Choice Cards Grid */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        
        {/* Pedagang Besar Section */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 border border-blue-100">
              <svg className="w-5.5 h-5.5 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">Kelompok Pedagang Besar (PB)</h2>
              <p className="text-xs text-gray-400">
                Grosir, distributor, agen resmi, dan pemasok bahan pokok strategis DIY.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
            <button
              onClick={() => handleSelect("PB", "A")}
              className="p-4 text-left border border-gray-200 hover:border-blue-500 rounded-2xl hover:bg-blue-50/10 transition group"
            >
              <span className="text-xs font-bold text-blue-600 block">Bagian A</span>
              <span className="font-bold text-sm text-gray-800 group-hover:text-blue-800 mt-1 block">
                Input Profil Usaha PB
              </span>
              <span className="text-[10px] text-gray-400 block mt-1">
                Diisi hanya sekali saat enumerator pertama kali mengunjungi usaha.
              </span>
            </button>

            <button
              onClick={() => handleSelect("PB", "B")}
              className="p-4 text-left border border-gray-200 hover:border-blue-500 rounded-2xl hover:bg-blue-50/10 transition group"
            >
              <span className="text-xs font-bold text-blue-600 block">Bagian B</span>
              <span className="font-bold text-sm text-gray-800 group-hover:text-blue-800 mt-1 block">
                Input Laporan Mingguan PB
              </span>
              <span className="text-[10px] text-gray-400 block mt-1">
                Laporan komoditas mingguan (stok awal, pasokan masuk, keluar, susut, dll).
              </span>
            </button>
          </div>
        </div>

        {/* Produsen Section */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 border border-indigo-100">
              <svg className="w-5.5 h-5.5 text-indigo-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M12 7c-2-1.5-4 0-4 3s2.5 3.5 4 1.5M12 7c2-1.5 4 0 4 3s-2.5 3.5-4 1.5M12 12c-2-1.5-4 0-4 3s2.5 3.5 4 1.5M12 12c2-1.5 4 0 4 3s-2.5 3.5-4 1.5" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">Kelompok Produsen</h2>
              <p className="text-xs text-gray-400">
                Petani, peternak mandiri, RPA/RPH, kelompok tani, atau pelaku usaha produksi pangan DIY.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
            <button
              onClick={() => handleSelect("Produsen", "A")}
              className="p-4 text-left border border-gray-200 hover:border-indigo-500 rounded-2xl hover:bg-indigo-50/10 transition group"
            >
              <span className="text-xs font-bold text-indigo-600 block">Bagian A</span>
              <span className="font-bold text-sm text-gray-800 group-hover:text-indigo-800 mt-1 block">
                Input Profil Produsen
              </span>
              <span className="text-[10px] text-gray-400 block mt-1">
                Profil kapasitas lahan, musim puncak, pembeli utama, dan modal angkut.
              </span>
            </button>

            <button
              onClick={() => handleSelect("Produsen", "B")}
              className="p-4 text-left border border-gray-200 hover:border-indigo-500 rounded-2xl hover:bg-indigo-50/10 transition group"
            >
              <span className="text-xs font-bold text-indigo-600 block">Bagian B</span>
              <span className="font-bold text-sm text-gray-800 group-hover:text-indigo-800 mt-1 block">
                Input Laporan Mingguan Produsen
              </span>
              <span className="text-[10px] text-gray-400 block mt-1">
                Laporan produksi mingguan (stok awal, volume produksi, terjual, kendala tani).
              </span>
            </button>
          </div>
        </div>

      </div>

      {/* Confirmation Modal */}
      {selectedPath && (
        <Modal title="Konfirmasi Pemilihan" onClose={() => setSelectedPath(null)}>
          <p className="text-sm text-gray-600 mb-5">
            Anda telah memilih untuk melakukan pengisian{" "}
            <span className="font-bold text-gray-800">
              Bagian {selectedPath.bagian}
            </span>{" "}
            untuk responden kelompok{" "}
            <span className="font-bold text-gray-800">
              {selectedPath.tipe === "PB" ? "Pedagang Besar (PB)" : "Produsen"}
            </span>
            . Apakah Anda yakin ingin melanjutkan ke lembar kuesioner?
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setSelectedPath(null)}>
              Kembali
            </Button>
            <Button onClick={handleConfirm}>
              Lanjutkan
            </Button>
          </div>
        </Modal>
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}
