# SPEC — Portofolio Game Menu (Electric Cobalt)

## 1. Identitas Pemilik & Metadata
- **Nama:** Umar Achmad Nahdi
- **Judul Halaman (`<title>`):** `Umar Achmad Nahdi — Portfolio`
- **Peran Singkat:** Web · Automation · Game Systems
- **Pendidikan:** Mahasiswa Teknik Informatika, Institut Widya Pratama (IWIMA), Pekalongan, Indonesia (semester 3 per akhir 2026)
- **Status:** Open for Freelance / Internship
- **Fokus:** Membangun aplikasi web fungsional, skrip otomasi, mekanik sistem game, serta fondasi jaringan komputer.

## 2. Peta Route & Storyboard Transisi

| Route | Label Menu | Fungsi & Isi Utama | Transisi Masuk / Keluar |
|---|---|---|---|
| `/` | Title Screen | Nama, 1 baris peran, latar grafis halftone/geometri tajam, tombol utama `PRESS START` / `[ENTER]` | Pola latar berdetak halus; klik tombol memicu zoom slam + **Diagonal Slash Wipe** ke `/menu` |
| `/menu` | Main Hub | 4 tombol menu miring tertata tegas di tengah layar + petunjuk kontrol bawah (`↑↓` Pilih · `ENTER` Buka · `ESC` Kembali) + toggle `SFX: OFF/ON` | Strip menu masuk dari sisi berlawanan dengan stagger `0.05s`; pindah halaman memakai **Layered Ribbon Wipe** |
| `/projects` | `PROJECTS` | Slot proyek bergaya *Load Screen* miring + tab filter kategori (`ALL`, `WEB`, `AUTOMATION`, `GAME`, `NETWORKING`). Klik slot membuka panel detail studi kasus **lurus**. Saat data masih kosong, tampilkan *empty state* bergaya menu game (bukan data dummy) | Slot berbaris masuk miring; klik membuka panel detail lewat **Hard-Cut Pop & Stamp** |
| `/profile` | `PROFILE` | Profil ringkas latar Informatika, gaya kerja membangun sistem dari nol, minat teknis, dan slot tombol unduh CV | Judul tampil lewat `clip-path` miring + garis pembatas tergambar cepat |
| `/skills` | `SKILLS` | Grid *equipment slot* untuk daily stack + kartu khusus sertifikasi **CCNA** (tanpa bar persentase) | Slot masuk berurutan dengan efek pop cepat |
| `/contact` | `CONTACT` | Tombol `COPY EMAIL` (stempel `COPIED!`), tautan GitHub, LinkedIn, dan form pesan ringkas | Input kotak tegas berbayang solid; submit menampilkan efek *stamp confirmation* |

## 3. Data Proyek (`src/data/projects.ts`) — Kosong Sementara

**Aturan Penting:**
- Bagian proyek sengaja **dikosongkan sementara** sampai daftar proyek pribadi final dimasukkan oleh pemilik.
- **Dilarang** mengisi proyek contoh, judul fiktif, screenshot palsu, atau deskripsi proyek dummy ke dalam `src/data/projects.ts`.
- Tetap inisialisasi dengan array kosong (`export const projects: ProjectItem[] = [];`) lengkap dengan tipe TypeScript `ProjectItem` yang siap pakai.
- Tetap bangun UI penuh halaman `/projects` (tab filter kategori, layout slot miring, serta panel detail studi kasus *Hard-Cut Pop & Stamp*) sehingga langsung berjalan otomatis begitu data ditambahkan.
- Saat `projects.length === 0` (atau hasil filter kosong), tampilkan *empty state* konsisten dengan tema **Bold Stylized — Electric Cobalt**:
  - Label mono/display: `SLOT EMPTY` / `NO PROJECTS LOGGED YET`
  - Keterangan singkat lurus: arsip misi sedang dikurasi dan akan segera ditambahkan.
  - Tidak perlu kartu *placeholder* palsu bertuliskan "Coming Soon Project 1/2/3".

### Struktur Data Siap Pakai (`ProjectItem`)
```ts
export type ProjectCategory = "WEB" | "AUTOMATION" | "GAME" | "NETWORKING";
export type ProjectStatus = "LIVE" | "COMPLETED" | "DEVLOG" | "WIP";

export interface ProjectItem {
  id: string;
  code: string;         // contoh format: "No. 01"
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  year: string;
  stack: string[];
  summary: string;      // ringkasan singkat untuk slot daftar
  highlights: string[]; // poin teknis untuk panel detail lurus
  liveUrl?: string;
  repoUrl?: string;
  image?: string;
}

export const projects: ProjectItem[] = [];
```

### Slot Catatan Proyek (
