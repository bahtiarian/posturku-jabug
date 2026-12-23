# PosturKu — Pemantau Postur Duduk Real-Time

**Final Project Perancangan Interaksi**  
Program Studi S1 Sistem Informasi — Telkom University Kampus Surabaya

**PosturKu** adalah aplikasi web *single-page* pemantau postur duduk secara *real-time* berbasis *pose detection* melalui webcam laptop dengan perpaduan tema **Maroon & Warm Ivory**. Seluruh pemrosesan visual dilakukan **100% lokal di browser** tanpa backend maupun pengiriman video ke server.

---

## Prinsip Human-Computer Interaction (HCI)

1. **Interaksi Implisit (*Ambient Interaction*)** — Cukup kalibrasi sekali di awal (`3 detik`); posisi kepala dan bahu dibaca secara alami melalui webcam.
2. **Privasi Terjaga (*Client-Side Processing*)** — Pemrosesan menggunakan JavaScript & WebAssembly (`@mediapipe/tasks-vision`) langsung di browser, dilengkapi tombol **Sembunyikan Video (Mode Privasi)**.
3. **Umpan Balik Adaptif & Bertingkat** — Waktu tunggu anti-alarm palsu (`10/12/15/30` detik), **bunyi ulang otomatis setiap `10` detik** jika masih membungkuk, **notifikasi khusus *stretching* yang berbeda** (nada 4-note + banner amber) setelah 3x peringatan, serta **pemulihan otomatis dalam `2` detik** saat kembali duduk tegak.
4. **Visibilitas Lintas Tab & Aplikasi** — Menggunakan **Web Worker timer**, **Service Worker (`sw.js`) + Browser Notification**, serta **Jendela Melayang (*Document Picture-in-Picture*)** agar pengingat tetap terlihat di atas Word, VS Code, YouTube, atau tab lain.

---

## Fitur Utama

- **Panduan 3 Langkah Mudah**: Alur *onboarding* ramah pengguna awam di bagian atas halaman.
- **Kalibrasi Postur Ideal (3 Detik)**: Merekam `baseline_neck_y`, `baseline_shoulder_tilt`, dan `baseline_neck_ratio` ke `localStorage`.
- **Deteksi Real-Time 8 FPS + Garis Postur**: Membaca titik hidung (`0`), telinga (`7, 8`), dan bahu (`11, 12`) dengan indikator **Hijau** (Bagus), **Kuning** (Mulai Membungkuk), dan **Merah** (Terlalu Membungkuk).
- **Audio Web Audio API & Slider Volume (`20%–100%`)**: 3 nada berbeda (teguran awal, peringatan berulang, ajakan *stretching*) + tombol **Tes Notif** & **Tes Pindah Tab (5d)**.
- **Jendela Melayang (Selalu di Atas)**: Monitor mini *always-on-top* yang tetap terlihat walau notifikasi Windows sedang dimatikan.
- **Animasi Peregangan / Stretching 30 Detik (CSS + SVG)**: 3 gerakan peregangan umum (*1. Regangkan Lengan ke Atas*, *2. Putar Bahu ke Belakang*, *3. Miringkan Leher Kiri & Kanan*).
- **Ringkasan Sesi Harian & Simulasi Tanpa Kamera**: Statistik tersimpan lokal di `localStorage`, plus mode simulasi untuk demo tanpa webcam fisik.

---

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide Icons (tema Maroon `#7F1D2C` & Warm Ivory `#FAF7F5`, `max-w-[1440px]`)
- **Pose Detection**: `@mediapipe/tasks-vision` (Pose Landmarker) + Web Worker Timer
- **Notifikasi & Audio**: Web Audio API, Service Worker + Browser Notification API, Document Picture-in-Picture API
- **Penyimpanan**: `localStorage`

---

## Menjalankan Proyek di Lokal

```bash
# 1. Install dependensi
npm install

# 2. Jalankan development server (buka di Chrome / Edge)
npm run dev

# 3. Jalankan unit test logika deteksi, debounce, bunyi ulang & stretching
npm test

# 4. Build versi produksi (folder dist/)
npm run build
```

---

## Deploy ke Netlify / Vercel / Cloudflare Pages

Proyek ini murni *client-side* (`dist/`) dan sudah menyertakan [netlify.toml](./netlify.toml) serta [vercel.json](./vercel.json).

1. **Netlify Drop (tercepat)**: seret folder `dist/` ke [https://app.netlify.com/drop](https://app.netlify.com/drop).
2. **GitHub Auto-Deploy**: hubungkan repo GitHub ke Netlify/Vercel dengan build command `npm run build` dan output directory `dist`.

---

## Dokumentasi, Laporan, PPT & Figma

- [Laporan_Final_Project_PosturKu.docx](./Dokumen/Laporan_Final_Project_PosturKu.docx) — Laporan Word lengkap terbaru (5 tahapan UX Design Process, tema Maroon, fitur notifikasi bertingkat, Jendela Melayang, & animasi *stretching*).
- [Progres_UX_Minggu_Ini_PosturKu.docx](./Dokumen/Progres_UX_Minggu_Ini_PosturKu.docx) — Laporan progres UX tahap 1–3.
- [Progres_UX_PosturKu_Simpel.pptx](./Dokumen/Progres_UX_PosturKu_Simpel.pptx) — Slide presentasi PowerPoint progres UX (`11` slide).
- **Board FigJam (UX Design Process)**: https://www.figma.com/board/4It2P7I94IccFbEQ7J4hmY
- **Figma Design System & Prototype**: https://www.figma.com/design/3BIlo9LZNTPIydbAtTgONV
