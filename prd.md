# PRD — Sistem Input Data Survei Arus Perdagangan Komoditas Strategis DIY 2026
**Project:** TIRTA Input System
**Versi:** 2.0
**Tanggal:** Juni 2026
**Author:** Naima
**Status:** Final Draft

---

## 1. Latar Belakang

Survei Arus Perdagangan Komoditas Strategis DIY 2026 melibatkan dua kelompok responden — Pedagang Besar (PB) dan Produsen — yang disurvei secara berkala oleh enumerator lapangan. Data dikumpulkan via kuesioner kertas lalu dipindahkan ke sistem digital.

Saat ini belum ada sistem input terpusat. Data masuk via kertas → rekap manual → rentan typo, duplikasi, dan kehilangan data. Tujuan proyek ini adalah membangun web app input yang clean, tervalidasi, dan outputnya langsung siap dikonsumsi Dashboard TIRTA di Power BI tanpa perlu cleaning manual.

---

## 2. Tujuan Produk

1. Enumerator bisa input data dengan cepat dan tidak salah format
2. Admin bisa monitor, edit, dan soft-delete data yang bermasalah
3. Output data langsung Power BI-friendly — tidak perlu cleaning mingguan
4. Semua submission ter-track by enumerator dan by periode laporan

---

## 3. Pengguna & Role

| Role | Siapa | Akses |
|---|---|---|
| **Enumerator** | Tim lapangan yang input dari kertas (< 10 orang) | Input data, lihat & edit riwayat submission sendiri |
| **Admin** | Dev + pengolah data (Naima) | Semua akses enumerator + lihat semua data + edit/soft-delete semua baris + dashboard validasi |

---

## 4. Scope

### In Scope
- Login via Google (Firebase Auth)
- Form input Bagian A — profil usaha (sekali isi per responden)
- Form input Bagian B — laporan mingguan (berulang tiap minggu, 1 komoditas per submission)
- Dua tipe form: Pedagang Besar dan Produsen
- Riwayat submission per enumerator (lihat, edit, soft-delete)
- Admin panel: lihat semua data, filter, edit, soft-delete
- Validasi ketat di semua field wajib sebelum submit
- Output ke Google Sheets (5 tabel bersih)
- Soft delete dengan flag `is_deleted` — data tidak pernah benar-benar hilang
- Baris arus masuk/keluar dinamis (tidak dibatasi jumlahnya)
- Stok awal auto carry-over dari stok akhir minggu sebelumnya

### Out of Scope (v1)
- Notifikasi/reminder ke enumerator
- Export PDF dari web
- Approval flow (supervisor review sebelum data masuk)
- Offline mode
- Mobile app native
- Konversi satuan (dilakukan di Power BI)
- Perhitungan konsumsi/kebutuhan (dihapus dari kuesioner versi final)

---

## 5. User Stories

### Enumerator

**US-01 — Login**
Sebagai enumerator, saya bisa login dengan akun Google saya supaya identitas submission saya ter-track otomatis.
- Kriteria: login via Google OAuth, session persists, logout tersedia

**US-02 — Pilih tipe responden**
Sebagai enumerator, saya pilih dulu apakah responden adalah Pedagang Besar atau Produsen sebelum mengisi form, supaya form yang muncul sesuai.
- Kriteria: halaman pilihan sebelum form, tidak bisa skip

**US-03 — Input Bagian A (profil usaha)**
Sebagai enumerator, saya isi profil usaha responden sekali saat kunjungan pertama.
- Kriteria: semua field wajib terisi, tidak bisa submit kalau ada yang kosong, ada konfirmasi sebelum submit
- Field kritis PB: nama usaha, kab/kota, kecamatan, lat/long, komoditas utama, satuan, posisi usaha, no HP
- Field kritis Produsen: nama produsen, kab/kota, kecamatan, lat/long, tipe komoditas, satuan, status usaha, no HP

**US-04 — Input Bagian B (laporan mingguan)**
Sebagai enumerator, saya isi laporan mingguan dengan memilih responden yang sudah pernah diinput Bagian A-nya. Satu submission = satu komoditas.
- Kriteria: dropdown pilih nama responden, komoditas otomatis terisi dari profil, stok awal otomatis carry-over dari stok akhir minggu lalu (manual hanya jika submission pertama), semua field wajib terisi, field angka tidak boleh kosong atau huruf
- Baris arus masuk/keluar: dinamis, bisa tambah/hapus bebas

**US-05 — Riwayat submission**
Sebagai enumerator, saya bisa melihat semua submission yang pernah saya input, diurutkan dari yang terbaru.
- Kriteria: tampil tabel riwayat (nama responden, komoditas, tanggal submit, periode laporan, status), bisa klik untuk lihat detail

**US-06 — Edit submission**
Sebagai enumerator, saya bisa mengedit submission milik saya yang ternyata salah.
- Kriteria: form edit pre-filled dengan data lama, semua validasi tetap berjalan, ada log "last edited by [nama] at [waktu]"

**US-07 — Hapus submission**
Sebagai enumerator, saya bisa menandai submission saya sebagai tidak valid kalau ternyata data salah besar.
- Kriteria: soft delete (flag `is_deleted = TRUE`), muncul konfirmasi "Yakin hapus?", data tetap tersimpan di Sheets tapi tidak muncul di riwayat aktif dan tidak masuk Power BI

---

### Admin

**US-08 — Admin dashboard**
Sebagai admin, saya bisa melihat semua submission dari semua enumerator dalam satu tabel.
- Kriteria: akses via route `/admin`, hanya email admin yang bisa masuk, tabel bisa difilter by tipe responden / enumerator / komoditas / periode / status

**US-09 — Edit data siapapun**
Sebagai admin, saya bisa mengedit submission dari enumerator manapun.
- Kriteria: sama seperti US-06 tapi tidak terbatas pada submission sendiri, log mencatat "edited by admin"

**US-10 — Soft delete data siapapun**
Sebagai admin, saya bisa menghapus (soft delete) submission dari enumerator manapun.
- Kriteria: konfirmasi wajib, alasan hapus dicatat di kolom `delete_reason`

**US-11 — Lihat data yang sudah dihapus**
Sebagai admin, saya bisa melihat data yang sudah di-soft-delete untuk keperluan audit.
- Kriteria: toggle "Tampilkan data terhapus" di admin panel, data muncul dengan label merah "DIHAPUS"

---

## 6. Validasi & Error Handling

### Aturan Validasi Form

| Field | Aturan |
|---|---|
| Semua field teks wajib | Tidak boleh kosong, tidak boleh hanya spasi |
| Field angka (volume, harga, stok) | Harus angka, tidak boleh negatif, tidak boleh kosong |
| Stok | Boleh 0 |
| Tanggal periode | Tanggal akhir harus setelah tanggal mulai, tidak boleh di masa depan |
| Dropdown (kab/kota, komoditas, satuan, dll) | Harus pilih salah satu, tidak boleh kosong |
| No HP | Format angka, minimal 10 digit |
| Latitude | Angka desimal, range -8.5 sampai -7.2 |
| Longitude | Angka desimal, range 109.9 sampai 111.3 |
| Koordinat di luar range | Warning "Koordinat di luar wilayah DIY, yakin lanjut?" — bisa tetap submit |
| Baris arus masuk/keluar | Minimal 1 baris wajib diisi, setiap baris yang dibuka harus diisi lengkap |

### Perilaku Error
- Error muncul inline di bawah field yang bermasalah, bukan popup
- Tombol submit disabled sampai semua field valid
- Kalau submit gagal (network error / Sheets error), muncul toast "Gagal menyimpan, coba lagi" — data form tidak hilang
- Kalau submit berhasil, muncul toast hijau + redirect ke halaman riwayat

---

## 7. Struktur Data (Google Sheets)

> Konversi satuan ke ton dilakukan di Power BI, bukan di sistem input. Data disimpan dalam satuan asli yang diinput enumerator.

### Tabel 1: `profil_PB`

| Kolom | Tipe | Keterangan |
|---|---|---|
| row_id | string | UUID auto-generate |
| submitted_by | string | Email enumerator |
| submitted_at | datetime | Timestamp submit |
| last_edited_by | string | Email yang terakhir edit |
| last_edited_at | datetime | Timestamp edit terakhir |
| is_deleted | boolean | FALSE default |
| delete_reason | string | Diisi saat soft delete |
| nama_usaha | string | |
| nama_narasumber | string | |
| alamat | string | |
| kab_kota | string | Enum: Kota Yogyakarta, Sleman, Bantul, Kulon Progo, Gunungkidul |
| kecamatan | string | |
| latitude | number | Desimal, range -8.5 s/d -7.2 |
| longitude | number | Desimal, range 109.9 s/d 111.3 |
| lama_usaha_tahun | number | |
| posisi_usaha | string | Enum: Pedagang besar, Distributor, Grosir, Agen, Pemasok luar daerah, Lainnya |
| komoditas_utama | string | Enum dari 20 komoditas |
| satuan_utama | string | Enum: kg, liter, ekor, kuintal, ton |
| no_hp | string | |
| asal_pasokan | string | Enum: Dalam DIY, Luar DIY, Campuran |
| daerah_asal_terbesar | string | |
| jenis_pemasok | string | Enum |
| pemasok_tetap | string | Enum: Ya, Tidak, Campuran |
| frekuensi_masuk | string | Enum: Harian, 2-3 kali/minggu, Mingguan, Tidak tentu |
| ketergantungan_luar_diy | string | Enum: Ya, Tidak, Sebagian |
| sistem_pembelian | string | Enum |
| cara_pengiriman_masuk | string | Enum |
| kapasitas_normal | number | |
| kapasitas_satuan_periode | string | Enum: hari, minggu, bulan |
| pembeli_utama | string | Enum |
| wilayah_pemasaran | string | Enum |
| daerah_tujuan_utama | string | |
| sistem_penjualan | string | Enum |
| moda_transportasi | string | Enum |
| ada_grade | boolean | |
| pencatatan | string | Enum: Lengkap, Sederhana, Tidak ada |
| media_laporan | string | Enum |
| kontak_pic | string | |
| catatan_keluar_diy | string | Tujuan + volume rata-rata/minggu |

### Tabel 2: `profil_Produsen`

| Kolom | Tipe | Keterangan |
|---|---|---|
| row_id | string | UUID auto-generate |
| submitted_by | string | Email enumerator |
| submitted_at | datetime | |
| last_edited_by | string | |
| last_edited_at | datetime | |
| is_deleted | boolean | FALSE default |
| delete_reason | string | |
| nama_produsen | string | |
| nama_narasumber | string | |
| alamat | string | |
| kab_kota | string | Enum: Kota Yogyakarta, Sleman, Bantul, Kulon Progo, Gunungkidul |
| kecamatan | string | |
| latitude | number | Desimal, range -8.5 s/d -7.2 |
| longitude | number | Desimal, range 109.9 s/d 111.3 |
| lama_usaha_tahun | number | |
| status_usaha | string | Enum: Individu, Kelompok, Perusahaan, Lainnya |
| tipe_komoditas | string | Enum dari 20 komoditas |
| satuan_utama | string | Enum: kg, liter, ekor, kuintal, ton |
| no_hp | string | |
| luas_lahan | string | ha / ekor / unit |
| kapasitas_normal | number | |
| kapasitas_satuan_periode | string | Enum: minggu, bulan, musim |
| periode_produksi | string | Enum: Harian, Mingguan, Bulanan, Musiman, Tidak tentu |
| puncak_produksi | string | Bulan/periode |
| produksi_terendah | string | Bulan/periode |
| dipengaruhi_musim | boolean | |
| input_paling_penting | string | Enum |
| estimasi_produksi_per_tahun | number | |
| pembeli_utama | string | Enum |
| tujuan_utama | string | Enum |
| daerah_tujuan_1 | string | |
| proporsi_tujuan_1 | number | % |
| daerah_tujuan_2 | string | Nullable |
| proporsi_tujuan_2 | number | Nullable |
| daerah_tujuan_3 | string | Nullable |
| proporsi_tujuan_3 | number | Nullable |
| moda_angkut | string | Enum |
| pencatatan_produksi | string | Enum: Lengkap, Sederhana, Tidak ada |
| media_laporan | string | Enum |
| kontak_pic | string | |
| catatan_keluar_diy | string | |

### Tabel 3: `laporan_ringkasan`

1 baris per responden × komoditas × minggu. Berisi indikator utama dan metadata laporan.

| Kolom | Tipe | Keterangan |
|---|---|---|
| row_id | string | UUID |
| tipe_responden | string | PB / Produsen |
| id_responden | string | FK ke profil_PB atau profil_Produsen |
| nama_responden | string | Denormalized untuk kemudahan baca |
| kab_kota_responden | string | Denormalized untuk filter Power BI |
| submitted_by | string | Email enumerator |
| submitted_at | datetime | |
| last_edited_by | string | |
| last_edited_at | datetime | |
| is_deleted | boolean | |
| delete_reason | string | |
| periode_mulai | date | |
| periode_akhir | date | |
| komoditas | string | |
| satuan | string | kg / liter / ekor / kuintal / ton |
| stok_awal | number | Auto carry-over; manual jika submission pertama |
| vol_masuk | number | PB: volume barang masuk / Produsen: volume produksi |
| vol_keluar | number | PB: volume keluar/terjual / Produsen: volume terjual |
| stok_akhir | number | |
| stok_cukup_hari | number | Estimasi stok cukup berapa hari |
| harga_beli | number | PB only, nullable untuk Produsen |
| harga_jual | number | |
| perubahan_vol_masuk | string | Enum: Turun, Tetap, Naik |
| perubahan_vol_keluar | string | Enum: Turun, Tetap, Naik |
| perubahan_stok | string | Enum: Turun, Tetap, Naik |
| perubahan_harga_beli | string | Enum: Turun, Tetap, Naik — nullable Produsen |
| perubahan_harga_jual | string | Enum: Turun, Tetap, Naik |
| penyebab_perubahan | string | Multi-pilih, disimpan comma-separated |
| susut_volume | number | |
| susut_persen | number | Nullable |
| penyebab_susut | string | Enum |
| ada_keluar_diy | boolean | |
| vol_keluar_diy | number | Nullable |
| tujuan_keluar_diy | string | Nullable |
| ada_kendala_distribusi | boolean | |
| kendala_distribusi | string | Enum, nullable |
| ada_kendala_produksi | boolean | Produsen only |
| kendala_produksi | string | Enum, nullable — Produsen only |
| biaya_produksi_naik | boolean | Produsen only |
| input_naik | string | Produsen only, nullable |
| status_stok | string | Enum: Aman, Menipis, Berlebih |
| kondisi_pasokan | string | Enum: Turun, Normal, Naik |
| kondisi_permintaan | string | Enum: Turun, Normal, Naik |
| ada_kejadian_khusus | boolean | |
| kejadian_khusus | string | Nullable |
| dampak_kejadian | string | Enum, nullable |
| catatan_enumerator | string | Opsional |
| status_validasi | string | Enum: Lengkap, Perlu klarifikasi |

### Tabel 4: `arus_masuk`

1 baris per sumber pasokan per laporan. FK ke `laporan_ringkasan`.

| Kolom | Tipe | Keterangan |
|---|---|---|
| row_id | string | UUID |
| id_laporan | string | FK ke laporan_ringkasan.row_id |
| id_responden | string | Denormalized untuk filter |
| tipe_responden | string | PB / Produsen |
| komoditas | string | Denormalized |
| periode_mulai | date | Denormalized untuk filter Power BI |
| is_deleted | boolean | Ikut soft-delete laporan induk |
| no_urut | number | 1, 2, 3, ... |
| daerah_asal | string | Kab/kota atau provinsi asal |
| jenis_pemasok | string | Enum: Produsen, Pengepul, Distributor, Pedagang besar, Pabrikan/importir, Agen |
| volume | number | |
| satuan | string | |
| harga_beli | number | |
| keterangan | string | Opsional |

### Tabel 5: `arus_keluar`

1 baris per tujuan distribusi per laporan. FK ke `laporan_ringkasan`.

| Kolom | Tipe | Keterangan |
|---|---|---|
| row_id | string | UUID |
| id_laporan | string | FK ke laporan_ringkasan.row_id |
| id_responden | string | Denormalized |
| tipe_responden | string | PB / Produsen |
| komoditas | string | Denormalized |
| periode_mulai | date | Denormalized untuk filter Power BI |
| is_deleted | boolean | Ikut soft-delete laporan induk |
| no_urut | number | 1, 2, 3, ... |
| daerah_tujuan | string | Kab/kota atau provinsi tujuan |
| jenis_pembeli | string | Enum: Pedagang pasar, Eceran, Pedagang besar, Horeka, Industri, Konsumen besar — PB; Pengepul, Grosir, Distributor, Pasar, Penggilingan/RPA/RPH, Konsumen, Industri/Horeka — Produsen |
| volume | number | |
| satuan | string | |
| harga_jual | number | |
| keluar_diy | boolean | |
| keterangan | string | Opsional |

---

## 8. Integrasi & Kalkulasi Power BI

### 8.1. Skema Hubungan Model (Tabel Referensi)
Untuk membentuk hubungan *star schema* di Power BI, database Google Sheets menyediakan 6 tabel referensi utama:
1. **`REF_Komoditas`**: Daftar 20 komoditas strategis. Relasikan `id_komoditas` ke data transaksi.
2. **`REF_Wilayah`**: Daftar 78 Kapanewon (Kecamatan kabupaten) & Kemantren (Kecamatan kota) di DIY.
   - Skema: `id_kab_kota | nama_kab_kota | kecamatan | latitude | longitude`
   - Kolom `latitude` dan `longitude` di sheet ini digunakan sebagai koordinat peta GIS (terutama jika koordinat di profil responden tidak valid atau ingin dikelompokkan per kecamatan).
   - Relasikan `kecamatan` ke `kecamatan` di tabel profil usaha/produsen.
3. **`REF_Kalender`**: Daftar minggu periode pelaporan (tidak granular harian untuk meningkatkan performa Power BI).
   - Skema: `id_periode | periode_mulai | periode_akhir | minggu_ke | bulan | nama_bulan | tahun | label_periode`
   - `id_periode` menggunakan format ISO 8601 (contoh: `2026-W24`).
   - Relasikan `id_periode` ke kolom `id_periode` di tabel transaksi (`laporan_ringkasan`, `arus_masuk`, `arus_keluar`).
4. **`REF_Satuan`**: Faktor konversi standar untuk unit berat.
   - Skema: `satuan | faktor_konversi_ton`
   - Relasikan `satuan` ke kolom `satuan` di tabel transaksi.
5. **`REF_Konversi_Komoditas`**: Faktor konversi spesifik komoditas (terutama untuk unit non-berat seperti `liter` minyak dan `ekor` hewan).
   - Skema: `id_komoditas | nama_komoditas | satuan | faktor_konversi_ton`
   - Data konversi khusus:
     - Minyak Goreng: `liter` -> `0.00092` ton/liter
     - Daging Ayam Ras: `ekor` -> `0.0018` ton/ekor
     - Daging Sapi: `ekor` -> `0.4` ton/ekor
     - Komoditas lainnya (kg): `kg` -> `0.001` ton/kg
6. **`REF_Konsumsi`**: Kebutuhan mingguan (demand) komoditas per kabupaten/kota dalam satuan ton. Ini adalah data krusial untuk menghitung neraca surplus/defisit.
   - Skema: `id_kab_kota | id_komoditas | kebutuhan_mingguan_ton`

### 8.2. Penanganan Laporan Ringkasan (PB vs Produsen) — Masalah 3
Tabel `laporan_ringkasan` menggabungkan data Pedagang Besar (PB) dan Produsen. Untuk memprosesnya di Power BI, Anda dapat menggunakan salah satu dari metode berikut:

#### Opsi A: Memisahkan Tabel di Power Query (Direkomendasikan)
Buat duplikasi tabel `laporan_ringkasan` di Power Query Editor:
1. Klik kanan pada query `laporan_ringkasan` -> **Duplicate**.
2. Namai query baru sebagai `Laporan_Ringkasan_PB`, lalu filter kolom `tipe_responden` agar hanya bernilai **"PB"**.
3. Duplicate kembali query asli, namai sebagai `Laporan_Ringkasan_Produsen`, lalu filter kolom `tipe_responden` agar hanya bernilai **"Produsen"**.

#### Opsi B: Membuat Tabel Terkalkulasi (Calculated Table) menggunakan DAX
Buat tabel baru di Power BI Desktop dengan formula DAX berikut:
```dax
Laporan_Ringkasan_PB = FILTER(laporan_ringkasan, laporan_ringkasan[tipe_responden] = "PB")
```
```dax
Laporan_Ringkasan_Produsen = FILTER(laporan_ringkasan, laporan_ringkasan[tipe_responden] = "Produsen")
```

#### Opsi C: Menggunakan Filter DAX pada Measures (Tanpa Membagi Tabel)
Jika tidak ingin membagi tabel fisik, gunakan fungsi `CALCULATE` untuk menyaring data secara langsung di setiap Measure:
```dax
Total Vol Masuk PB = CALCULATE(SUM(laporan_ringkasan[vol_masuk]), laporan_ringkasan[tipe_responden] = "PB")
```
```dax
Total Vol Masuk Produsen = CALCULATE(SUM(laporan_ringkasan[vol_masuk]), laporan_ringkasan[tipe_responden] = "Produsen")
```

### 8.3. Rumus Neraca Tataniaga
Rumus neraca surplus/defisit dihitung per wilayah kabupaten/kota dan per komoditas:

```
Total Ketersediaan = Produksi Lokal + Pasokan Masuk + Stok Awal
Total Penggunaan   = Kebutuhan Konsumsi Wilayah (REF_Konsumsi) + Distribusi Keluar DIY + Susut + Stok Akhir
Neraca Bersih      = Total Ketersediaan - Total Penggunaan
```

Status neraca:
- **Surplus** → Neraca Bersih > 0
- **Seimbang** → Neraca Bersih ≈ 0
- **Defisit** → Neraca Bersih < 0

Kalkulasi konversi volume ke ton di Power BI harus menggunakan join ke `REF_Konversi_Komoditas[faktor_konversi_ton]` atau `REF_Satuan[faktor_konversi_ton]` tergantung pada komoditas dan satuannya.

### 8.4. Catatan Format Koordinat Wilayah (Latitude & Longitude)
Untuk mencegah kesalahan interpretasi ribuan/desimal akibat perbedaan locale spreadsheet (misal dot `.` dibaca ribuan pada locale ID sehingga `-7.797023` berubah menjadi `-7797023`), sistem backend Apps Script otomatis meng-override penulisan koordinat `latitude` & `longitude` pada profil responden langsung sebagai float desimal murni (`setValue()`). Pastikan regional settings di Power BI Anda diatur ke format Indonesia/US yang sesuai saat memetakan titik koordinat ke visual peta GIS.

---

## 9. Tech Stack

| Layer | Teknologi | Alasan |
|---|---|---|
| Frontend | React + Vite | Fast dev, component-based |
| Auth | Firebase Authentication | Google OAuth gratis, zero server |
| Database | Google Sheets (5 sheet) | Direct connect ke Power BI, gratis |
| Backend/API | Google Apps Script | Read/write Sheets, gratis, no server |
| Hosting | Firebase Hosting | Gratis, deploy mudah |
| Styling | Tailwind CSS | Cepat, konsisten |

---

## 10. Arsitektur Teknis

```
React App (Firebase Hosting)
    ↓ Google OAuth
Firebase Auth
    ↓ ID token
Apps Script Web App (doPost / doGet)
    ↓ read/write
Google Sheets (5 sheets)
    ↓ direct connector
Power BI Dashboard TIRTA
```

**Flow submit Bagian B:**
1. Enumerator pilih responden → sistem auto-fetch stok akhir minggu lalu → pre-fill stok awal
2. Enumerator isi form + tambah baris arus masuk/keluar dinamis
3. Klik Submit → React validasi semua field
4. React kirim POST ke Apps Script dengan payload JSON + secret key
5. Apps Script:
   - Append 1 baris ke `laporan_ringkasan`
   - Append N baris ke `arus_masuk` (dengan id_laporan)
   - Append M baris ke `arus_keluar` (dengan id_laporan)
6. Return success → React toast hijau + redirect riwayat

**Flow soft delete:**
- Set `is_deleted = TRUE` di `laporan_ringkasan`
- Set `is_deleted = TRUE` di semua baris `arus_masuk` dan `arus_keluar` dengan `id_laporan` yang sama

---

## 11. Halaman & Navigasi

```
/                     → redirect ke /login kalau belum login
/login                → halaman Google Login
/dashboard            → pilih: Input Baru / Riwayat Saya
/input                → pilih tipe: Pedagang Besar / Produsen
/input/pb/a           → Form Bagian A - Pedagang Besar
/input/pb/b           → Form Bagian B - Pedagang Besar
/input/produsen/a     → Form Bagian A - Produsen
/input/produsen/b     → Form Bagian B - Produsen
/riwayat              → Tabel riwayat submission enumerator
/riwayat/:id          → Detail + edit submission
/admin                → Admin panel (restricted)
/admin/:id            → Detail + edit submission (admin)
```

---

## 12. Prioritas Development

### Phase 1 — Core PB (target: secepat mungkin)
- [ ] Setup Firebase Auth + Google Login
- [ ] Setup Google Sheets 5 tabel + Apps Script endpoint
- [ ] Form Bagian A PB + validasi + koordinat
- [ ] Form Bagian B PB + validasi + baris dinamis arus masuk/keluar
- [ ] Auto carry-over stok awal
- [ ] Riwayat submission + edit
- [ ] Soft delete (cascade ke arus_masuk & arus_keluar)

### Phase 2 — Produsen + Admin
- [ ] Form Bagian A Produsen + validasi
- [ ] Form Bagian B Produsen + validasi
- [ ] Admin panel (view all, filter, edit, soft-delete)
- [ ] Toggle lihat data terhapus

### Phase 3 — Polish
- [ ] Summary per enumerator (berapa submission minggu ini)
- [ ] Export CSV dari admin panel
- [ ] Auto-save draft di localStorage

---

## 13. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Apps Script rate limit (6 min/eksekusi) | Submit lambat / gagal | 1 submit = max 3 operasi Sheets (ringkasan + arus masuk + arus keluar), payload ringan |
| Google Sheets down | Tidak bisa input | Tampilkan error jelas, form data tidak hilang (state di React) |
| Enumerator salah pilih tipe responden | Data masuk tabel salah | Konfirmasi "Anda memilih Pedagang Besar, lanjutkan?" sebelum form terbuka |
| Duplikasi submission | Data ganda di Power BI | row_id UUID unik, admin bisa soft-delete duplikat |
| Stok awal carry-over salah (minggu dilewat) | Neraca tidak akurat | Warning jika stok awal yang di-carry-over berasal dari lebih dari 2 minggu lalu |
| Koordinat di luar range DIY | Titik GIS meleset | Warning saat input, bisa tetap submit tapi tercatat |
| Baris arus masuk/keluar tidak konsisten saat edit | Data arus berubah tidak terduga | Edit arus: hapus semua baris lama → insert ulang semua baris baru |

---

## 14. Definition of Done

- Semua field wajib tervalidasi, tidak bisa submit kalau kosong
- Data submitted muncul di Google Sheets dalam < 5 detik
- Baris `arus_masuk` dan `arus_keluar` ter-link ke `laporan_ringkasan` via `id_laporan`
- Soft delete cascade ke semua tabel terkait
- Stok awal auto carry-over dari minggu sebelumnya
- Power BI bisa pull data dengan filter `is_deleted = FALSE`
- Koordinat lat/long tersimpan di profil untuk layer GIS
- Tidak ada data yang benar-benar terhapus permanen dari Sheets
