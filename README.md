# TIRTA Input System

Sistem Input Data Survei Arus Perdagangan Komoditas Strategis DIY 2026. Aplikasi ini dirancang untuk mempermudah enumerator lapangan dalam memasukkan data survei mingguan dari Pedagang Besar (PB) dan Produsen secara digital, tervalidasi, serta terintegrasi langsung dengan database Google Sheets untuk visualisasi di Power BI.

## Ringkasan Proyek

Proyek ini dibangun untuk menggantikan rekapitulasi data manual dari kuesioner kertas ke format digital. Dengan sistem ini, data yang masuk sudah tervalidasi di tingkat frontend sehingga meminimalkan typo, duplikasi, dan kesalahan entri. Data yang terkumpul langsung siap dikonsumsi oleh dashboard Power BI tanpa memerlukan proses pembersihan data (data cleaning) mingguan yang rumit.

## Arsitektur Sistem

Aplikasi ini menggunakan arsitektur serverless yang memanfaatkan ekosistem Firebase dan Google Workspace untuk menjaga biaya operasional tetap nol (free tier) namun tetap andal dan aman.

```mermaid
graph TD
    A[React App - Firebase Hosting] -->|Google OAuth| B[Firebase Auth]
    A -->|Payload JSON + Secret Key| C[Google Apps Script API]
    C -->|Read / Write| D[Google Sheets - Database]
    E[Power BI Dashboard] -->|Direct Connection| D
```

### Alur Kerja Utama
1. **Autentikasi**: Pengguna (Enumerator/Admin) masuk menggunakan akun Google melalui Firebase Auth.
2. **Pengisian Form**:
   - Bagian A: Profil Usaha (diisi sekali per responden saat kunjungan pertama).
   - Bagian B: Laporan Mingguan (diisi berkala, mendukung penambahan baris arus masuk dan keluar secara dinamis).
3. **Validasi**: Data divalidasi langsung secara real-time di sisi klien sebelum tombol submit aktif.
4. **Sinkronisasi**: Data dikirim ke Google Apps Script Web App yang bertindak sebagai API gateway untuk ditulis ke Google Sheets secara aman.
5. **Visualisasi**: Power BI menarik data dari Google Sheets secara real-time untuk memperbarui visualisasi dashboard.

## Fitur Utama

### Untuk Enumerator
* **Autentikasi Google**: Login mudah tanpa perlu mengelola kata sandi baru.
* **Deteksi Tipe Responden**: Formulir dinamis yang menyesuaikan input berdasarkan tipe responden (Pedagang Besar atau Produsen).
* **Manajemen Stok Otomatis**: Fitur carry-over stok awal berdasarkan stok akhir dari laporan minggu sebelumnya.
* **Input Arus Dinamis**: Penambahan baris transaksi arus masuk dan arus keluar secara fleksibel sesuai dengan kondisi lapangan.
* **Riwayat Submission**: Melihat daftar riwayat pengisian data pribadi secara terperinci dengan kemampuan untuk melakukan pengeditan atau penghapusan logis (soft delete).

### Untuk Administrator
* **Admin Panel Terpusat**: Memantau seluruh data survei yang dimasukkan oleh semua enumerator.
* **Manajemen Data Lanjutan**: Kemampuan mengedit dan menghapus (soft delete dengan menyertakan alasan) data dari responden mana pun.
* **Audit Trail**: Mengakses data yang telah dihapus melalui toggle filter khusus untuk keperluan pelacakan dan audit.

## Spesifikasi Teknologi

| Komponen | Teknologi | Keterangan |
|---|---|---|
| Frontend | React (v18), Vite | Kerangka kerja aplikasi web cepat dan modular. |
| Styling | Tailwind CSS, PostCSS | Sistem penataan gaya berbasis utilitas untuk antarmuka responsif. |
| Autentikasi | Firebase Authentication | Google OAuth untuk pelacakan identitas pengisi data secara aman. |
| Database | Google Sheets | Media penyimpanan data akhir (5 tabel utama) yang mudah diakses Power BI. |
| Backend API | Google Apps Script | Jembatan API serverless untuk komunikasi aman antara React dan Google Sheets. |
| Hosting | Firebase Hosting | Infrastruktur hosting statis yang cepat, aman, dan gratis. |

## Struktur Database (Google Sheets)

Data disimpan ke dalam 5 lembar kerja (sheets) dengan relasi sebagai berikut:

* **profil_PB**: Menyimpan profil usaha responden kategori Pedagang Besar.
* **profil_Produsen**: Menyimpan profil produsen strategis.
* **laporan_ringkasan**: Indikator utama laporan mingguan (stok awal, total volume masuk/keluar, stok akhir, harga rata-rata, dll.).
* **arus_masuk**: Detail asal pasokan komoditas per laporan mingguan (terelasi ke `laporan_ringkasan` via `id_laporan`).
* **arus_keluar**: Detail tujuan distribusi komoditas per laporan mingguan (terelasi ke `laporan_ringkasan` via `id_laporan`).

*Catatan: Semua operasi penghapusan menggunakan mekanisme soft delete dengan menandai kolom `is_deleted` menjadi `TRUE` agar data tidak hilang secara fisik dan tetap aman di Google Sheets.*

## Langkah Pemasangan

### Prasyarat
Sebelum memulai, pastikan Anda telah memasang:
* Node.js (versi 18 ke atas)
* npm atau yarn
* Akun Firebase
* Google Spreadsheet untuk penyimpanan data

### 1. Kloning Repositori
```bash
git clone <url-repositori>
cd tirta-system
```

### 2. Pasang Dependensi
```bash
npm install
```

### 3. Konfigurasi Lingkungan
Buat berkas `.env` di direktori utama proyek berdasarkan `.env.example`:
```bash
cp .env.example .env
```
Isi variabel lingkungan dengan kredensial Firebase dan tautan Apps Script Anda:
```env
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
VITE_SECRET_KEY=your_secret_key_same_as_in_apps_script

VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Jalankan Server Pengembangan
Jalankan aplikasi di lingkungan lokal:
```bash
npm run dev
```
Aplikasi akan berjalan secara lokal di alamat `http://localhost:5173`.

### 5. Bangun Aplikasi untuk Produksi
Untuk mengompilasi kode menjadi berkas statis siap pakai:
```bash
npm run build
```
Hasil kompilasi akan berada di dalam folder `dist`.

## Panduan Penerapan (Deployment)

### Penerapan Google Apps Script
1. Buat Google Spreadsheet baru.
2. Salin isi berkas di dalam folder `apps-script/Code.gs` ke editor Google Apps Script proyek Anda (Ekstensi -> Apps Script).
3. Atur variabel `SECRET_KEY` di dalam kode Apps Script agar sama dengan `VITE_SECRET_KEY` di React.
4. Terapkan (Deploy) sebagai Aplikasi Web dengan akses "Anyone" (Siapa saja).
5. Salin URL Web App yang dihasilkan dan masukkan ke variabel `VITE_APPS_SCRIPT_URL` di berkas `.env`.

### Penerapan Firebase Hosting
1. Pasang Firebase CLI jika belum tersedia:
   ```bash
   npm install -g firebase-tools
   ```
2. Masuk ke akun Firebase Anda:
   ```bash
   firebase login
   ```
3. Inisialisasi Firebase di direktori proyek (jika belum terhubung):
   ```bash
   firebase init hosting
   ```
   *Pilih direktori publik: `dist`, dan konfigurasi sebagai single-page app (SPA): `Yes`.*
4. Deploy proyek ke Firebase:
   ```bash
   firebase deploy --only hosting
   ```

## Aturan Validasi Input

Untuk menjamin kualitas data yang masuk ke Power BI, sistem menerapkan validasi ketat sebelum formulir dikirim:
* **Angka Positif**: Field numerik seperti volume, harga, dan stok tidak boleh bernilai negatif atau berisi karakter non-angka.
* **Rentang Koordinat**: Validasi geografis khusus wilayah DIY (Latitude: -8.5 s/d -7.2; Longitude: 109.9 s/d 111.3). Input di luar rentang ini akan memicu peringatan konfirmasi sebelum pengiriman.
* **Relasi Tanggal**: Tanggal akhir periode laporan harus setelah tanggal awal, dan tidak boleh menggunakan tanggal di masa depan.
* **Kelengkapan Arus**: Minimal wajib mengisi satu baris transaksi pada detail arus masuk dan arus keluar. Setiap baris arus yang ditambahkan harus terisi lengkap.
