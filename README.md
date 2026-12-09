# Ayska Eveline Ikbar | Personal Portfolio

Website portofolio pribadi **Ayska Eveline Ikbar**, siswi SMK Telkom Sidoarjo jurusan Sistem Informasi Jaringan Aplikasi (SIJA) peminatan AI Specialist yang berfokus pada Data Science, Machine Learning, dan UI/UX Design.

Dibangun dengan antarmuka interaktif bergaya kanvas desain (kotak seleksi, jalur pesawat kertas mengikuti scroll, folder 3D interaktif, timeline pengalaman, dan arena avatar kontak).

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4
- **Animasi**: Framer Motion (`framer-motion`)
- **Tipografi**: `Plus Jakarta Sans`, `Caveat`, `JetBrains Mono` (Google Fonts)

## Fitur Utama

- **Scroll-Linked Flight Path**: jalur kurva putus-putus dengan ikon pesawat kertas yang melaju dan berbelok mengikuti posisi scroll.
- **Hero Interaktif**: stiker foto Ayska yang memantul saat diklik, headline dengan kotak seleksi & tag kursor, chip kategori cepat, serta keycap mekanis 3D (`⌘ + C` untuk salin email dengan animasi partikel dan `⌘ + V` untuk efek api-api lucu).
- **Featured Folders (3D)**: tiga folder interaktif (`Projects`, `Skills & Stack`, `Certs & Roles`) dengan animasi kartu pratinjau mengembang, dilengkapi jendela inspektor dengan tab, pencarian, filter keahlian, dan empty state.
- **Recent Experience & Timeline**: kartu sorotan interaktif dengan modal detail dan strip timeline horizontal untuk seluruh riwayat pendidikan, sertifikasi, prestasi, serta organisasi.
- **Interactive Catch-Me Contact**: arena avatar yang menghindar saat kursor mendekat atau disentuh di layar sentuh, kartu kontak dengan tombol salin satu klik untuk email dan nomor WhatsApp.
- **Resume Modal Siap Cetak**: tombol `Resume ↗` di navbar dan menu avatar melayang membuka ringkasan CV yang dapat langsung dicetak atau disimpan sebagai PDF.

## Struktur Proyek

```text
porto_ayes/
├── public/
│   ├── ayska.jpg                 # Foto profil Ayska
│   ├── favicon.svg               # Favicon SVG bertema seleksi kanvas
│   └── robots.txt                # Aturan crawler pencarian
├── src/
│   ├── assets/figma/             # 30 aset SVG lokal (ikon, folder, jalur pesawat)
│   ├── components/
│   │   ├── AboutSection.tsx      # Polaroid profil & narasi Tentang Saya
│   │   ├── ContactSection.tsx    # Arena avatar interaktif & kartu kontak
│   │   ├── ErrorBoundary.tsx     # Penanganan error runtime yang aman
│   │   ├── FeaturedFolders.tsx   # Folder 3D interaktif & modal inspektor
│   │   ├── FlightPathOverlay.tsx # Jalur pesawat kertas mengikuti scroll
│   │   ├── FloatingAvatarMenu.tsx# Menu navigasi cepat di kanan bawah
│   │   ├── Footer.tsx            # Footer + tombol salin email & tautan sosial
│   │   ├── Hero.tsx              # Hero, chip kategori & keycap 3D
│   │   ├── Navbar.tsx            # Wordmark kotak seleksi, badge & tombol Resume
│   │   ├── RecentExperience.tsx  # Sorotan pengalaman & timeline horizontal
│   │   ├── ResumeModal.tsx       # Modal CV siap cetak / simpan PDF
│   │   └── Toast.tsx             # Notifikasi feedback salin & interaksi
│   ├── data/
│   │   └── ayska.ts              # Sumber data tunggal biodata, proyek & pengalaman
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html                    # Entry HTML + metadata SEO & Open Graph
├── package.json
├── tsconfig.json
├── vercel.json                   # Konfigurasi deploy & security header Vercel
└── vite.config.ts
```

## Cara Menjalankan Secara Lokal

Pastikan **Node.js 20+** dan **npm** sudah terpasang.

```bash
# 1. Install dependensi
npm install

# 2. Jalankan server pengembangan
npm run dev

# 3. Cek tipe TypeScript tanpa build
npm run typecheck

# 4. Build untuk produksi (hasil ada di folder dist/)
npm run build

# 5. Pratinjau hasil build produksi secara lokal
npm run preview
```

## Cara Memperbarui Biodata, Proyek, atau Tautan

Semua konten teks, daftar proyek, 10 keahlian, sertifikasi, timeline pengalaman, dan kontak tersimpan terpusat di **`src/data/ayska.ts`**.

- **Menambah link repo/demo proyek**: buka `src/data/ayska.ts`, ubah properti proyek di array `PROJECTS`.
- **Mengganti foto profil**: timpa file `public/ayska.jpg` dengan foto baru (pertahankan nama file atau ubah `photoUrl` di `src/data/ayska.ts`).
- **Mengubah kontak/sosial media**: perbarui objek `AYSKA_PROFILE` di `src/data/ayska.ts`.

## Deploy

Proyek ini adalah aplikasi statis Vite (`dist/`) yang siap dideploy langsung tanpa konfigurasi tambahan:

- **Vercel**: impor repositori Git ke Vercel. File `vercel.json` sudah menyiapkan preset Vite, cache aset statis, dan security header.
- **Netlify**: atur Build Command ke `npm run build` dan Publish Directory ke `dist`.
