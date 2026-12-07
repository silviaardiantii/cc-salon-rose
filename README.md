# Rosé Salon (Next.js + Postgres)

## Jalankan lokal
```
npm install
npm run dev
```
Buka http://localhost:3000. Tanpa database, data tersimpan di `data/db.json`.
Untuk memakai Neon: buat `.env.local` berisi `DATABASE_URL=...`, lalu jalankan ulang `npm run dev`.

## Melihat database
- Saat `npm run dev`: buka http://localhost:3000/dev/db (otomatis 404 setelah di-deploy).
- Postgres Neon: dashboard Neon, menu Tables atau SQL Editor. Bisa juga DBeaver dengan connection string Neon.

## Deploy ke Vercel
Push ke GitHub, Import di vercel.com, lalu Storage > Create Database > Neon dan hubungkan ke project. Tabel dibuat otomatis.

## Mengubah isi
Layanan dan stylist: `lib/data.js`. Jam buka: `OPEN` dan `CLOSE` di `lib/db.js`. Teks tentang salon: `app/tentang/page.js`.
