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
- `src/features`: UI berdasarkan fitur auth, plans, profile.
- `src/hooks`: pengelolaan data async.
- `src/services`: komunikasi REST API.
- `src/styles`: token desain, layout, responsive style dan animasi.
- `src/utils`: logika tanggal, filter, dan statistik.
- `src/validations`: aturan form.
- `tests`: pengujian fungsi domain.

## QA
`npm run lint` · `npm test` · `npm run build`

Untuk deploy frontend ke Vercel gunakan framework Vite, output `dist`, dan set `VITE_API_URL` sesuai URL API serta `VITE_BLOB_UPLOADS=true` untuk upload langsung ke Vercel Blob privat. Routing SPA sudah dikonfigurasi. Backend harus mengizinkan origin frontend.

## Catatan
Tidak ada data akun palsu pada profil. UI contoh dalam halaman login hanya ilustrasi berlabel. Profil dapat mengubah nama pengguna sesuai skema database asli. Jadwal dapat dicari, diedit, dihapus, dan dikelompokkan hari ini/besok/mendatang/riwayat; rancangan warna mempertahankan identitas sakura melalui rose dan plum. Jadwal baru tetap mengikuti nilai awal kehadiran false dari versi asli.
