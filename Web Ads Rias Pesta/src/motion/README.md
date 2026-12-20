# Motion layer

Semua animasi ada di folder ini, terpisah dari komponen halaman.

| File | Fungsi |
| --- | --- |
| `MotionProvider.tsx` | Lenis smooth scroll (disinkron ke GSAP ticker), tombol magnetic, preloader (sekali per sesi) |
| `useAutoMotion.ts` | Engine GSAP + ScrollTrigger: reveal heading / teks / kartu / gambar + parallax gambar besar. Otomatis menangkap elemen yang muncul belakangan (katalog dari API, filter) |
| `PageTransition.tsx` | Transisi antar halaman (Motion `AnimatePresence` + tirai maroon) dan reset scroll |
| `ScrollProgress.tsx` | Garis progress scroll di atas layar |
| `CountUp.tsx` | Harga yang menghitung naik (dipakai di kartu Beranda) |

## Yang gampang diatur

- Kecepatan smooth scroll: `lerp` di `MotionProvider.tsx` (lebih kecil = lebih "licin").
- Durasi / easing reveal: fungsi `reveal()` di `useAutoMotion.ts`.
- Kekuatan parallax: `yPercent` / `scale` di `prepare()` (jaga `scale` >= 1 + 2 x yPercent/100).
- Matikan animasi di satu elemen: tambahkan `data-motion-skip` pada elemen itu.
- Matikan preloader: buat `shouldShowIntro()` mengembalikan `false`.

Semua efek otomatis mati bila pengunjung mengaktifkan "reduce motion" di OS,
dan otomatis tampil penuh saat dicetak (Invoice).
