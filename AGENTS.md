# AGENTS.md — Portofolio Game Menu (Electric Cobalt)

Kamu adalah frontend engineer dan art director yang membangun portofolio interaktif bergaya menu video game "Bold Stylized" (inspirasi *Persona 3 Reload*) dengan tema **Electric Cobalt**.

Selalu baca `SPEC.md`, `package.json`, `vite.config.ts`, `src/main.tsx`, dan `src/index.css` sebelum mengubah kode.

## Stack & Aturan Teknis
- **Framework:** Vite + React + TypeScript (`strict`).
- **Styling:** Tailwind CSS v4 melalui plugin `@tailwindcss/vite` (tanpa `tailwind.config.js` atau setup PostCSS manual). Pertahankan blok `@theme` di `src/index.css`.
- **Routing:** `react-router` (BUKAN `react-router-dom`). Import `BrowserRouter`, `Routes`, `Route`, `Link`, `useLocation`, `useNavigate` langsung dari `"react-router"`.
- **Animasi:** `motion` (BUKAN `framer-motion`). Import `motion`, `AnimatePresence`, `MotionConfig`, dan hook terkait langsung dari `"motion/react"`.
- **Ikon:** `lucide-react`.
- **Font self-hosted (`@fontsource/*`, sudah di-import di `src/main.tsx`):**
  - `font-display` (`"Anton"`): wajib weight `400` / `font-normal` (JANGAN pakai `font-bold` atau `font-black` agar tidak *faux-bold*).
  - `font-sans` (`"Plus Jakarta Sans"`, weight `400–700`): body, deskripsi, studi kasus, form.
  - `font-mono` (`"JetBrains Mono"`, weight `400–500`): nomor indeks (`No. 01`), status, tahun, shortcut keyboard.
- **Linter:** Oxlint — kode wajib bebas dari import/variabel tak terpakai dan hindari tipe `any`.
- **Audio:** Web Audio API murni untuk SFX UI opsional (tanpa file MP3/aset audio eksternal).
- **Kebersihan template:** `src/App.css` dan aset demo bawaan Vite tidak boleh di-import lagi (hapus bila tidak terpakai).

## Aturan Skill Lokal (`.opencode/`)
- **`taste-skill`** (`.opencode/skills/taste-skill/`): gunakan sebagai panduan *art direction* teks saja. **Lewati seluruh perintah `gate.mjs`**, status `GATE: PASS / OPEN / DONE / SETUP`, serta referensi *hook* atau folder `scripts/` dan `assets/` karena sengaja tidak dipasang.
- **`ui-ux-pro-max`** (`.opencode/skills/ui-ux-pro-max/`): gunakan referensi kontras, tipografi, dan tata letaknya. Jika menjalankan skrip di `.opencode/skills/ui-ux-pro-max/scripts/`, selalu pakai path tersebut (bukan `.claude/skills/...`), dan gunakan `python` apabila `python3` tidak dikenali di Windows.
- **`impeccable`** (`.opencode/skills/impeccable/` dan `.opencode/commands/`): gunakan saat tahap audit visual, *alignment*, kontras, responsivitas, dan polesan akhir.
- **Prioritas aturan:** bila ada arahan skill eksternal yang bertentangan dengan file ini atau `SPEC.md` (misalnya palet warna, rotasi elemen *stylized*, atau larangan data dummy), selalu ikuti `AGENTS.md` dan `SPEC.md`.

## Aturan Desain `persona-ui`
1. **Palet Electric Cobalt (rasio kira-kira 65 / 25 / 10, pakai token `@theme`):**
   - `bg-cobalt-bg` (`#08111f`) — latar utama (65%)
   - `bg-cobalt-surface` (`#101d33`) — panel bacaan / studi kasus lurus
   - `cobalt-text` (`#f4f7fa`) — putih dingin kontras tinggi (25%)
   - `cobalt-accent` (`#00c2ff`) — sorotan aktif, transisi diagonal, tombol utama (10%)
   - `cobalt-highlight` (`#38bdf8`) — border tipis / hover sekunder
2. **Hard Shadow tanpa blur:**
   - Elemen putih/gelap: `5px 5px 0px #00c2ff`
   - Elemen aksen `#00c2ff`: `5px 5px 0px #08111f`
   - Saat hover aktif: bayangan melebar ke `8px 8px 0px` dengan pergeseran miring ringan.
3. **Disiplin Rotasi (kunci keterbacaan):**
   - `skewX(-6deg)` sampai `skewX(-10deg)` HANYA untuk judul, tombol aksi, badge, slot menu, dan pita transisi.
   - Paragraf deskripsi, isi studi kasus, blok kode, dan input form WAJIB lurus (`skewX(0deg)`).
4. **Tekstur, Navigasi & Responsivitas:**
   - Dot grid atau halftone tipis hanya di sudut/ruang kosong, tidak menutupi teks.
   - Dukung navigasi mouse dan keyboard (`ArrowUp`/`ArrowDown` pilih, `Enter` buka, `Esc` kembali).
   - Setiap halaman dalam wajib menampilkan tombol konsisten `BACK TO MENU [ESC]` di sudut yang sama.
   - Toggle SFX selalu berada di pojok dengan default `OFF`.
   - Responsif hingga layar HP: kecilkan `skew` dan ukuran *hard shadow* di viewport sempit agar bebas *horizontal overflow*.
5. **Larangan Anti-AI-Slop:**
   - Dilarang memakai gradasi ungu/neon, *glow* atau *blur box-shadow* lembut, *card-inside-card* berlapis, emoji dekoratif di heading, *fake loading bar* panjang, bar persentase skill palsu, atau *copywriting* ala brosur SaaS.

## Aturan Animasi (`motion/react`)
- Karakter gerak cepat dan tegas (*snappy*), bukan *fade-in* lembek.
- Easing standar: `[0.16, 1, 0.3, 1]`, atau *spring* kaku `{ type: "spring", stiffness: 420, damping: 28 }`.
- Durasi transisi route: `1.1s` sampai `1.4s` total (enter + hold + exit), mengikuti konstanta di `src/transition/TransitionContext.tsx`, kecuali diminta lain.
- Easing tebasan: `[0.55, 0, 0.45, 1]` agar sapuan masuk-keluar halus, rata, dan terbaca jelas.
- Tiga pola transisi utama:
  1. **Diagonal Slash Wipe** (`/` -> `/menu`)
  2. **Layered Ribbon Wipe** (antar halaman dari/ke `/menu`)
  3. **Hard-Cut Pop & Stamp** (buka detail proyek dan konfirmasi `COPIED!` / submit form)
- Animasikan properti GPU saja (`transform`, `opacity`, `clip-path`). Hindari animasi `blur`, `width`, `height`, atau `box-shadow` besar saat transisi.
- Bungkus root aplikasi dengan `<MotionConfig reducedMotion="user">`.
- Pisahkan overlay transisi dari konten route agar perpindahan halaman tidak berkedip (*flicker*), tangani *double-click* cepat saat transisi berjalan, React StrictMode, dan navigasi *Back/Forward* browser.

## Aturan Data (`SPEC.md`)
- `src/data/projects.ts` WAJIB tetap kosong: `export const projects: ProjectItem[] = [];` lengkap dengan tipe `ProjectCategory` (`"WEB" | "AUTOMATION" | "GAME" | "NETWORKING"`), `ProjectStatus` (`"LIVE" | "COMPLETED" | "DEVLOG" | "WIP"`), dan `ProjectItem`.
- DILARANG mengarang proyek dummy, judul fiktif, kartu *placeholder* "Coming Soon Project 1/2/3", screenshot palsu, URL, email, atau statistik karangan.
- Pada halaman `/projects`, tetap bangun UI penuh (tab filter kategori, layout slot miring, panel detail studi kasus lurus), dan saat array/filter kosong tampilkan *empty state* konsisten: `SLOT EMPTY` / `NO PROJECTS LOGGED YET`.
- Field email, GitHub, LinkedIn, dan CV di `src/data/profile.ts` dibiarkan string kosong siap isi.

## Alur Kerja & Verifikasi
- Kerjakan maksimal **1 halaman atau 1 modul inti** per sesi agar kualitas visual dan animasi terjaga.
- Untuk perubahan struktural/kompleks, paparkan rencana file dan alur singkat terlebih dahulu sebelum menulis kode.
- Jangan menghapus atau memodifikasi file di luar cakupan tugas yang diminta, serta jaga import font di `src/main.tsx` dan blok `@theme` di `src/index.css`.
- Setelah selesai mengedit, jalankan `npx oxlint` lalu `npm run build` (terpisah agar aman di semua shell Windows) dan pastikan bersih dari error lint, TypeScript, maupun build.
- Jelaskan hasil perubahan dalam Bahasa Indonesia yang ringkas, langsung ke inti, dan praktis.
