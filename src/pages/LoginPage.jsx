// src/pages/LoginPage.jsx
import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { loginWithGoogle } from "../utils/firebase";
import Button from "../components/ui/Button";
import Toast from "../components/ui/Toast";
import { LoadingScreen } from "../components/ui/Loading";

export default function LoginPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [loginLoading, setLoginLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // If user is already logged in, redirect to dashboard
  if (loading) {
    return <LoadingScreen message="Memverifikasi Sesi..." submessage="Memeriksa status login Google Anda" />;
  }
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async () => {
    setLoginLoading(true);
    try {
      await loginWithGoogle();
      setToast({ message: "Login berhasil! Mengalihkan...", type: "success" });
      setTimeout(() => navigate("/dashboard"), 1000);
    } catch (err) {
      setToast({ message: `Login gagal: ${err.message}`, type: "error" });
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex items-center justify-center p-4">
      {/* Decorative blurred background shapes */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl -z-10 animate-pulse delay-700"></div>

      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl w-full max-w-md p-8 shadow-2xl flex flex-col items-center">
        {/* App Logo Emblem */}
        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-blue-500/30 mb-5 tracking-tight">
          T
        </div>

        <h1 className="text-xl font-bold text-white text-center tracking-tight">
          TIRTA Input System
        </h1>
        <p className="text-xs text-blue-200/80 text-center mt-2 leading-relaxed max-w-xs">
          Sistem Input Data Survei Arus Perdagangan Komoditas Strategis DIY 2026
        </p>

        <div className="w-full border-t border-white/10 my-6"></div>

        <div className="flex flex-col gap-4 w-full">
          <p className="text-xs text-white/60 text-center font-medium">
            Masuk sebagai Enumerator atau Admin menggunakan Akun Google resmi Anda.
          </p>

          <Button
            onClick={handleLogin}
            loading={loginLoading}
            variant="white"
            className="w-full font-semibold shadow-md py-3 transition duration-200"
          >
            {!loginLoading && (
              <svg className="w-5 h-5 mr-1" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69a5.74 5.74 0 0 1-2.48 3.77v3.13h4.01c2.34-2.16 3.69-5.32 3.69-8.75z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-4.01-3.13c-1.12.75-2.55 1.2-3.95 1.2-3.04 0-5.61-2.05-6.53-4.82H1.31v3.23A12.01 12.01 0 0 0 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.47 14.34a7.18 7.18 0 0 1 0-4.68V6.43H1.31a12.01 12.01 0 0 0 0 11.14l4.16-3.23z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.97 11.97 0 0 0 12 0 12.01 12.01 0 0 0 1.31 6.43l4.16 3.23c.92-2.77 3.49-4.82 6.53-4.82z"
                />
              </svg>
            )}
            Masuk dengan Google
          </Button>
        </div>

        <div className="mt-8 flex flex-col gap-1 text-[10px] text-white/40 text-center font-medium">
          <span>Dikelola oleh Tim Pengolah Data & GIS Dashboard TIRTA DIY</span>
          {import.meta.env.VITE_ADMIN_WHATSAPP && (
            <a
              href={`https://wa.me/${import.meta.env.VITE_ADMIN_WHATSAPP}?text=Halo%20Admin%2520TIRTA%2520System%252C%2520saya%2520butuh%2520bantuan%2520terkait%2520aplikasi.`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:text-white hover:underline font-semibold mt-0.5 transition duration-150"
            >
              Butuh bantuan? Hubungi Admin via WhatsApp
            </a>
          )}
        </div>
      </div>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
