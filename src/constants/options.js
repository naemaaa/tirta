// src/constants/options.js

export const KOMODITAS_LIST = [
  { id: "101001", label: "Beras Medium I",        satuan: "kg" },
  { id: "101002", label: "Beras Medium II",       satuan: "kg" },
  { id: "101003", label: "Beras Super I",         satuan: "kg" },
  { id: "101004", label: "Beras Super II",        satuan: "kg" },
  { id: "101005", label: "Beras Bawah I",         satuan: "kg" },
  { id: "101006", label: "Beras Bawah II",        satuan: "kg" },
  { id: "102016", label: "Daging Sapi Has Dalam", satuan: "ekor" },
  { id: "102017", label: "Daging Sapi Has Luar",  satuan: "ekor" },
  { id: "102009", label: "Daging Ayam Ras",       satuan: "ekor" },
  { id: "105015", label: "Telur Ayam Ras",        satuan: "kg" },
  { id: "201001", label: "Bawang Merah",          satuan: "kg" },
  { id: "201002", label: "Bawang Putih",          satuan: "kg" },
  { id: "202001", label: "Cabai Merah Besar",     satuan: "kg" },
  { id: "202002", label: "Cabai Merah Keriting",  satuan: "kg" },
  { id: "202003", label: "Cabai Rawit Hijau",     satuan: "kg" },
  { id: "202004", label: "Cabai Rawit Merah",     satuan: "kg" },
  { id: "301001", label: "Minyak Goreng Curah",   satuan: "liter" },
  { id: "301002", label: "Minyak Goreng Kemasan", satuan: "liter" },
  { id: "401001", label: "Gula Pasir Lokal",      satuan: "kg" },
  { id: "401002", label: "Gula Pasir Premium",    satuan: "kg" },
];

export const SATUAN_LIST = ["kg", "liter", "ekor", "kuintal", "ton"];

export const KAB_KOTA_LIST = [
  "Kota Yogyakarta",
  "Sleman",
  "Bantul",
  "Kulon Progo",
  "Gunungkidul",
];

export const KECAMATAN_MAP = {
  "Kota Yogyakarta": [
    "Mantrijeron",
    "Kraton",
    "Mergangsan",
    "Umbulharjo",
    "Kotagede",
    "Gondokusuman",
    "Danurejan",
    "Pakualaman",
    "Gondomanan",
    "Ngampilan",
    "Wirobrajan",
    "Gedongtengen",
    "Jetis",
    "Tegalrejo"
  ],
  "Sleman": [
    "Moyudan",
    "Minggir",
    "Seyegan",
    "Godean",
    "Gamping",
    "Mlati",
    "Depok",
    "Berbah",
    "Prambanan",
    "Kalasan",
    "Ngemplak",
    "Ngaglik",
    "Sleman",
    "Tempel",
    "Turi",
    "Pakem",
    "Cangkringan"
  ],
  "Bantul": [
    "Srandakan",
    "Sanden",
    "Kretek",
    "Pundong",
    "Bambanglipuro",
    "Pandak",
    "Bantul",
    "Jetis",
    "Imogiri",
    "Dlingo",
    "Pleret",
    "Piyungan",
    "Banguntapan",
    "Sewon",
    "Kasihan",
    "Pajangan",
    "Sedayu"
  ],
  "Kulon Progo": [
    "Temon",
    "Wates",
    "Panjatan",
    "Galur",
    "Lendah",
    "Sentolo",
    "Pengasih",
    "Kokap",
    "Girimulyo",
    "Nanggulan",
    "Samigaluh",
    "Kalibawang"
  ],
  "Gunungkidul": [
    "Wonosari",
    "Nglipar",
    "Karangmojo",
    "Semin",
    "Ngawen",
    "Gedangsari",
    "Patuk",
    "Playen",
    "Paliyan",
    "Saptosari",
    "Girisubo",
    "Rongkop",
    "Tepus",
    "Tanjungsari",
    "Semanu",
    "Ponjong",
    "Panggang",
    "Purwosari"
  ]
};

export const POSISI_USAHA_LIST = [
  "Pedagang besar",
  "Distributor",
  "Grosir",
  "Agen",
  "Pemasok luar daerah",
  "Lainnya",
];

export const STATUS_USAHA_LIST = [
  "Individu",
  "Kelompok",
  "Perusahaan",
  "Lainnya",
];

export const ASAL_PASOKAN_LIST = ["Dalam DIY", "Luar DIY", "Campuran"];

export const JENIS_PEMASOK_PB_LIST = [
  "Produsen/petani/peternak",
  "Pengepul",
  "Pedagang besar lain",
  "Distributor luar daerah",
  "Pabrikan/importir",
  "Agen resmi",
];

export const JENIS_PEMASOK_ARUS_LIST = [
  "Produsen",
  "Pengepul",
  "Distributor",
  "Pedagang besar",
  "Pabrikan/importir",
  "Agen",
];

export const JENIS_PEMBELI_PB_LIST = [
  "Pedagang pasar",
  "Eceran",
  "Pedagang besar lain",
  "Horeka/catering",
  "Industri makanan",
  "Konsumen besar",
  "Luar daerah",
];

export const JENIS_PEMBELI_PRODUSEN_LIST = [
  "Pengepul",
  "Grosir/distributor",
  "Pasar tradisional",
  "Penggilingan/RPA/RPH",
  "Konsumen langsung",
  "Industri/Horeka",
  "Lainnya",
];

export const FREKUENSI_MASUK_LIST = [
  "Harian",
  "2-3 kali/minggu",
  "Mingguan",
  "Tidak tentu",
];

export const SISTEM_PEMBELIAN_LIST = [
  "Tunai",
  "Tempo",
  "Kontrak",
  "Konsinyasi",
  "Pesanan",
  "Campuran",
];

export const CARA_PENGIRIMAN_LIST = [
  "Diantar pemasok",
  "Diambil sendiri",
  "Ekspedisi",
  "Lainnya",
];

export const PEMBELI_UTAMA_PB_LIST = [
  "Pedagang pasar",
  "Pedagang eceran",
  "Pedagang besar lain",
  "Horeka/catering",
  "Industri makanan",
  "Konsumen besar",
  "Luar daerah",
];

export const PEMBELI_UTAMA_PRODUSEN_LIST = [
  "Pengepul",
  "Grosir/distributor",
  "Pasar tradisional",
  "Penggilingan",
  "RPA/RPH",
  "Konsumen langsung",
  "Industri/Horeka",
  "Lainnya",
];

export const WILAYAH_PEMASARAN_LIST = [
  "Kab/kota sama",
  "Antar kab/kota DIY",
  "Keluar DIY",
  "Campuran",
];

export const SISTEM_PENJUALAN_LIST = [
  "Tunai",
  "Tempo",
  "Kontrak",
  "Titip jual/konsinyasi",
  "Campuran",
];

export const MODA_TRANSPORTASI_LIST = [
  "Motor",
  "Pick up",
  "Truk",
  "Mobil box",
  "Kendaraan dingin",
  "Ekspedisi/sewa armada",
  "Lainnya",
];

export const PENCATATAN_LIST = ["Lengkap", "Sederhana", "Tidak ada"];

export const MEDIA_LAPORAN_LIST = [
  "WhatsApp",
  "Google Form",
  "Telepon",
  "Kunjungan langsung",
  "Lainnya",
];

export const PERUBAHAN_LIST = ["Turun", "Tetap", "Naik"];

export const STATUS_STOK_LIST = ["Aman", "Menipis", "Berlebih"];

export const KONDISI_LIST = ["Turun", "Normal", "Naik"];

export const PENYEBAB_PERUBAHAN_PB_LIST = [
  "Pemasok berubah",
  "Panen/produksi berubah",
  "Harga pemasok",
  "Cuaca",
  "Transportasi",
  "Permintaan",
  "Hari besar/libur",
  "Luar daerah",
  "Pasokan terbatas",
  "Lainnya",
];

export const PENYEBAB_SUSUT_LIST = [
  "Kualitas turun",
  "Penyimpanan",
  "Keterlambatan kirim",
  "Cuaca",
  "Bongkar muat",
  "Lainnya",
];

export const KENDALA_DISTRIBUSI_LIST = [
  "Biaya BBM/angkut naik",
  "Armada terbatas",
  "Keterlambatan pengiriman",
  "Akses jalan sulit",
  "Pembeli berkurang",
  "Lainnya",
];

export const KENDALA_PRODUKSI_LIST = [
  "Cuaca",
  "Hama/penyakit",
  "Air/irigasi",
  "Pakan",
  "Pupuk/obat",
  "Tenaga kerja",
  "Modal",
  "Lainnya",
];

export const PERIODE_PRODUKSI_LIST = [
  "Harian",
  "Mingguan",
  "Bulanan",
  "Musiman",
  "Tidak tentu",
];

export const INPUT_PRODUKSI_LIST = [
  "Benih/bibit",
  "Pakan",
  "Pupuk",
  "Obat/pestisida",
  "Tenaga kerja",
  "BBM/energi",
  "Air",
  "Lainnya",
];

export const TUJUAN_UTAMA_PRODUSEN_LIST = [
  "Dalam kecamatan",
  "Dalam kab/kota",
  "Antar kab/kota DIY",
  "Keluar DIY",
  "Campuran",
];

export const MODA_ANGKUT_PRODUSEN_LIST = [
  "Motor",
  "Pick up",
  "Truk",
  "Mobil box",
  "Kendaraan dingin",
  "Diambil pembeli",
  "Lainnya",
];

// Koordinat batas DIY (dengan buffer)
export const DIY_BOUNDS = {
  lat: { min: -8.5, max: -7.2 },
  lng: { min: 109.9, max: 111.3 },
};

export const ADMIN_EMAILS = [
  // Tambahkan email admin di sini
  // "naima@example.com",
];
