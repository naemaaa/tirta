// ============================================================
// TIRTA Input System — Google Apps Script Backend
// ============================================================
// Deploy sebagai: Web App
// Execute as: Me
// Who has access: Anyone
// Setelah deploy, copy Web App URL ke .env React sebagai VITE_APPS_SCRIPT_URL
// ============================================================

const SECRET_KEY = "jayajayajaya"; // ganti sebelum deploy!

const SHEET_NAMES = {
  PROFIL_PB:              "profil_PB",
  PROFIL_PRODUSEN:        "profil_Produsen",
  LAPORAN_RINGKASAN:      "laporan_ringkasan",
  ARUS_MASUK:             "arus_masuk",
  ARUS_KELUAR:            "arus_keluar",
  REF_KOMODITAS:          "REF_Komoditas",
  REF_WILAYAH:            "REF_Wilayah",
  REF_KECAMATAN:          "REF_Kecamatan",
  REF_KALENDER:           "REF_Kalender",
  REF_SATUAN:             "REF_Satuan",
  REF_KONSUMSI:           "REF_Konsumsi",
  REF_KONVERSI_KOMODITAS: "REF_Konversi_Komoditas",
};

// ============================================================
// ENTRY POINTS
// ============================================================

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);

    if (payload.secret !== SECRET_KEY) {
      return jsonResponse({ success: false, error: "Unauthorized" }, 401);
    }

    const { action, data } = payload;

    switch (action) {
      case "SUBMIT_PROFIL_PB":         return submitProfilPB(data);
      case "SUBMIT_PROFIL_PRODUSEN":   return submitProfilProdusen(data);
      case "SUBMIT_LAPORAN":           return submitLaporan(data);
      case "UPDATE_LAPORAN":           return updateLaporan(data);
      case "UPDATE_ROW":               return updateRow(data);
      case "SOFT_DELETE":              return softDelete(data);
      default:
        return jsonResponse({ success: false, error: "Unknown action" }, 400);
    }
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

function doGet(e) {
  try {
    const params = e.parameter;

    if (params.secret !== SECRET_KEY) {
      return jsonResponse({ success: false, error: "Unauthorized" }, 401);
    }

    const { action } = params;

    switch (action) {
      case "GET_PROFIL_PB":           return getSheet(SHEET_NAMES.PROFIL_PB);
      case "GET_PROFIL_PRODUSEN":     return getSheet(SHEET_NAMES.PROFIL_PRODUSEN);
      case "GET_LAPORAN_RINGKASAN":   return getSheet(SHEET_NAMES.LAPORAN_RINGKASAN);
      case "GET_ARUS_MASUK":          return getSheet(SHEET_NAMES.ARUS_MASUK);
      case "GET_ARUS_KELUAR":         return getSheet(SHEET_NAMES.ARUS_KELUAR);
      case "GET_REF_KOMODITAS":       return getSheet(SHEET_NAMES.REF_KOMODITAS);
      case "GET_REF_WILAYAH":         return getSheet(SHEET_NAMES.REF_WILAYAH);
      case "GET_REF_KECAMATAN":       return getSheet(SHEET_NAMES.REF_KECAMATAN);
      case "GET_REF_KALENDER":        return getSheet(SHEET_NAMES.REF_KALENDER);
      case "GET_REF_SATUAN":          return getSheet(SHEET_NAMES.REF_SATUAN);
      case "GET_REF_KONSUMSI":        return getSheet(SHEET_NAMES.REF_KONSUMSI);
      case "GET_REF_KONVERSI":        return getSheet(SHEET_NAMES.REF_KONVERSI_KOMODITAS);
      case "GET_STOK_AKHIR_TERAKHIR": return getStokAkhirTerakhir(params);
      case "GET_ALL":                 return getAllData();
      default:
        return jsonResponse({ success: false, error: "Unknown action" }, 400);
    }
  } catch (err) {
    return jsonResponse({ success: false, error: err.message }, 500);
  }
}

// ============================================================
// SUBMIT ACTIONS
// ============================================================

function submitProfilPB(data) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.PROFIL_PB);
  const id    = generateUUID();
  const now   = new Date().toISOString();

  const row = [
    id,
    data.submitted_by,
    now,
    "", // last_edited_by
    "", // last_edited_at
    false, // is_deleted
    "", // delete_reason
    data.nama_usaha,
    data.nama_narasumber,
    data.alamat,
    data.kab_kota,
    data.kecamatan,
    data.latitude,
    data.longitude,
    data.lama_usaha_tahun,
    data.posisi_usaha,
    data.komoditas_utama,
    data.satuan_utama,
    data.no_hp,
    data.asal_pasokan,
    data.daerah_asal_terbesar,
    data.jenis_pemasok,
    data.pemasok_tetap,
    data.frekuensi_masuk,
    data.ketergantungan_luar_diy,
    data.sistem_pembelian,
    data.cara_pengiriman_masuk,
    data.kapasitas_normal,
    data.kapasitas_satuan_periode,
    data.pembeli_utama,
    data.wilayah_pemasaran,
    data.daerah_tujuan_utama,
    data.sistem_penjualan,
    data.moda_transportasi,
    data.ada_grade,
    data.pencatatan,
    data.media_laporan,
    data.kontak_pic,
    data.catatan_keluar_diy,
  ];

  sheet.appendRow(row);

  // Overwrite latitude & longitude dengan setValue untuk menghindari bug locale parsing di Google Sheets
  const lastRow = sheet.getLastRow();
  const header = sheet.getDataRange().getValues()[0];
  const latCol = header.indexOf("latitude");
  const lngCol = header.indexOf("longitude");
  if (latCol >= 0) sheet.getRange(lastRow, latCol + 1).setValue(data.latitude);
  if (lngCol >= 0) sheet.getRange(lastRow, lngCol + 1).setValue(data.longitude);

  return jsonResponse({ success: true, row_id: id });
}

function submitProfilProdusen(data) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.PROFIL_PRODUSEN);
  const id    = generateUUID();
  const now   = new Date().toISOString();

  const row = [
    id,
    data.submitted_by,
    now,
    "",
    "",
    false,
    "",
    data.nama_produsen,
    data.nama_narasumber,
    data.alamat,
    data.kab_kota,
    data.kecamatan,
    data.latitude,
    data.longitude,
    data.lama_usaha_tahun,
    data.status_usaha,
    data.tipe_komoditas,
    data.satuan_utama,
    data.no_hp,
    data.luas_lahan,
    data.kapasitas_normal,
    data.kapasitas_satuan_periode,
    data.periode_produksi,
    data.puncak_produksi,
    data.produksi_terendah,
    data.dipengaruhi_musim,
    data.input_paling_penting,
    data.estimasi_produksi_per_tahun,
    data.pembeli_utama,
    data.tujuan_utama,
    data.daerah_tujuan_1,
    data.proporsi_tujuan_1,
    data.daerah_tujuan_2 || "",
    data.proporsi_tujuan_2 || "",
    data.daerah_tujuan_3 || "",
    data.proporsi_tujuan_3 || "",
    data.moda_angkut,
    data.pencatatan_produksi,
    data.media_laporan,
    data.kontak_pic,
    data.catatan_keluar_diy,
  ];

  sheet.appendRow(row);

  // Overwrite latitude & longitude dengan setValue untuk menghindari bug locale parsing di Google Sheets
  const lastRow = sheet.getLastRow();
  const header = sheet.getDataRange().getValues()[0];
  const latCol = header.indexOf("latitude");
  const lngCol = header.indexOf("longitude");
  if (latCol >= 0) sheet.getRange(lastRow, latCol + 1).setValue(data.latitude);
  if (lngCol >= 0) sheet.getRange(lastRow, lngCol + 1).setValue(data.longitude);

  return jsonResponse({ success: true, row_id: id });
}

function submitLaporan(data) {
  const ss  = SpreadsheetApp.getActiveSpreadsheet();
  const now = new Date().toISOString();
  const id  = generateUUID();
  const idPeriode = getIdPeriode(data.periode_mulai);

  // 1. Insert laporan_ringkasan
  const ringkasanSheet = ss.getSheetByName(SHEET_NAMES.LAPORAN_RINGKASAN);
  const ringkasanRow = [
    id,
    data.tipe_responden,
    data.id_responden,
    data.nama_responden,
    data.kab_kota_responden,
    data.submitted_by,
    now,
    "", // last_edited_by
    "", // last_edited_at
    false, // is_deleted
    "", // delete_reason
    data.periode_mulai,
    data.periode_akhir,
    idPeriode, // id_periode sebagai FK
    data.komoditas,
    data.satuan,
    data.stok_awal,
    data.vol_masuk,
    data.vol_keluar,
    data.stok_akhir,
    data.stok_cukup_hari,
    data.harga_beli || "",
    data.harga_jual,
    data.perubahan_vol_masuk,
    data.perubahan_vol_keluar,
    data.perubahan_stok,
    data.perubahan_harga_beli || "",
    data.perubahan_harga_jual,
    (data.penyebab_perubahan || []).join(","),
    data.susut_volume,
    data.susut_persen || "",
    data.penyebab_susut || "",
    data.ada_keluar_diy,
    data.vol_keluar_diy || "",
    data.tujuan_keluar_diy || "",
    data.ada_kendala_distribusi,
    data.kendala_distribusi || "",
    data.ada_kendala_produksi || false,
    data.kendala_produksi || "",
    data.biaya_produksi_naik || false,
    data.input_naik || "",
    data.status_stok,
    data.kondisi_pasokan,
    data.kondisi_permintaan,
    data.ada_kejadian_khusus,
    data.kejadian_khusus || "",
    data.dampak_kejadian || "",
    data.catatan_enumerator || "",
    data.status_validasi,
  ];
  ringkasanSheet.appendRow(ringkasanRow);

  // 2. Insert arus_masuk (dinamis)
  const arusMasukSheet = ss.getSheetByName(SHEET_NAMES.ARUS_MASUK);
  (data.arus_masuk || []).forEach((item, idx) => {
    arusMasukSheet.appendRow([
      generateUUID(),
      id, // id_laporan
      data.id_responden,
      data.tipe_responden,
      data.komoditas,
      data.periode_mulai,
      idPeriode, // id_periode sebagai FK
      false, // is_deleted
      idx + 1, // no_urut
      item.daerah_asal,
      item.jenis_pemasok,
      item.volume,
      item.satuan,
      item.harga_beli,
      item.keterangan || "",
    ]);
  });

  // 3. Insert arus_keluar (dinamis)
  const arusKeluarSheet = ss.getSheetByName(SHEET_NAMES.ARUS_KELUAR);
  (data.arus_keluar || []).forEach((item, idx) => {
    arusKeluarSheet.appendRow([
      generateUUID(),
      id, // id_laporan
      data.id_responden,
      data.tipe_responden,
      data.komoditas,
      data.periode_mulai,
      idPeriode, // id_periode sebagai FK
      false, // is_deleted
      idx + 1, // no_urut
      item.daerah_tujuan,
      item.jenis_pembeli,
      item.volume,
      item.satuan,
      item.harga_jual,
      item.keluar_diy,
      item.keterangan || "",
    ]);
  });

  return jsonResponse({ success: true, row_id: id });
}

function updateLaporan(data) {
  const ss  = SpreadsheetApp.getActiveSpreadsheet();
  const now = new Date().toISOString();
  const id  = data.row_id;
  const idPeriode = getIdPeriode(data.periode_mulai);

  // 1. Update laporan_ringkasan
  const updates = {
    periode_mulai: data.periode_mulai,
    periode_akhir: data.periode_akhir,
    id_periode: idPeriode, // Update id_periode
    stok_awal: data.stok_awal,
    vol_masuk: data.vol_masuk,
    vol_keluar: data.vol_keluar,
    stok_akhir: data.stok_akhir,
    stok_cukup_hari: data.stok_cukup_hari,
    harga_beli: data.harga_beli || "",
    harga_jual: data.harga_jual,
    perubahan_vol_masuk: data.perubahan_vol_masuk,
    perubahan_vol_keluar: data.perubahan_vol_keluar,
    perubahan_stok: data.perubahan_stok,
    perubahan_harga_beli: data.perubahan_harga_beli || "",
    perubahan_harga_jual: data.perubahan_harga_jual,
    penyebab_perubahan: (data.penyebab_perubahan || []).join(","),
    susut_volume: data.susut_volume,
    susut_persen: data.susut_persen || "",
    penyebab_susut: data.penyebab_susut || "",
    ada_keluar_diy: data.ada_keluar_diy,
    vol_keluar_diy: data.vol_keluar_diy || "",
    tujuan_keluar_diy: data.tujuan_keluar_diy || "",
    ada_kendala_distribusi: data.ada_kendala_distribusi,
    kendala_distribusi: data.kendala_distribusi || "",
    ada_kendala_produksi: data.ada_kendala_produksi || false,
    kendala_produksi: data.kendala_produksi || "",
    biaya_produksi_naik: data.biaya_produksi_naik || false,
    input_naik: data.input_naik || "",
    status_stok: data.status_stok,
    kondisi_pasokan: data.kondisi_pasokan,
    kondisi_permintaan: data.kondisi_permintaan,
    ada_kejadian_khusus: data.ada_kejadian_khusus,
    kejadian_khusus: data.kejadian_khusus || "",
    dampak_kejadian: data.dampak_kejadian || "",
    catatan_enumerator: data.catatan_enumerator || "",
    status_validasi: data.status_validasi || "Lengkap",
  };

  _updateRowDirect(ss, SHEET_NAMES.LAPORAN_RINGKASAN, id, updates, data.edited_by, now);

  // 2. Soft-delete old arus_masuk & arus_keluar rows
  _setDeleteFlagByFK(ss, SHEET_NAMES.ARUS_MASUK,  "id_laporan", id, now);
  _setDeleteFlagByFK(ss, SHEET_NAMES.ARUS_KELUAR, "id_laporan", id, now);

  // 3. Append new arus_masuk rows
  const arusMasukSheet = ss.getSheetByName(SHEET_NAMES.ARUS_MASUK);
  (data.arus_masuk || []).forEach((item, idx) => {
    arusMasukSheet.appendRow([
      generateUUID(),
      id, // id_laporan
      data.id_responden,
      data.tipe_responden,
      data.komoditas,
      data.periode_mulai,
      idPeriode, // id_periode sebagai FK
      false, // is_deleted
      idx + 1, // no_urut
      item.daerah_asal,
      item.jenis_pemasok,
      item.volume,
      item.satuan,
      item.harga_beli,
      item.keterangan || "",
    ]);
  });

  // 4. Append new arus_keluar rows
  const arusKeluarSheet = ss.getSheetByName(SHEET_NAMES.ARUS_KELUAR);
  (data.arus_keluar || []).forEach((item, idx) => {
    arusKeluarSheet.appendRow([
      generateUUID(),
      id, // id_laporan
      data.id_responden,
      data.tipe_responden,
      data.komoditas,
      data.periode_mulai,
      idPeriode, // id_periode sebagai FK
      false, // is_deleted
      idx + 1, // no_urut
      item.daerah_tujuan,
      item.jenis_pembeli,
      item.volume,
      item.satuan,
      item.harga_jual,
      item.keluar_diy,
      item.keterangan || "",
    ]);
  });

  return jsonResponse({ success: true });
}

function _updateRowDirect(ss, sheetName, id, updates, editedBy, now) {
  const sheet  = ss.getSheetByName(sheetName);
  const rows   = sheet.getDataRange().getValues();
  const header = rows[0];
  const idCol  = header.indexOf("row_id");

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][idCol] === id) {
      const edCol  = header.indexOf("last_edited_by");
      const eaCol  = header.indexOf("last_edited_at");
      if (edCol >= 0) sheet.getRange(i + 1, edCol + 1).setValue(editedBy);
      if (eaCol >= 0) sheet.getRange(i + 1, eaCol + 1).setValue(now);

      Object.keys(updates).forEach(key => {
        const col = header.indexOf(key);
        if (col >= 0) {
          sheet.getRange(i + 1, col + 1).setValue(updates[key]);
        }
      });
      break;
    }
  }
}

// ============================================================
// UPDATE & DELETE
// ============================================================

function updateRow(data) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(data.sheet_name);
  const now   = new Date().toISOString();

  const rows   = sheet.getDataRange().getValues();
  const header = rows[0];
  const idCol  = header.indexOf("row_id");

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][idCol] === data.row_id) {
      // Update last_edited_by & last_edited_at
      const editedByCol = header.indexOf("last_edited_by");
      const editedAtCol = header.indexOf("last_edited_at");
      if (editedByCol >= 0) sheet.getRange(i + 1, editedByCol + 1).setValue(data.edited_by);
      if (editedAtCol >= 0) sheet.getRange(i + 1, editedAtCol + 1).setValue(now);

      // Update field yang dikirim
      Object.keys(data.updates).forEach(key => {
        const col = header.indexOf(key);
        if (col >= 0) {
          let val = data.updates[key];
          if ((key === "latitude" || key === "longitude") && val !== "" && val !== null) {
            val = Number(val);
          }
          sheet.getRange(i + 1, col + 1).setValue(val);
        }
      });

      return jsonResponse({ success: true });
    }
  }

  return jsonResponse({ success: false, error: "Row not found" }, 404);
}

function softDelete(data) {
  const ss  = SpreadsheetApp.getActiveSpreadsheet();
  const now = new Date().toISOString();

  // Soft delete laporan_ringkasan
  _setDeleteFlag(ss, SHEET_NAMES.LAPORAN_RINGKASAN, "row_id", data.row_id, data.reason, data.deleted_by, now);

  // Cascade ke arus_masuk & arus_keluar
  _setDeleteFlagByFK(ss, SHEET_NAMES.ARUS_MASUK,  "id_laporan", data.row_id, now);
  _setDeleteFlagByFK(ss, SHEET_NAMES.ARUS_KELUAR, "id_laporan", data.row_id, now);

  return jsonResponse({ success: true });
}

function _setDeleteFlag(ss, sheetName, idField, id, reason, deletedBy, now) {
  const sheet  = ss.getSheetByName(sheetName);
  const rows   = sheet.getDataRange().getValues();
  const header = rows[0];
  const idCol  = header.indexOf(idField);
  const delCol = header.indexOf("is_deleted");
  const resCol = header.indexOf("delete_reason");
  const edCol  = header.indexOf("last_edited_by");
  const eaCol  = header.indexOf("last_edited_at");

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][idCol] === id) {
      sheet.getRange(i + 1, delCol + 1).setValue(true);
      if (resCol >= 0) sheet.getRange(i + 1, resCol + 1).setValue(reason || "");
      if (edCol  >= 0) sheet.getRange(i + 1, edCol  + 1).setValue(deletedBy || "");
      if (eaCol  >= 0) sheet.getRange(i + 1, eaCol  + 1).setValue(now);
      break;
    }
  }
}

function _setDeleteFlagByFK(ss, sheetName, fkField, fkValue, now) {
  const sheet  = ss.getSheetByName(sheetName);
  const rows   = sheet.getDataRange().getValues();
  const header = rows[0];
  const fkCol  = header.indexOf(fkField);
  const delCol = header.indexOf("is_deleted");

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][fkCol] === fkValue) {
      sheet.getRange(i + 1, delCol + 1).setValue(true);
    }
  }
}

// ============================================================
// GET ACTIONS
// ============================================================

function getSheet(sheetName) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) return jsonResponse({ success: false, error: "Sheet " + sheetName + " tidak ditemukan" }, 404);
  
  const rows  = sheet.getDataRange().getValues();

  if (rows.length <= 1) return jsonResponse({ success: true, data: [] });

  const header = rows[0];
  const data   = rows.slice(1).map(row => {
    const obj = {};
    header.forEach((key, i) => { obj[key] = row[i]; });
    return obj;
  });

  return jsonResponse({ success: true, data });
}

function getStokAkhirTerakhir(params) {
  // Ambil stok_akhir dari submission terakhir untuk id_responden + komoditas tertentu
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.LAPORAN_RINGKASAN);
  if (!sheet) return jsonResponse({ success: true, stok_akhir: null, periode_akhir: null });
  
  const rows  = sheet.getDataRange().getValues();
  const header = rows[0];

  const idResCol    = header.indexOf("id_responden");
  const komCol      = header.indexOf("komoditas");
  const stokAkhCol  = header.indexOf("stok_akhir");
  const periodeCol  = header.indexOf("periode_akhir");
  const isDelCol    = header.indexOf("is_deleted");

  const filtered = rows.slice(1).filter(row =>
    row[idResCol]  === params.id_responden &&
    row[komCol]    === params.komoditas &&
    row[isDelCol]  !== true &&
    row[isDelCol]  !== "TRUE"
  );

  if (filtered.length === 0) {
    return jsonResponse({ success: true, stok_akhir: null, periode_akhir: null });
  }

  // Sort by periode_akhir descending, ambil yang terbaru
  filtered.sort((a, b) => new Date(b[periodeCol]) - new Date(a[periodeCol]));
  const latest = filtered[0];

  return jsonResponse({
    success: true,
    stok_akhir:   latest[stokAkhCol],
    periode_akhir: latest[periodeCol],
  });
}

function getAllData() {
  return jsonResponse({
    success: true,
    profil_PB:         sheetToArray(SHEET_NAMES.PROFIL_PB),
    profil_Produsen:   sheetToArray(SHEET_NAMES.PROFIL_PRODUSEN),
    laporan_ringkasan: sheetToArray(SHEET_NAMES.LAPORAN_RINGKASAN),
    arus_masuk:        sheetToArray(SHEET_NAMES.ARUS_MASUK),
    arus_keluar:       sheetToArray(SHEET_NAMES.ARUS_KELUAR),
    ref_komoditas:     sheetToArray(SHEET_NAMES.REF_KOMODITAS),
    ref_wilayah:       sheetToArray(SHEET_NAMES.REF_WILAYAH),
    ref_kecamatan:     sheetToArray(SHEET_NAMES.REF_KECAMATAN),
    ref_kalender:      sheetToArray(SHEET_NAMES.REF_KALENDER),
    ref_satuan:        sheetToArray(SHEET_NAMES.REF_SATUAN),
    ref_konsumsi:      sheetToArray(SHEET_NAMES.REF_KONSUMSI),
    ref_konversi:      sheetToArray(SHEET_NAMES.REF_KONVERSI_KOMODITAS),
  });
}

function sheetToArray(sheetName) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const rows  = sheet.getDataRange().getValues();
  if (rows.length <= 1) return [];
  const header = rows[0];
  return rows.slice(1).map(row => {
    const obj = {};
    header.forEach((key, i) => { obj[key] = row[i]; });
    return obj;
  });
}

// ============================================================
// HELPERS
// ============================================================

function generateUUID() {
  return Utilities.getUuid();
}

function jsonResponse(data, status) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// Menghitung id_periode berdasarkan tanggal mulai (ISO 8601 Week)
function getIdPeriode(dateStr) {
  if (!dateStr) return "";
  try {
    const parts = dateStr.split("T")[0].split("-");
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return "";
    
    // Tarik ke hari Senin
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diff));
    
    // Perhitungan minggu ISO 8601
    const target = new Date(monday.valueOf());
    const dayNr = (monday.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    const firstThursday = target.valueOf();
    target.setMonth(0, 1);
    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
    }
    const weekNo = 1 + Math.ceil((firstThursday - target) / 604800000);
    const year = new Date(firstThursday).getFullYear();
    
    return year + "-W" + String(weekNo).padStart(2, '0');
  } catch (e) {
    return "";
  }
}

// ============================================================
// SETUP — jalankan sekali untuk buat semua sheet + header
// ============================================================

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const schemas = {
    profil_PB: [
      "row_id","submitted_by","submitted_at","last_edited_by","last_edited_at",
      "is_deleted","delete_reason","nama_usaha","nama_narasumber","alamat",
      "kab_kota","kecamatan","latitude","longitude","lama_usaha_tahun",
      "posisi_usaha","komoditas_utama","satuan_utama","no_hp","asal_pasokan",
      "daerah_asal_terbesar","jenis_pemasok","pemasok_tetap","frekuensi_masuk",
      "ketergantungan_luar_diy","sistem_pembelian","cara_pengiriman_masuk",
      "kapasitas_normal","kapasitas_satuan_periode","pembeli_utama",
      "wilayah_pemasaran","daerah_tujuan_utama","sistem_penjualan",
      "moda_transportasi","ada_grade","pencatatan","media_laporan",
      "kontak_pic","catatan_keluar_diy"
    ],
    profil_Produsen: [
      "row_id","submitted_by","submitted_at","last_edited_by","last_edited_at",
      "is_deleted","delete_reason","nama_produsen","nama_narasumber","alamat",
      "kab_kota","kecamatan","latitude","longitude","lama_usaha_tahun",
      "status_usaha","tipe_komoditas","satuan_utama","no_hp","luas_lahan",
      "kapasitas_normal","kapasitas_satuan_periode","periode_produksi",
      "puncak_produksi","produksi_terendah","dipengaruhi_musim",
      "input_paling_penting","estimasi_produksi_per_tahun","pembeli_utama",
      "tujuan_utama","daerah_tujuan_1","proporsi_tujuan_1",
      "daerah_tujuan_2","proporsi_tujuan_2","daerah_tujuan_3","proporsi_tujuan_3",
      "moda_angkut","pencatatan_produksi","media_laporan","kontak_pic",
      "catatan_keluar_diy"
    ],
    laporan_ringkasan: [
      "row_id","tipe_responden","id_responden","nama_responden","kab_kota_responden",
      "submitted_by","submitted_at","last_edited_by","last_edited_at",
      "is_deleted","delete_reason","periode_mulai","periode_akhir","id_periode",
      "komoditas","satuan","stok_awal","vol_masuk","vol_keluar","stok_akhir",
      "stok_cukup_hari","harga_beli","harga_jual","perubahan_vol_masuk",
      "perubahan_vol_keluar","perubahan_stok","perubahan_harga_beli",
      "perubahan_harga_jual","penyebab_perubahan","susut_volume","susut_persen",
      "penyebab_susut","ada_keluar_diy","vol_keluar_diy","tujuan_keluar_diy",
      "ada_kendala_distribusi","kendala_distribusi","ada_kendala_produksi",
      "kendala_produksi","biaya_produksi_naik","input_naik","status_stok",
      "kondisi_pasokan","kondisi_permintaan","ada_kejadian_khusus",
      "kejadian_khusus","dampak_kejadian","catatan_enumerator","status_validasi"
    ],
    arus_masuk: [
      "row_id","id_laporan","id_responden","tipe_responden","komoditas",
      "periode_mulai","id_periode","is_deleted","no_urut","daerah_asal","jenis_pemasok",
      "volume","satuan","harga_beli","keterangan"
    ],
    arus_keluar: [
      "row_id","id_laporan","id_responden","tipe_responden","komoditas",
      "periode_mulai","id_periode","is_deleted","no_urut","daerah_tujuan","jenis_pembeli",
      "volume","satuan","harga_jual","keluar_diy","keterangan"
    ],
    REF_Komoditas: [
      "id_komoditas", "nama_komoditas", "satuan_standar"
    ],
    REF_Wilayah: [
      "id_kab_kota", "nama_kab_kota", "latitude", "longitude"
    ],
    REF_Kecamatan: [
      "id_kecamatan", "id_kab_kota", "nama_kecamatan", "latitude", "longitude"
    ],
    REF_Kalender: [
      "id_periode", "tgl_mulai", "tgl_akhir", "nama_bulan", "minggu_ke", "tahun"
    ],
    REF_Satuan: [
      "satuan", "faktor_konversi_ton"
    ],
    REF_Konsumsi: [
      "id_kab_kota", "id_komoditas", "kebutuhan_mingguan_ton"
    ],
    REF_Konversi_Komoditas: [
      "id_komoditas", "nama_komoditas", "satuan", "faktor_konversi_ton"
    ]
  };

  Object.entries(schemas).forEach(([name, headers]) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    // Selalu perbarui header di baris 1 agar selalu sesuai dengan skema terbaru
    const maxCol = Math.max(headers.length, sheet.getLastColumn());
    if (maxCol > 0) {
      sheet.getRange(1, 1, 1, maxCol).clearContent();
    }
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length)
      .setBackground("#1F4E79")
      .setFontColor("#FFFFFF")
      .setFontWeight("bold");
    sheet.setFrozenRows(1);
  });

  // Populate REF_Komoditas
  const refKomoditasSheet = ss.getSheetByName("REF_Komoditas");
  if (refKomoditasSheet) {
    if (refKomoditasSheet.getLastRow() > 1) {
      refKomoditasSheet.getRange(2, 1, refKomoditasSheet.getLastRow() - 1, refKomoditasSheet.getLastColumn()).clearContent();
    }
    const komoditasData = [
      ["101001", "Beras Medium I", "kg"],
      ["101002", "Beras Medium II", "kg"],
      ["101003", "Beras Super I", "kg"],
      ["101004", "Beras Super II", "kg"],
      ["101005", "Beras Bawah I", "kg"],
      ["101006", "Beras Bawah II", "kg"],
      ["102016", "Daging Sapi Has Dalam", "ekor"],
      ["102017", "Daging Sapi Has Luar", "ekor"],
      ["102009", "Daging Ayam Ras", "ekor"],
      ["105015", "Telur Ayam Ras", "kg"],
      ["201001", "Bawang Merah", "kg"],
      ["201002", "Bawang Putih", "kg"],
      ["202001", "Cabai Merah Besar", "kg"],
      ["202002", "Cabai Merah Keriting", "kg"],
      ["202003", "Cabai Rawit Hijau", "kg"],
      ["202004", "Cabai Rawit Merah", "kg"],
      ["301001", "Minyak Goreng Curah", "liter"],
      ["301002", "Minyak Goreng Kemasan", "liter"],
      ["401001", "Gula Pasir Lokal", "kg"],
      ["401002", "Gula Pasir Premium", "kg"]
    ];
    refKomoditasSheet.getRange(2, 1, komoditasData.length, 3).setValues(komoditasData);
  }

  // Populate REF_Wilayah (5 Kabupaten / Kota di DIY)
  const refWilayahSheet = ss.getSheetByName("REF_Wilayah");
  if (refWilayahSheet) {
    if (refWilayahSheet.getLastRow() > 1) {
      refWilayahSheet.getRange(2, 1, refWilayahSheet.getLastRow() - 1, refWilayahSheet.getLastColumn()).clearContent();
    }
    const wilayahData = [
      ["3471", "Kota Yogyakarta", -7.797068, 110.370529],
      ["3404", "Sleman", -7.691230, 110.352220],
      ["3402", "Bantul", -7.891000, 110.330000],
      ["3401", "Kulon Progo", -7.860000, 110.158000],
      ["3403", "Gunungkidul", -7.965000, 110.602000]
    ];
    refWilayahSheet.getRange(2, 1, wilayahData.length, 4).setValues(wilayahData);
  }

  // Populate REF_Kecamatan (78 Kapanewon & Kemantren di DIY + FK ke REF_Wilayah)
  const refKecamatanSheet = ss.getSheetByName("REF_Kecamatan");
  if (refKecamatanSheet) {
    if (refKecamatanSheet.getLastRow() > 1) {
      refKecamatanSheet.getRange(2, 1, refKecamatanSheet.getLastRow() - 1, refKecamatanSheet.getLastColumn()).clearContent();
    }
    const kecamatanData = [
      // KOTA YOGYAKARTA (3471)
      ["347101", "3471", "Mantrijeron", -7.817, 110.360],
      ["347102", "3471", "Kraton", -7.808, 110.363],
      ["347103", "3471", "Mergangsan", -7.812, 110.375],
      ["347104", "3471", "Umbulharjo", -7.815, 110.390],
      ["347105", "3471", "Kotagede", -7.818, 110.400],
      ["347106", "3471", "Gondokusuman", -7.785, 110.380],
      ["347107", "3471", "Danurejan", -7.794, 110.375],
      ["347108", "3471", "Pakualaman", -7.800, 110.379],
      ["347109", "3471", "Gondomanan", -7.801, 110.368],
      ["347110", "3471", "Ngampilan", -7.800, 110.355],
      ["347111", "3471", "Wirobrajan", -7.800, 110.347],
      ["347112", "3471", "Gedongtengen", -7.792, 110.360],
      ["347113", "3471", "Jetis", -7.781, 110.365],
      ["347114", "3471", "Tegalrejo", -7.785, 110.350],
      // SLEMAN (3404)
      ["340401", "3404", "Moyudan", -7.788, 110.218],
      ["340402", "3404", "Minggir", -7.731, 110.224],
      ["340403", "3404", "Seyegan", -7.726, 110.297],
      ["340404", "3404", "Godean", -7.768, 110.292],
      ["340405", "3404", "Gamping", -7.798, 110.323],
      ["340406", "3404", "Mlati", -7.738, 110.352],
      ["340407", "3404", "Depok", -7.771, 110.405],
      ["340408", "3404", "Berbah", -7.808, 110.443],
      ["340409", "3404", "Prambanan", -7.786, 110.490],
      ["340410", "3404", "Kalasan", -7.766, 110.470],
      ["340411", "3404", "Ngemplak", -7.696, 110.448],
      ["340412", "3404", "Ngaglik", -7.708, 110.390],
      ["340413", "3404", "Sleman", -7.691, 110.352],
      ["340414", "3404", "Tempel", -7.643, 110.325],
      ["340415", "3404", "Turi", -7.625, 110.377],
      ["340416", "3404", "Pakem", -7.666, 110.420],
      ["340417", "3404", "Cangkringan", -7.638, 110.448],
      // BANTUL (3402)
      ["340201", "3402", "Srandakan", -7.940, 110.230],
      ["340202", "3402", "Sanden", -7.985, 110.280],
      ["340203", "3402", "Kretek", -7.990, 110.315],
      ["340204", "3402", "Pundong", -7.955, 110.350],
      ["340205", "3402", "Bambanglipuro", -7.931, 110.323],
      ["340206", "3402", "Pandak", -7.915, 110.285],
      ["340207", "3402", "Bantul", -7.891, 110.330],
      ["340208", "3402", "Jetis", -7.900, 110.365],
      ["340209", "3402", "Imogiri", -7.928, 110.395],
      ["340210", "3402", "Dlingo", -7.925, 110.470],
      ["340211", "3402", "Pleret", -7.870, 110.410],
      ["340212", "3402", "Piyungan", -7.838, 110.468],
      ["340213", "3402", "Banguntapan", -7.828, 110.410],
      ["340214", "3402", "Sewon", -7.848, 110.370],
      ["340215", "3402", "Kasihan", -7.838, 110.335],
      ["340216", "3402", "Pajangan", -7.890, 110.278],
      ["340217", "3402", "Sedayu", -7.810, 110.260],
      // KULON PROGO (3401)
      ["340101", "3401", "Temon", -7.892, 110.065],
      ["340102", "3401", "Wates", -7.860, 110.158],
      ["340103", "3401", "Panjatan", -7.902, 110.155],
      ["340104", "3401", "Galur", -7.962, 110.203],
      ["340105", "3401", "Lendah", -7.912, 110.215],
      ["340106", "3401", "Sentolo", -7.848, 110.218],
      ["340107", "3401", "Pengasih", -7.848, 110.155],
      ["340108", "3401", "Kokap", -7.850, 110.088],
      ["340109", "3401", "Girimulyo", -7.755, 110.140],
      ["340110", "3401", "Nanggulan", -7.778, 110.205],
      ["340111", "3401", "Samigaluh", -7.658, 110.165],
      ["340112", "3401", "Kalibawang", -7.688, 110.240],
      // GUNUNGKIDUL (3403)
      ["340301", "3403", "Wonosari", -7.965, 110.602],
      ["340302", "3403", "Nglipar", -7.890, 110.630],
      ["340303", "3403", "Karangmojo", -7.945, 110.680],
      ["340304", "3403", "Semin", -7.860, 110.730],
      ["340305", "3403", "Ngawen", -7.828, 110.682],
      ["340306", "3403", "Gedangsari", -7.840, 110.590],
      ["340307", "3403", "Patuk", -7.868, 110.498],
      ["340308", "3403", "Playen", -7.930, 110.550],
      ["340309", "3403", "Paliyan", -7.995, 110.550],
      ["340310", "3403", "Saptosari", -8.048, 110.490],
      ["340311", "3403", "Girisubo", -8.140, 110.795],
      ["340312", "3403", "Rongkop", -8.048, 110.770],
      ["340313", "3403", "Tepus", -8.115, 110.615],
      ["340314", "3403", "Tanjungsari", -8.095, 110.560],
      ["340315", "3403", "Semanu", -7.990, 110.655],
      ["340316", "3403", "Ponjong", -7.968, 110.748],
      ["340317", "3403", "Panggang", -8.028, 110.435],
      ["340318", "3403", "Purwosari", -8.025, 110.370]
    ];
    refKecamatanSheet.getRange(2, 1, kecamatanData.length, 5).setValues(kecamatanData);
  }

  // Populate REF_Satuan
  const refSatuanSheet = ss.getSheetByName("REF_Satuan");
  if (refSatuanSheet) {
    if (refSatuanSheet.getLastRow() > 1) {
      refSatuanSheet.getRange(2, 1, refSatuanSheet.getLastRow() - 1, refSatuanSheet.getLastColumn()).clearContent();
    }
    const satuanData = [
      ["kg", 0.001],
      ["liter", ""],
      ["ekor", ""],
      ["kuintal", 0.1],
      ["ton", 1.0]
    ];
    refSatuanSheet.getRange(2, 1, satuanData.length, 2).setValues(satuanData);
  }

  // Populate REF_Kalender (Weekly periods Juni s/d Desember 2026)
  const refKalenderSheet = ss.getSheetByName("REF_Kalender");
  if (refKalenderSheet) {
    if (refKalenderSheet.getLastRow() > 1) {
      refKalenderSheet.getRange(2, 1, refKalenderSheet.getLastRow() - 1, refKalenderSheet.getLastColumn()).clearContent();
    }
    const kalenderData = [];
    const start = new Date(2026, 5, 1); // 1 Juni 2026
    const end = new Date(2026, 11, 27);  // 27 Desember 2026
    const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    
    let current = new Date(start);
    while (current <= end) {
      const pStart = new Date(current);
      const pEnd = new Date(current);
      pEnd.setDate(pEnd.getDate() + 6);
      
      const startStr = Utilities.formatDate(pStart, "GMT+7", "yyyy-MM-dd");
      const endStr = Utilities.formatDate(pEnd, "GMT+7", "yyyy-MM-dd");
      
      const year = pEnd.getFullYear();
      
      // Hitung ISO Week Number
      const target = new Date(pStart.valueOf());
      const dayNr = (pStart.getDay() + 6) % 7;
      target.setDate(target.getDate() - dayNr + 3);
      const firstThursday = target.valueOf();
      target.setMonth(0, 1);
      if (target.getDay() !== 4) {
        target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
      }
      const weekNo = 1 + Math.ceil((firstThursday - target) / 604800000);
      
      const monthName = monthNames[pEnd.getMonth()];
      const weekOfMonth = Math.ceil(pEnd.getDate() / 7);
      
      const idPeriode = year + "-W" + String(weekNo).padStart(2, '0');
      
      kalenderData.push([
        idPeriode,
        startStr,
        endStr,
        monthName,
        weekOfMonth,
        year
      ]);
      
      current.setDate(current.getDate() + 7);
    }
    refKalenderSheet.getRange(2, 1, kalenderData.length, 6).setValues(kalenderData);
    refKalenderSheet.getRange(2, 1, kalenderData.length, 6).clearFormat();
    refKalenderSheet.getRange(2, 2, kalenderData.length, 2).setNumberFormat("yyyy-MM-dd");
  }

  // Populate REF_Konsumsi
  const refKonsumsiSheet = ss.getSheetByName("REF_Konsumsi");
  if (refKonsumsiSheet) {
    if (refKonsumsiSheet.getLastRow() > 1) {
      refKonsumsiSheet.getRange(2, 1, refKonsumsiSheet.getLastRow() - 1, refKonsumsiSheet.getLastColumn()).clearContent();
    }
    const konsumsiData = [];
    const kabKotaList = [
      { id: "3471", weight: 0.4 },
      { id: "3404", weight: 1.2 },
      { id: "3402", weight: 1.0 },
      { id: "3401", weight: 0.44 },
      { id: "3403", weight: 0.75 }
    ];
    
    const komoditasBaseDemand = {
      "101001": 250, "101002": 200, "101003": 150, "101004": 120, "101005": 100, "101006": 80,
      "102016": 15, "102017": 12, "102009": 80, "105015": 90,
      "201001": 45, "201002": 40, "202001": 30, "202002": 35, "202003": 25, "202004": 28,
      "301001": 110, "301002": 130, "401001": 95, "401002": 70
    };

    kabKotaList.forEach(kab => {
      Object.entries(komoditasBaseDemand).forEach(([komId, baseDemand]) => {
        const demand = Math.round(baseDemand * kab.weight * 100) / 100;
        konsumsiData.push([kab.id, komId, demand]);
      });
    });
    refKonsumsiSheet.getRange(2, 1, konsumsiData.length, 3).setValues(konsumsiData);
  }

  // Populate REF_Konversi_Komoditas
  const refKonversiSheet = ss.getSheetByName("REF_Konversi_Komoditas");
  if (refKonversiSheet) {
    if (refKonversiSheet.getLastRow() > 1) {
      refKonversiSheet.getRange(2, 1, refKonversiSheet.getLastRow() - 1, refKonversiSheet.getLastColumn()).clearContent();
    }
    const konversiData = [
      ["101001", "Beras Medium I", "kg", 0.001],
      ["101002", "Beras Medium II", "kg", 0.001],
      ["101003", "Beras Super I", "kg", 0.001],
      ["101004", "Beras Super II", "kg", 0.001],
      ["101005", "Beras Bawah I", "kg", 0.001],
      ["101006", "Beras Bawah II", "kg", 0.001],
      ["102016", "Daging Sapi Has Dalam", "ekor", 0.4],
      ["102017", "Daging Sapi Has Luar", "ekor", 0.4],
      ["102009", "Daging Ayam Ras", "ekor", 0.0018],
      ["105015", "Telur Ayam Ras", "kg", 0.001],
      ["201001", "Bawang Merah", "kg", 0.001],
      ["201002", "Bawang Putih", "kg", 0.001],
      ["202001", "Cabai Merah Besar", "kg", 0.001],
      ["202002", "Cabai Merah Keriting", "kg", 0.001],
      ["202003", "Cabai Rawit Hijau", "kg", 0.001],
      ["202004", "Cabai Rawit Merah", "kg", 0.001],
      ["301001", "Minyak Goreng Curah", "liter", 0.00092],
      ["301002", "Minyak Goreng Kemasan", "liter", 0.00092],
      ["401001", "Gula Pasir Lokal", "kg", 0.001],
      ["401002", "Gula Pasir Premium", "kg", 0.001]
    ];
    refKonversiSheet.getRange(2, 1, konversiData.length, 4).setValues(konversiData);
  }

  Logger.log("Setup selesai! 5 sheet utama dan 7 sheet referensi berhasil dibuat/dikonfigurasi.");
}
