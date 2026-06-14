// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import LoginPage       from "./pages/LoginPage";
import DashboardPage   from "./pages/DashboardPage";
import InputChoicePage from "./pages/InputChoicePage";
import FormAPage       from "./pages/FormAPage";
import FormBPage       from "./pages/FormBPage";
import RiwayatPage     from "./pages/RiwayatPage";
import DetailPage      from "./pages/DetailPage";
import AdminPage       from "./pages/AdminPage";

import { LoadingScreen } from "./components/ui/Loading";

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen message="Memverifikasi Sesi..." submessage="Memeriksa akun Google Anda" />;
  if (!user)   return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading)  return <LoadingScreen message="Memverifikasi Sesi..." submessage="Memeriksa akun Google Anda" />;
  if (!user)    return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
        <Route path="/input"     element={<RequireAuth><InputChoicePage /></RequireAuth>} />

        <Route path="/input/pb/a"        element={<RequireAuth><FormAPage tipe="PB" /></RequireAuth>} />
        <Route path="/input/pb/a/:rowId"  element={<RequireAuth><FormAPage tipe="PB" /></RequireAuth>} />
        <Route path="/input/pb/b"        element={<RequireAuth><FormBPage tipe="PB" /></RequireAuth>} />
        <Route path="/input/produsen/a"  element={<RequireAuth><FormAPage tipe="Produsen" /></RequireAuth>} />
        <Route path="/input/produsen/a/:rowId" element={<RequireAuth><FormAPage tipe="Produsen" /></RequireAuth>} />
        <Route path="/input/produsen/b"  element={<RequireAuth><FormBPage tipe="Produsen" /></RequireAuth>} />

        <Route path="/riwayat"     element={<RequireAuth><RiwayatPage /></RequireAuth>} />
        <Route path="/riwayat/:id" element={<RequireAuth><DetailPage /></RequireAuth>} />

        <Route path="/admin"     element={<RequireAdmin><AdminPage /></RequireAdmin>} />
        <Route path="/admin/:id" element={<RequireAdmin><DetailPage isAdmin /></RequireAdmin>} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
