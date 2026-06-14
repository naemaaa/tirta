// src/utils/api.js

const BASE_URL = import.meta.env.VITE_APPS_SCRIPT_URL;
const SECRET   = import.meta.env.VITE_SECRET_KEY;

async function post(action, data) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({ secret: SECRET, action, data }),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || "Request gagal");
  return json;
}

async function get(action, params = {}) {
  const url = new URL(BASE_URL);
  url.searchParams.set("secret", SECRET);
  url.searchParams.set("action", action);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res  = await fetch(url.toString());
  const json = await res.json();
  if (!json.success) throw new Error(json.error || "Request gagal");
  return json;
}

// ---- Profil ----
export const submitProfilPB       = (data) => post("SUBMIT_PROFIL_PB", data);
export const submitProfilProdusen = (data) => post("SUBMIT_PROFIL_PRODUSEN", data);
export const getProfilPB          = ()     => get("GET_PROFIL_PB");
export const getProfilProdusen    = ()     => get("GET_PROFIL_PRODUSEN");

// ---- Laporan ----
export const submitLaporan        = (data) => post("SUBMIT_LAPORAN", data);
export const getLaporanRingkasan  = ()     => get("GET_LAPORAN_RINGKASAN");
export const getArusMasuk         = ()     => get("GET_ARUS_MASUK");
export const getArusKeluar        = ()     => get("GET_ARUS_KELUAR");

// ---- Stok carry-over ----
export const getStokAkhirTerakhir = (id_responden, komoditas) =>
  get("GET_STOK_AKHIR_TERAKHIR", { id_responden, komoditas });

// ---- Edit & Delete ----
export const updateRow  = (sheet_name, row_id, updates, edited_by) =>
  post("UPDATE_ROW", { sheet_name, row_id, updates, edited_by });

export const updateLaporan = (row_id, data, edited_by) =>
  post("UPDATE_LAPORAN", { row_id, ...data, edited_by });

export const softDelete = (row_id, reason, deleted_by) =>
  post("SOFT_DELETE", { row_id, reason, deleted_by });

// ---- All data (admin) ----
export const getAllData = () => get("GET_ALL");
