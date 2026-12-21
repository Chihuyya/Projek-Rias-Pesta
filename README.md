**Rias Pesta Wedding & Celebration** adalah sistem pemesanan dan manajemen layanan pernikahan yang terdiri dari dua aplikasi terintegrasi:

- **Web Ads (Frontend Publik):** Menampilkan katalog paket & produk satuan, keranjang pemesanan, formulir data acara, pelacakan status pesanan, perbaikan data acara saat perlu klarifikasi, unggah bukti pembayaran (DP & pelunasan), serta unduh invoice PDF.
- **Web Inventory (Backend API & Panel Admin):** Mengelola data produk, paket pernikahan, rekening tujuan, validasi pesanan, verifikasi pembayaran, dan laporan transaksi.

**Tech Stack:**
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, GSAP, Lenis, Motion
- **Backend:** Laravel (PHP), MySQL / MariaDB

---

## Prasyarat

- PHP >= 8.2 & Composer
- Node.js >= 18 & npm
- MySQL / MariaDB (misal melalui XAMPP)

---

## Instalasi Pertama Kali (Setelah Clone)

### 1. Setup Database
1. Nyalakan **MySQL / MariaDB** di XAMPP Control Panel.
2. Buat database baru bernama `rias_pesta_inventory` (via phpMyAdmin atau CLI).

### 2. Setup Backend (`Web Inventory Rias Pesta`)
```powershell
cd "Web Inventory Rias Pesta"
composer install
copy .env.example .env
php artisan key:generate
```
Atur konfigurasi database di file `.env`:
```env
DB_DATABASE=rias_pesta_inventory
DB_USERNAME=root
DB_PASSWORD=
```
Jalankan migrasi dan seeder (membuat tabel + data awal akun admin & katalog):
```powershell
php artisan migrate --seed
```
*(Opsional — hanya jika ingin mengedit & membangun ulang panel admin React di folder `frontend/`:)*
```powershell
cd frontend
npm install
npm run build
```

### 3. Setup Frontend (`Web Ads Rias Pesta`)
```powershell
cd "Web Ads Rias Pesta"
npm install
copy .env.example .env
```

---

## Cara Menjalankan Kedua Web

> **Penting:** Pastikan **MySQL / MariaDB** sudah menyala dan nilai `VITE_API_BASE` di `Web Ads Rias Pesta/.env` sudah sesuai dengan jaringan yang dipakai.

### Mode 1 Laptop (`localhost`)

Pastikan isi `Web Ads Rias Pesta/.env`:
```env
VITE_API_BASE=http://localhost:8000/api
VITE_ADMIN_LOGIN_URL=http://localhost:8000/admin/login
VITE_USE_MOCK=false
```

**Terminal 1 — Backend (Web Inventory / Laravel):**
```powershell
cd "Web Inventory Rias Pesta"
php artisan serve --host=127.0.0.1 --port=8000
```
- Panel Admin: `http://localhost:8000/admin/login`

**Terminal 2 — Frontend (Web Ads / Vite):**
```powershell
cd "Web Ads Rias Pesta"
npm run dev
```
- Web Publik: `http://localhost:8443/`

### Mode 2 Laptop / Hotspot HP (Jaringan Lokal)

1. Cek IPv4 laptop server dengan perintah `ipconfig` (contoh: `192.168.43.10`).
2. Ubah `Web Ads Rias Pesta/.env`:
   ```env
   VITE_API_BASE=http://192.168.43.10:8000/api
   VITE_ADMIN_LOGIN_URL=http://192.168.43.10:8000/admin/login
   VITE_USE_MOCK=false
   ```
3. Tambahkan `http://192.168.43.10:8443` ke baris `WEBADS_ORIGINS` di `Web Inventory Rias Pesta/.env` (pisahkan dengan koma).
4. Jalankan backend dengan host `0.0.0.0`:
   ```powershell
   php artisan serve --host=0.0.0.0 --port=8000
   ```
5. Jalankan frontend seperti biasa (`npm run dev`). Restart kedua terminal setiap kali mengubah file `.env`.

---

## Cara Mematikan

- Tekan `Ctrl + C` di masing-masing terminal.
- Klik **Stop** pada **MySQL** di XAMPP Control Panel.
