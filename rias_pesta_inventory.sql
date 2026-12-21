-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 21, 2026 at 05:35 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `rias_pesta_inventory`
--

-- --------------------------------------------------------

--
-- Table structure for table `akun`
--

CREATE TABLE `akun` (
  `id_akun` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `kata_sandi_hash` varchar(255) NOT NULL,
  `jumlah_percobaan_gagal` int(11) NOT NULL DEFAULT 0,
  `batas_akses_sampai` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `akun`
--

INSERT INTO `akun` (`id_akun`, `nama`, `email`, `kata_sandi_hash`, `jumlah_percobaan_gagal`, `batas_akses_sampai`) VALUES
(1, 'Siti Rahmawati', 'admin@riaspesta.test', '$2y$12$lgsWvMJSSK9eAqW32eWqT.NVW5BXV5r.zcsGU09KIcuzn2R6JWUmW', 0, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `detail_pesanan`
--

CREATE TABLE `detail_pesanan` (
  `id_detail` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `id_paket` int(11) DEFAULT NULL,
  `id_produk` int(11) DEFAULT NULL,
  `jenis_item` enum('Produk','Paket') NOT NULL,
  `nama_item` varchar(150) NOT NULL,
  `harga_satuan` decimal(12,2) NOT NULL,
  `jumlah` int(11) NOT NULL DEFAULT 1,
  `subtotal` decimal(12,2) NOT NULL
) ;

-- --------------------------------------------------------

--
-- Table structure for table `invoice`
--

CREATE TABLE `invoice` (
  `id_invoice` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `nomor_invoice` varchar(30) NOT NULL,
  `total_harga` decimal(12,2) NOT NULL,
  `nominal_dp` decimal(12,2) NOT NULL,
  `total_dibayar` decimal(12,2) NOT NULL DEFAULT 0.00,
  `sisa_tagihan` decimal(12,2) NOT NULL,
  `status_pembayaran` enum('Menunggu Pembayaran DP','DP Terverifikasi','Lunas') NOT NULL DEFAULT 'Menunggu Pembayaran DP',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `kategori_komponen`
--

CREATE TABLE `kategori_komponen` (
  `id_kategori_komponen` int(11) NOT NULL,
  `nama` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `kategori_komponen`
--

INSERT INTO `kategori_komponen` (`id_kategori_komponen`, `nama`) VALUES
(3, 'Attire & Makeup'),
(1, 'Dekorasi'),
(4, 'Include'),
(2, 'Tenda');

-- --------------------------------------------------------

--
-- Table structure for table `kategori_paket`
--

CREATE TABLE `kategori_paket` (
  `id_kategori_paket` int(11) NOT NULL,
  `nama` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `kategori_paket`
--

INSERT INTO `kategori_paket` (`id_kategori_paket`, `nama`) VALUES
(1, 'House Wedding'),
(3, 'Photo-Video'),
(2, 'Wedding Gedung');

-- --------------------------------------------------------

--
-- Table structure for table `komponen`
--

CREATE TABLE `komponen` (
  `id_komponen` int(11) NOT NULL,
  `id_kategori_komponen` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `komponen`
--

INSERT INTO `komponen` (`id_komponen`, `id_kategori_komponen`, `nama`) VALUES
(1, 1, 'Pelaminan + Pentas'),
(2, 1, 'Mini Garden'),
(3, 1, 'Lighting Pelaminan'),
(4, 1, 'Dekor Kamar'),
(5, 1, 'Wedding Gate'),
(6, 1, 'Wedding Sign'),
(7, 1, 'Dekorasi Set Akad Nikah'),
(8, 1, 'Kotak Duit'),
(9, 1, 'Kain Dinding'),
(10, 1, 'Dekor Utama (L x T)'),
(11, 1, 'Standing Jalan / Pargola'),
(12, 1, 'Standing Flower'),
(13, 1, 'Karpet'),
(14, 2, 'Tenda'),
(15, 2, 'Kursi + Sampul'),
(16, 2, 'Pentas Orgen'),
(17, 2, 'Blower'),
(18, 2, 'Meja Hidangan'),
(19, 2, 'Meja Pondok'),
(20, 2, 'Meja Tamu'),
(21, 2, 'Meja Bulat'),
(22, 2, 'Pintu Masuk'),
(23, 2, 'Janur'),
(24, 3, 'Baju Akad'),
(25, 3, 'Baju Resepsi'),
(26, 3, 'Baju Besan'),
(27, 3, 'Aksesoris Pengantin'),
(28, 3, 'Makeup Pengantin Akad + Resepsi'),
(29, 3, 'Makeup Touch Up Resepsi'),
(30, 3, 'Makeup Orang Tua'),
(31, 4, 'Orgen Sound'),
(32, 4, 'Henna'),
(33, 4, 'MC Akad'),
(34, 4, 'MC'),
(35, 4, 'Musik Orgen'),
(36, 4, 'Musik Akustik + Saxo/Keyboard'),
(37, 4, 'Foto & Video'),
(38, 4, 'Team WO');

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2026_01_01_000001_create_master_katalog_tables', 1),
(2, '2026_01_01_000002_create_transaksi_tables', 1),
(3, '2026_01_01_000003_create_akun_dan_keamanan_tables', 1),
(4, '2026_01_01_000004_create_konfigurasi_tables', 1);

-- --------------------------------------------------------

--
-- Table structure for table `paket`
--

CREATE TABLE `paket` (
  `id_paket` int(11) NOT NULL,
  `id_kategori_paket` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `gambar_url` varchar(255) DEFAULT NULL,
  `harga` decimal(12,2) NOT NULL,
  `fasilitas` text DEFAULT NULL,
  `layanan` text DEFAULT NULL,
  `status_ketersediaan` enum('Aktif','Nonaktif') NOT NULL DEFAULT 'Aktif',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `paket`
--

INSERT INTO `paket` (`id_paket`, `id_kategori_paket`, `nama`, `deskripsi`, `gambar_url`, `harga`, `fasilitas`, `layanan`, `status_ketersediaan`, `created_at`, `updated_at`) VALUES
(1, 1, 'House Wedding Silver', 'Paket pernikahan di rumah: dekorasi, tenda, attire & makeup.', NULL, 8000000.00, 'Pelaminan + Pentas (Pentas 4M), Lighting Pelaminan, Wedding Gate, Wedding Sign, Kotak Duit x1, Kain Dinding, Tenda x3 (Standar 4x6), Kursi + Sampul x80, Pentas Orgen, Meja Hidangan x1, Meja Pondok x1, Meja Tamu x1, Pintu Masuk x1 (Lembayung), Janur x1, Baju Akad x1 (1 pasang), Baju Resepsi x1 (1 pasang), Aksesoris Pengantin, Makeup Pengantin Akad + Resepsi, Makeup Touch Up Resepsi, Makeup Orang Tua x2', 'Pengiriman, pemasangan, dan pembongkaran perlengkapan', 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(2, 1, 'House Wedding Gold', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', NULL, 14000000.00, 'Pelaminan + Pentas (Pentas 4x4 / 4x6), Mini Garden, Lighting Pelaminan, Wedding Gate, Wedding Sign, Dekorasi Set Akad Nikah, Kotak Duit x1, Kain Dinding, Karpet (Karpet jalan lebih kurang 20M), Tenda x3 (Semi Balon 4x6), Kursi + Sampul x100, Pentas Orgen, Blower x2, Meja Hidangan x2, Meja Pondok x2, Meja Tamu x1, Pintu Masuk x1 (Kerucut), Janur x1, Baju Akad x1 (1 pasang), Baju Resepsi x1 (1 pasang), Aksesoris Pengantin, Makeup Pengantin Akad + Resepsi, Makeup Touch Up Resepsi, Makeup Orang Tua x2, Orgen Sound (Pukul 17.00 WIB), Henna, MC Akad', 'Pengiriman, pemasangan, dan pembongkaran perlengkapan', 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(3, 1, 'House Wedding Platinum I', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', NULL, 16500000.00, 'Pelaminan + Pentas (Pentas 6M), Mini Garden, Lighting Pelaminan, Dekor Kamar, Wedding Gate, Wedding Sign, Dekorasi Set Akad Nikah, Kotak Duit x2, Kain Dinding, Karpet (Full Karpet), Tenda x4 (Semi Balon 4x6), Kursi + Sampul x150, Pentas Orgen, Blower x3, Meja Hidangan x2, Meja Pondok x2, Meja Tamu x2, Meja Bulat x2, Pintu Masuk x1 (Kerucut), Janur x1, Baju Akad x1 (1 pasang), Baju Resepsi x2 (2 pasang), Baju Besan x2 (2 pasang), Aksesoris Pengantin, Makeup Pengantin Akad + Resepsi, Makeup Touch Up Resepsi, Makeup Orang Tua x2, Orgen Sound (Pukul 17.00 WIB), Henna, MC Akad', 'Pengiriman, pemasangan, dan pembongkaran perlengkapan', 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(4, 1, 'House Wedding Platinum II', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', NULL, 18000000.00, 'Pelaminan + Pentas (Pentas 6M), Mini Garden, Lighting Pelaminan, Dekor Kamar, Wedding Gate, Wedding Sign, Dekorasi Set Akad Nikah, Kotak Duit x2, Kain Dinding, Karpet (Full Karpet), Tenda x4 (Balon 4x6), Kursi + Sampul x150, Pentas Orgen, Blower x3, Meja Hidangan x2, Meja Pondok x2, Meja Tamu x2, Meja Bulat x2, Pintu Masuk x1 (Kerucut), Janur x1, Baju Akad x1 (1 pasang), Baju Resepsi x2 (2 pasang), Baju Besan x2 (2 pasang), Aksesoris Pengantin, Makeup Pengantin Akad + Resepsi, Makeup Touch Up Resepsi, Makeup Orang Tua x2, Orgen Sound (Pukul 17.00 WIB), Henna, MC Akad', 'Pengiriman, pemasangan, dan pembongkaran perlengkapan', 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(5, 1, 'House Wedding Diamond I', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', NULL, 20000000.00, 'Pelaminan + Pentas (Pentas 6M), Mini Garden, Lighting Pelaminan, Dekor Kamar, Wedding Gate, Wedding Sign, Dekorasi Set Akad Nikah, Kotak Duit x2, Kain Dinding (Full), Karpet (Full Karpet), Tenda x4 (Semi Balon 6x6), Kursi + Sampul x200, Pentas Orgen, Blower x4, Meja Hidangan x2, Meja Pondok x2, Meja Tamu x2, Meja Bulat x3, Pintu Masuk x2 (Kerucut), Janur x1, Baju Akad x1 (1 pasang), Baju Resepsi x2 (2 pasang), Baju Besan x2 (2 pasang), Aksesoris Pengantin, Makeup Pengantin Akad + Resepsi, Makeup Touch Up Resepsi, Makeup Orang Tua x2, Orgen Sound (Pukul 17.00 WIB), Henna, MC Akad', 'Pengiriman, pemasangan, dan pembongkaran perlengkapan', 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(6, 1, 'House Wedding Diamond II', 'Paket pernikahan di rumah, termasuk orgen sound, henna, MC akad.', NULL, 22000000.00, 'Pelaminan + Pentas (Pentas 6M), Mini Garden, Lighting Pelaminan, Dekor Kamar, Wedding Gate, Wedding Sign, Dekorasi Set Akad Nikah, Kotak Duit x2, Kain Dinding (Full), Karpet (Full Karpet), Tenda x4 (Balon 6x6), Kursi + Sampul x200, Pentas Orgen, Blower x4, Meja Hidangan x2, Meja Pondok x2, Meja Tamu x2, Meja Bulat x3, Pintu Masuk x2 (Kerucut), Janur x1, Baju Akad x1 (1 pasang), Baju Resepsi x2 (2 pasang), Baju Besan x2 (2 pasang), Aksesoris Pengantin, Makeup Pengantin Akad + Resepsi, Makeup Touch Up Resepsi, Makeup Orang Tua x2, Orgen Sound (Pukul 17.00 WIB), Henna, MC Akad', 'Pengiriman, pemasangan, dan pembongkaran perlengkapan', 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(7, 2, 'Wedding Gedung Orgen', 'Paket wedding gedung dengan musik orgen. Harga belum termasuk sewa gedung.', NULL, 24000000.00, 'Mini Garden, Lighting Pelaminan, Wedding Gate, Wedding Sign (Kaca/Akrilik), Dekorasi Set Akad Nikah, Kotak Duit x2 (Kotak Amplop), Dekor Utama (L x T) (L 12 x T 4 Meter), Standing Jalan / Pargola, Standing Flower, Karpet (Karpet Jalan), Baju Akad x1 (1 pasang), Baju Resepsi x2 (2 pasang), Baju Besan x2 (2 pasang), Aksesoris Pengantin, Makeup Pengantin Akad + Resepsi, Makeup Touch Up Resepsi, Makeup Orang Tua x2, Henna (@linihenna_mc), MC (@hanadhiya_k, @fifahmc, @linihenna_mc), Musik Orgen (s/d selesai), Foto & Video (@qalixa_pictures, @kalavisual.co, @epc_picture), Team WO x5 (5 orang)', 'Pengiriman, pemasangan, dan pembongkaran perlengkapan', 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(8, 2, 'Wedding Gedung Akustik', 'Paket wedding gedung dengan musik akustik + saxo/keyboard. Harga belum termasuk sewa gedung.', NULL, 26000000.00, 'Mini Garden, Lighting Pelaminan, Wedding Gate, Wedding Sign (Kaca/Akrilik), Dekorasi Set Akad Nikah, Kotak Duit x2 (Kotak Amplop), Dekor Utama (L x T) (L 12 x T 4 Meter), Standing Jalan / Pargola, Standing Flower, Karpet (Karpet Jalan), Baju Akad x1 (1 pasang), Baju Resepsi x2 (2 pasang), Baju Besan x2 (2 pasang), Aksesoris Pengantin, Makeup Pengantin Akad + Resepsi, Makeup Touch Up Resepsi, Makeup Orang Tua x2, Henna (@linihenna_mc), MC (@hanadhiya_k, @fifahmc, @linihenna_mc), Musik Akustik + Saxo/Keyboard (s/d selesai), Foto & Video (@qalixa_pictures, @kalavisual.co, @epc_picture), Team WO x5 (5 orang)', 'Pengiriman, pemasangan, dan pembongkaran perlengkapan', 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(9, 3, 'Photo-Video Qalixa Pictures', 'Akad-Resepsi: 120 lembar cetak 4R, 1 cetak 20R, 1 cetak 18R, 2 frame ukir 20R & 18R, 1 album magnetic 10 sheet, video cinematik 5-6 menit, 1 fotografer, 1 videografer, semua file di-backup di FD.', NULL, 0.00, NULL, NULL, 'Nonaktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(10, 3, 'Photo-Video Kalavisual.co', 'Akad-Resepsi: cetak 18R 1 unit, cetak 4R 100 unit, album magnetic, cinematic 4 menit, foto all file edit, 1 fotografer, 1 videografer, 1 asisten.', NULL, 0.00, NULL, NULL, 'Nonaktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(11, 3, 'Photo-Video EPC Picture', 'Akad-Resepsi: 16R + frame, 10RS + frame, 4R 100 lembar, file di-backup di FD, video cinematik, 2 fotografer.', NULL, 0.00, NULL, NULL, 'Nonaktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48');

-- --------------------------------------------------------

--
-- Table structure for table `paket_komponen`
--

CREATE TABLE `paket_komponen` (
  `id_paket` int(11) NOT NULL,
  `id_komponen` int(11) NOT NULL,
  `jumlah` int(11) DEFAULT NULL,
  `keterangan` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `paket_komponen`
--

INSERT INTO `paket_komponen` (`id_paket`, `id_komponen`, `jumlah`, `keterangan`) VALUES
(1, 1, NULL, 'Pentas 4M'),
(1, 3, NULL, NULL),
(1, 5, NULL, NULL),
(1, 6, NULL, NULL),
(1, 8, 1, NULL),
(1, 9, NULL, NULL),
(1, 14, 3, 'Standar 4x6'),
(1, 15, 80, NULL),
(1, 16, NULL, NULL),
(1, 18, 1, NULL),
(1, 19, 1, NULL),
(1, 20, 1, NULL),
(1, 22, 1, 'Lembayung'),
(1, 23, 1, NULL),
(1, 24, 1, '1 pasang'),
(1, 25, 1, '1 pasang'),
(1, 27, NULL, NULL),
(1, 28, NULL, NULL),
(1, 29, NULL, NULL),
(1, 30, 2, NULL),
(2, 1, NULL, 'Pentas 4x4 / 4x6'),
(2, 2, NULL, NULL),
(2, 3, NULL, NULL),
(2, 5, NULL, NULL),
(2, 6, NULL, NULL),
(2, 7, NULL, NULL),
(2, 8, 1, NULL),
(2, 9, NULL, NULL),
(2, 13, NULL, 'Karpet jalan lebih kurang 20M'),
(2, 14, 3, 'Semi Balon 4x6'),
(2, 15, 100, NULL),
(2, 16, NULL, NULL),
(2, 17, 2, NULL),
(2, 18, 2, NULL),
(2, 19, 2, NULL),
(2, 20, 1, NULL),
(2, 22, 1, 'Kerucut'),
(2, 23, 1, NULL),
(2, 24, 1, '1 pasang'),
(2, 25, 1, '1 pasang'),
(2, 27, NULL, NULL),
(2, 28, NULL, NULL),
(2, 29, NULL, NULL),
(2, 30, 2, NULL),
(2, 31, NULL, 'Pukul 17.00 WIB'),
(2, 32, NULL, NULL),
(2, 33, NULL, NULL),
(3, 1, NULL, 'Pentas 6M'),
(3, 2, NULL, NULL),
(3, 3, NULL, NULL),
(3, 4, NULL, NULL),
(3, 5, NULL, NULL),
(3, 6, NULL, NULL),
(3, 7, NULL, NULL),
(3, 8, 2, NULL),
(3, 9, NULL, NULL),
(3, 13, NULL, 'Full Karpet'),
(3, 14, 4, 'Semi Balon 4x6'),
(3, 15, 150, NULL),
(3, 16, NULL, NULL),
(3, 17, 3, NULL),
(3, 18, 2, NULL),
(3, 19, 2, NULL),
(3, 20, 2, NULL),
(3, 21, 2, NULL),
(3, 22, 1, 'Kerucut'),
(3, 23, 1, NULL),
(3, 24, 1, '1 pasang'),
(3, 25, 2, '2 pasang'),
(3, 26, 2, '2 pasang'),
(3, 27, NULL, NULL),
(3, 28, NULL, NULL),
(3, 29, NULL, NULL),
(3, 30, 2, NULL),
(3, 31, NULL, 'Pukul 17.00 WIB'),
(3, 32, NULL, NULL),
(3, 33, NULL, NULL),
(4, 1, NULL, 'Pentas 6M'),
(4, 2, NULL, NULL),
(4, 3, NULL, NULL),
(4, 4, NULL, NULL),
(4, 5, NULL, NULL),
(4, 6, NULL, NULL),
(4, 7, NULL, NULL),
(4, 8, 2, NULL),
(4, 9, NULL, NULL),
(4, 13, NULL, 'Full Karpet'),
(4, 14, 4, 'Balon 4x6'),
(4, 15, 150, NULL),
(4, 16, NULL, NULL),
(4, 17, 3, NULL),
(4, 18, 2, NULL),
(4, 19, 2, NULL),
(4, 20, 2, NULL),
(4, 21, 2, NULL),
(4, 22, 1, 'Kerucut'),
(4, 23, 1, NULL),
(4, 24, 1, '1 pasang'),
(4, 25, 2, '2 pasang'),
(4, 26, 2, '2 pasang'),
(4, 27, NULL, NULL),
(4, 28, NULL, NULL),
(4, 29, NULL, NULL),
(4, 30, 2, NULL),
(4, 31, NULL, 'Pukul 17.00 WIB'),
(4, 32, NULL, NULL),
(4, 33, NULL, NULL),
(5, 1, NULL, 'Pentas 6M'),
(5, 2, NULL, NULL),
(5, 3, NULL, NULL),
(5, 4, NULL, NULL),
(5, 5, NULL, NULL),
(5, 6, NULL, NULL),
(5, 7, NULL, NULL),
(5, 8, 2, NULL),
(5, 9, NULL, 'Full'),
(5, 13, NULL, 'Full Karpet'),
(5, 14, 4, 'Semi Balon 6x6'),
(5, 15, 200, NULL),
(5, 16, NULL, NULL),
(5, 17, 4, NULL),
(5, 18, 2, NULL),
(5, 19, 2, NULL),
(5, 20, 2, NULL),
(5, 21, 3, NULL),
(5, 22, 2, 'Kerucut'),
(5, 23, 1, NULL),
(5, 24, 1, '1 pasang'),
(5, 25, 2, '2 pasang'),
(5, 26, 2, '2 pasang'),
(5, 27, NULL, NULL),
(5, 28, NULL, NULL),
(5, 29, NULL, NULL),
(5, 30, 2, NULL),
(5, 31, NULL, 'Pukul 17.00 WIB'),
(5, 32, NULL, NULL),
(5, 33, NULL, NULL),
(6, 1, NULL, 'Pentas 6M'),
(6, 2, NULL, NULL),
(6, 3, NULL, NULL),
(6, 4, NULL, NULL),
(6, 5, NULL, NULL),
(6, 6, NULL, NULL),
(6, 7, NULL, NULL),
(6, 8, 2, NULL),
(6, 9, NULL, 'Full'),
(6, 13, NULL, 'Full Karpet'),
(6, 14, 4, 'Balon 6x6'),
(6, 15, 200, NULL),
(6, 16, NULL, NULL),
(6, 17, 4, NULL),
(6, 18, 2, NULL),
(6, 19, 2, NULL),
(6, 20, 2, NULL),
(6, 21, 3, NULL),
(6, 22, 2, 'Kerucut'),
(6, 23, 1, NULL),
(6, 24, 1, '1 pasang'),
(6, 25, 2, '2 pasang'),
(6, 26, 2, '2 pasang'),
(6, 27, NULL, NULL),
(6, 28, NULL, NULL),
(6, 29, NULL, NULL),
(6, 30, 2, NULL),
(6, 31, NULL, 'Pukul 17.00 WIB'),
(6, 32, NULL, NULL),
(6, 33, NULL, NULL),
(7, 2, NULL, NULL),
(7, 3, NULL, NULL),
(7, 5, NULL, NULL),
(7, 6, NULL, 'Kaca/Akrilik'),
(7, 7, NULL, NULL),
(7, 8, 2, 'Kotak Amplop'),
(7, 10, NULL, 'L 12 x T 4 Meter'),
(7, 11, NULL, NULL),
(7, 12, NULL, NULL),
(7, 13, NULL, 'Karpet Jalan'),
(7, 24, 1, '1 pasang'),
(7, 25, 2, '2 pasang'),
(7, 26, 2, '2 pasang'),
(7, 27, NULL, NULL),
(7, 28, NULL, NULL),
(7, 29, NULL, NULL),
(7, 30, 2, NULL),
(7, 32, NULL, '@linihenna_mc'),
(7, 34, NULL, '@hanadhiya_k, @fifahmc, @linihenna_mc'),
(7, 35, NULL, 's/d selesai'),
(7, 37, NULL, '@qalixa_pictures, @kalavisual.co, @epc_picture'),
(7, 38, 5, '5 orang'),
(8, 2, NULL, NULL),
(8, 3, NULL, NULL),
(8, 5, NULL, NULL),
(8, 6, NULL, 'Kaca/Akrilik'),
(8, 7, NULL, NULL),
(8, 8, 2, 'Kotak Amplop'),
(8, 10, NULL, 'L 12 x T 4 Meter'),
(8, 11, NULL, NULL),
(8, 12, NULL, NULL),
(8, 13, NULL, 'Karpet Jalan'),
(8, 24, 1, '1 pasang'),
(8, 25, 2, '2 pasang'),
(8, 26, 2, '2 pasang'),
(8, 27, NULL, NULL),
(8, 28, NULL, NULL),
(8, 29, NULL, NULL),
(8, 30, 2, NULL),
(8, 32, NULL, '@linihenna_mc'),
(8, 34, NULL, '@hanadhiya_k, @fifahmc, @linihenna_mc'),
(8, 36, NULL, 's/d selesai'),
(8, 37, NULL, '@qalixa_pictures, @kalavisual.co, @epc_picture'),
(8, 38, 5, '5 orang');

-- --------------------------------------------------------

--
-- Table structure for table `pembayaran`
--

CREATE TABLE `pembayaran` (
  `id_pembayaran` int(11) NOT NULL,
  `id_pesanan` int(11) NOT NULL,
  `jenis_pembayaran` enum('DP','Pelunasan') NOT NULL,
  `nominal` decimal(12,2) NOT NULL,
  `bukti_transfer` varchar(255) DEFAULT NULL,
  `format_bukti` enum('JPG','JPEG','PNG','PDF') DEFAULT NULL,
  `ukuran_bukti_kb` int(11) DEFAULT NULL,
  `tanggal_pembayaran` date DEFAULT NULL,
  `status_verifikasi` enum('Menunggu Verifikasi','Terverifikasi','Ditolak') NOT NULL DEFAULT 'Menunggu Verifikasi',
  `alasan_penolakan` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ;

-- --------------------------------------------------------

--
-- Table structure for table `pengaturan`
--

CREATE TABLE `pengaturan` (
  `kunci` varchar(50) NOT NULL,
  `nilai` varchar(100) NOT NULL,
  `keterangan` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `pengaturan`
--

INSERT INTO `pengaturan` (`kunci`, `nilai`, `keterangan`) VALUES
('durasi_blokir_menit', '15', 'Lama pembatasan login'),
('maks_login_gagal', '5', 'Batas login gagal berturut-turut'),
('maks_ukuran_bukti_mb', '5', 'Ukuran maksimal bukti transfer'),
('masa_token_reset_menit', '30', 'Masa berlaku token reset password'),
('persentase_dp', '50', 'Persentase DP dari total biaya');

-- --------------------------------------------------------

--
-- Table structure for table `pesanan`
--

CREATE TABLE `pesanan` (
  `id_pesanan` int(11) NOT NULL,
  `kode_referensi_webads` varchar(50) DEFAULT NULL,
  `nomor_pesanan` varchar(20) NOT NULL,
  `nama_customer` varchar(100) NOT NULL,
  `nomor_whatsapp` varchar(20) NOT NULL,
  `tanggal_acara` date DEFAULT NULL,
  `lokasi_acara` varchar(255) NOT NULL,
  `kebutuhan_acara` text NOT NULL,
  `total_biaya` decimal(12,2) NOT NULL DEFAULT 0.00,
  `nominal_dp` decimal(12,2) NOT NULL DEFAULT 0.00,
  `sisa_tagihan` decimal(12,2) NOT NULL DEFAULT 0.00,
  `status_pesanan` enum('Menunggu Validasi','Menunggu Konfirmasi Tanggal','Tervalidasi','Perlu Klarifikasi','Ditolak','DP Terbayar','Acara Selesai') NOT NULL DEFAULT 'Menunggu Validasi',
  `status_dp` enum('Belum Dapat Dibayar','Menunggu Pembayaran DP','Menunggu Verifikasi','Terverifikasi','Ditolak') NOT NULL DEFAULT 'Belum Dapat Dibayar',
  `status_pelunasan` enum('Belum Lunas','Menunggu Verifikasi','Ditolak','Lunas') NOT NULL DEFAULT 'Belum Lunas',
  `alasan_status` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

-- --------------------------------------------------------

--
-- Table structure for table `produk`
--

CREATE TABLE `produk` (
  `id_produk` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  `kategori` enum('House Wedding','Wedding Gedung','Photo-Video','Sewa Baju') NOT NULL DEFAULT 'Sewa Baju',
  `gambar_url` varchar(255) DEFAULT NULL,
  `harga` decimal(12,2) NOT NULL,
  `fasilitas` text DEFAULT NULL,
  `layanan` text DEFAULT NULL,
  `status_ketersediaan` enum('Aktif','Nonaktif') NOT NULL DEFAULT 'Aktif',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `produk`
--

INSERT INTO `produk` (`id_produk`, `nama`, `deskripsi`, `kategori`, `gambar_url`, `harga`, `fasilitas`, `layanan`, `status_ketersediaan`, `created_at`, `updated_at`) VALUES
(1, 'Sewa Baju Dewasa', 'Penyewaan baju dewasa. Harga mulai dari Rp100.000, tergantung model.', 'Sewa Baju', NULL, 100000.00, NULL, NULL, 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(2, 'Sewa Baju Anak', 'Penyewaan baju anak. Harga mulai dari Rp75.000, tergantung model.', 'Sewa Baju', NULL, 75000.00, NULL, NULL, 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48'),
(3, 'Sewa Kebaya Dewasa Maroon', 'Penyewaan kebaya dewasa warna maroon (contoh dari skenario).', 'Sewa Baju', NULL, 100000.00, NULL, NULL, 'Aktif', '2026-12-20 11:49:48', '2026-12-20 11:49:48');

-- --------------------------------------------------------

--
-- Table structure for table `rekening_tujuan`
--

CREATE TABLE `rekening_tujuan` (
  `id_rekening` int(11) NOT NULL,
  `nama_bank` varchar(50) NOT NULL,
  `nomor_rekening` varchar(30) NOT NULL,
  `nama_pemilik` varchar(100) NOT NULL,
  `status_ketersediaan` enum('Aktif','Nonaktif') NOT NULL DEFAULT 'Aktif'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `rekening_tujuan`
--

INSERT INTO `rekening_tujuan` (`id_rekening`, `nama_bank`, `nomor_rekening`, `nama_pemilik`, `status_ketersediaan`) VALUES
(1, 'Bank BRI', '1234-5678-9012', 'Rias Pesta', 'Aktif');

-- --------------------------------------------------------

--
-- Table structure for table `token_reset`
--

CREATE TABLE `token_reset` (
  `id_token` int(11) NOT NULL,
  `id_akun` int(11) NOT NULL,
  `token` varchar(100) NOT NULL,
  `waktu_kedaluwarsa` datetime NOT NULL,
  `sudah_digunakan` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `akun`
--
ALTER TABLE `akun`
  ADD PRIMARY KEY (`id_akun`),
  ADD UNIQUE KEY `akun_email_unique` (`email`);

--
-- Indexes for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  ADD PRIMARY KEY (`id_detail`),
  ADD KEY `detail_pesanan_id_pesanan_foreign` (`id_pesanan`),
  ADD KEY `detail_pesanan_id_paket_foreign` (`id_paket`),
  ADD KEY `detail_pesanan_id_produk_foreign` (`id_produk`);

--
-- Indexes for table `invoice`
--
ALTER TABLE `invoice`
  ADD PRIMARY KEY (`id_invoice`),
  ADD UNIQUE KEY `invoice_id_pesanan_unique` (`id_pesanan`),
  ADD UNIQUE KEY `invoice_nomor_invoice_unique` (`nomor_invoice`);

--
-- Indexes for table `kategori_komponen`
--
ALTER TABLE `kategori_komponen`
  ADD PRIMARY KEY (`id_kategori_komponen`),
  ADD UNIQUE KEY `kategori_komponen_nama_unique` (`nama`);

--
-- Indexes for table `kategori_paket`
--
ALTER TABLE `kategori_paket`
  ADD PRIMARY KEY (`id_kategori_paket`),
  ADD UNIQUE KEY `kategori_paket_nama_unique` (`nama`);

--
-- Indexes for table `komponen`
--
ALTER TABLE `komponen`
  ADD PRIMARY KEY (`id_komponen`),
  ADD UNIQUE KEY `komponen_nama_unique` (`nama`),
  ADD KEY `komponen_id_kategori_komponen_foreign` (`id_kategori_komponen`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `paket`
--
ALTER TABLE `paket`
  ADD PRIMARY KEY (`id_paket`),
  ADD UNIQUE KEY `paket_nama_unique` (`nama`),
  ADD KEY `paket_id_kategori_paket_foreign` (`id_kategori_paket`);

--
-- Indexes for table `paket_komponen`
--
ALTER TABLE `paket_komponen`
  ADD PRIMARY KEY (`id_paket`,`id_komponen`),
  ADD KEY `paket_komponen_id_komponen_foreign` (`id_komponen`);

--
-- Indexes for table `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD PRIMARY KEY (`id_pembayaran`),
  ADD KEY `idx_pesanan_jenis` (`id_pesanan`,`jenis_pembayaran`);

--
-- Indexes for table `pengaturan`
--
ALTER TABLE `pengaturan`
  ADD PRIMARY KEY (`kunci`);

--
-- Indexes for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD PRIMARY KEY (`id_pesanan`),
  ADD UNIQUE KEY `pesanan_nomor_pesanan_unique` (`nomor_pesanan`),
  ADD UNIQUE KEY `pesanan_kode_referensi_webads_unique` (`kode_referensi_webads`),
  ADD KEY `idx_tanggal_acara` (`tanggal_acara`),
  ADD KEY `idx_status` (`status_pesanan`),
  ADD KEY `idx_akses` (`nomor_pesanan`,`nomor_whatsapp`);

--
-- Indexes for table `produk`
--
ALTER TABLE `produk`
  ADD PRIMARY KEY (`id_produk`),
  ADD UNIQUE KEY `produk_nama_unique` (`nama`);

--
-- Indexes for table `rekening_tujuan`
--
ALTER TABLE `rekening_tujuan`
  ADD PRIMARY KEY (`id_rekening`);

--
-- Indexes for table `token_reset`
--
ALTER TABLE `token_reset`
  ADD PRIMARY KEY (`id_token`),
  ADD UNIQUE KEY `token_reset_token_unique` (`token`),
  ADD KEY `token_reset_id_akun_foreign` (`id_akun`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `akun`
--
ALTER TABLE `akun`
  MODIFY `id_akun` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  MODIFY `id_detail` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `invoice`
--
ALTER TABLE `invoice`
  MODIFY `id_invoice` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `kategori_komponen`
--
ALTER TABLE `kategori_komponen`
  MODIFY `id_kategori_komponen` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `kategori_paket`
--
ALTER TABLE `kategori_paket`
  MODIFY `id_kategori_paket` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `komponen`
--
ALTER TABLE `komponen`
  MODIFY `id_komponen` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=39;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `paket`
--
ALTER TABLE `paket`
  MODIFY `id_paket` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pembayaran`
--
ALTER TABLE `pembayaran`
  MODIFY `id_pembayaran` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `pesanan`
--
ALTER TABLE `pesanan`
  MODIFY `id_pesanan` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `produk`
--
ALTER TABLE `produk`
  MODIFY `id_produk` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `rekening_tujuan`
--
ALTER TABLE `rekening_tujuan`
  MODIFY `id_rekening` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `token_reset`
--
ALTER TABLE `token_reset`
  MODIFY `id_token` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  ADD CONSTRAINT `detail_pesanan_id_paket_foreign` FOREIGN KEY (`id_paket`) REFERENCES `paket` (`id_paket`),
  ADD CONSTRAINT `detail_pesanan_id_pesanan_foreign` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`) ON DELETE CASCADE,
  ADD CONSTRAINT `detail_pesanan_id_produk_foreign` FOREIGN KEY (`id_produk`) REFERENCES `produk` (`id_produk`);

--
-- Constraints for table `invoice`
--
ALTER TABLE `invoice`
  ADD CONSTRAINT `invoice_id_pesanan_foreign` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`);

--
-- Constraints for table `komponen`
--
ALTER TABLE `komponen`
  ADD CONSTRAINT `komponen_id_kategori_komponen_foreign` FOREIGN KEY (`id_kategori_komponen`) REFERENCES `kategori_komponen` (`id_kategori_komponen`);

--
-- Constraints for table `paket`
--
ALTER TABLE `paket`
  ADD CONSTRAINT `paket_id_kategori_paket_foreign` FOREIGN KEY (`id_kategori_paket`) REFERENCES `kategori_paket` (`id_kategori_paket`);

--
-- Constraints for table `paket_komponen`
--
ALTER TABLE `paket_komponen`
  ADD CONSTRAINT `paket_komponen_id_komponen_foreign` FOREIGN KEY (`id_komponen`) REFERENCES `komponen` (`id_komponen`),
  ADD CONSTRAINT `paket_komponen_id_paket_foreign` FOREIGN KEY (`id_paket`) REFERENCES `paket` (`id_paket`) ON DELETE CASCADE;

--
-- Constraints for table `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD CONSTRAINT `pembayaran_id_pesanan_foreign` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`);

--
-- Constraints for table `token_reset`
--
ALTER TABLE `token_reset`
  ADD CONSTRAINT `token_reset_id_akun_foreign` FOREIGN KEY (`id_akun`) REFERENCES `akun` (`id_akun`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
