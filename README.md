# Eduvia Frontend

Rencana Pelaksanaan Pembelajaran Online — ruang kerja guru untuk menyusun materi, jadwal, dan kehadiran.

## Menjalankan
- Gunakan Node.js 22 LTS atau 24 LTS.
- Salin `.env.example` ke `.env` dan sesuaikan `VITE_API_URL`.
- Jalankan `npm ci`, dan `npm run dev`. Buka http://localhost:5173.
- Pastikan backend Eduvia berjalan pada port 3001 atau URL yang dikonfigurasi.

## Struktur
- `src/app`: routing dan layout aplikasi.
- `src/components`: komponen UI bersama.
- `src/config`: konfigurasi lingkungan.
- `src/features`: UI berdasarkan fitur auth, plans, profile, reports, admin, app.
- `src/hooks`: pengelolaan data async.
- `src/services`: komunikasi REST API.
- `src/styles`: token desain, layout, responsive style dan animasi.
- `src/utils`: logika tanggal, filter, dan statistik.
- `src/validations`: aturan form.
- `tests`: pengujian fungsi domain.

## QA
`npm run lint` · `npm test` · `npm run build`

Untuk deploy frontend ke Vercel gunakan framework Vite, output `dist`, dan set `VITE_API_URL` sesuai URL API serta `VITE_BLOB_UPLOADS=true` untuk upload langsung ke Vercel Blob privat. Routing SPA sudah dikonfigurasi. Backend harus mengizinkan origin frontend.

## Alur antarmuka
- Setelah registrasi berhasil, pengguna langsung masuk. Opsi mengingat nama pengguna tidak menyimpan kata sandi.
- Agenda mengelompokkan jadwal mulai hari ini. Kalender mingguan bisa membuka tanggal lain. Filter disimpan di URL agar tetap aktif setelah kembali dari detail.
- Riwayat berisi jadwal sebelum hari ini. Persentase kehadiran dihitung dari jadwal yang telah dimulai dengan status boolean. Nilai awal dari API tetap false, sehingga sesi mendatang ditampilkan sebagai Terjadwal dan sesi yang telah dimulai sebagai Tidak dihadiri sampai diperbarui.
- Lampiran dapat dipilih atau ditarik ke form. Navigasi keluar dari form yang berubah meminta konfirmasi.
- Guru hanya melihat jadwal miliknya; admin dapat melihat seluruh jadwal, mengelola kepemilikan, dan melihat daftar akun dari menu akun. Isolasi diwajibkan oleh backend.
- Laporan bulanan memiliki filter guru untuk admin, statistik kehadiran, grafik, dan ekspor PDF/XLSX. Bulan dan waktu mengikuti zona waktu perangkat. Persentase tidak menghitung jadwal mendatang.
- PWA: buka Aplikasi & pengingat dari menu akun, lalu Pasang aplikasi. Pengingat 15 menit aktif ketika Eduvia terbuka dan diizinkan; tidak ada Web Push background. Gunakan file ICS dari detail jadwal untuk alarm kalender saat aplikasi tertutup. Service worker hanya cache halaman offline publik dan ikon; data pribadi tidak di-cache.

## Tampilan
Menu navigasi desktop dan navigasi bawah di HP menggunakan rute yang sama. Tipografi menggunakan Cabinet Grotesk dari Fontshare, DM Sans dan Newsreader dari Fontsource. Animasi memakai Motion dan GSAP dengan dukungan preferensi gerakan terbatas.
