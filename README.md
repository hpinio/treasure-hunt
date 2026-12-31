# Treasure Hunt Gereja v1.1.2

Lima tim memindai QR di enam pos. Pilih tim di satu HP dan buka semua QR dengan browser yang sama. Setelah jawaban benar, aplikasi menampilkan petunjuk sesuai rute tim. Semua tim berakhir di Pos 6.

- **v1** memakai soal Yohanes 8:12 di Pos 4.
- **v1.1** menampilkan anagram berbeda untuk setiap tim di Pos 4. Susunan huruf dan kuncinya tetap untuk tiap tim setiap kali halaman dibuka. QR Pos 4 tetap `?pos=4` dan progres dari v1 tetap bisa dilanjutkan.
- **v1.1.1** memperbarui instruksi Pos 1, 2, 5, dan 6, pesan finis, serta tampilan peringatan.
- **v1.1.2** memperbarui tantangan Pos 6 bersama Haritian dan anagram tujuh huruf untuk Tim 4 di Pos 4.

| Tim | Rute |
| --- | --- |
| 1 | 1 → 2 → 3 → 4 → 5 → 6 |
| 2 | 2 → 3 → 4 → 5 → 1 → 6 |
| 3 | 3 → 4 → 5 → 1 → 2 → 6 |
| 4 | 4 → 5 → 1 → 2 → 3 → 6 |
| 5 | 5 → 1 → 2 → 3 → 4 → 6 |

## GitHub Pages

Simpan struktur ZIP di repository `hpinio/treasure-hunt` pada branch `main`. Di **Settings → Pages**, pilih **Deploy from a branch**, branch **main**, folder **/docs**, lalu **Save**. Buka [halaman permainan](https://hpinio.github.io/treasure-hunt/) setelah deployment selesai. [Panduan GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

URL QR mengikuti `https://hpinio.github.io/treasure-hunt/?pos=1` sampai `?pos=6`. Bila nama repository berubah, sesuaikan semua QR sebelum dicetak. Untuk preview lokal, sajikan folder `docs` lewat HTTP, misalnya `python -m http.server 8000 --directory docs`. Buka `http://localhost:8000/`. Aplikasi menggunakan JavaScript modules dan penyimpanan browser.

## Briefing panitia

- Buka halaman permainan dan pilih tim untuk melihat petunjuk awal. Gunakan satu HP per tim. Jika kamera membuka browser lain atau mode privat, buka tautan QR di browser yang dipakai sebelumnya agar progres terbaca.
- Cocokkan label QR dengan lokasi pemasangan. Di Pos 2, tim menunjukkan foto kelompok di depan banner Natal kepada PakGem atau PakWaGem, lalu meminta kunci jawaban.
- Di Pos 4, tim menyusun semua huruf yang ditampilkan lalu mengetik kata hasilnya. Jika menyiapkan kartu fisik, tulis nomor tim dan huruf acak pada masing-masing dari lima kartu. Sediakan daftar jawaban terpisah untuk panitia.
- Di Pos 6, tim menemui Haritian dan menyelesaikan tantangan sebelum menerima kunci jawaban.
- Tim yang menuntaskan keenam pos menunjukkan layar selesai kepada Haritian untuk mengambil harta karun. Untuk menentukan pemenang, catat finis di meja panitia. Jika perlu verifikasi kehadiran di setiap pos, gunakan kartu tim yang diparaf panitia di tiap kunjungan. Pembagian rute memberi setiap tim titik awal yang berbeda. Durasi yang berbeda masih bisa membuat tim tiba bersamaan.
- **Reset tim ini** mengulang satu tim. **Reset semua tim** menghapus pilihan tim serta progres seluruh tim di browser tersebut. Gunakan setelah simulasi di HP peserta.

## Batas pemeriksaan

Aplikasi menolak pos yang belum giliran, jawaban salah, dan kirim ulang pos yang sudah selesai. GitHub Pages menyajikan situs statis. Kode jawaban dapat dibaca dari aset situs, tautan QR dapat diteruskan, dan data progres dapat diubah di perangkat. Layar selesai berguna sebagai petunjuk bagi pemain. Gunakan catatan panitia untuk hasil resmi.

## Unit test

Jalankan `node --test` dari root repository dengan Node.js 20 atau lebih baru. Unit test memakai Node.js bawaan tanpa instalasi paket.
