# 📚 Dokumentasi Lengkap — salaskuliah

> Dokumen ini berisi semua informasi teknis, konfigurasi, ID, key, mekanisme, dan fitur dari proyek salaskuliah.
> Dibuat: 11 Desember 2026. Gunakan dokumen ini untuk onboarding AI baru jika history chat hilang.

---

## 🗂️ Daftar Isi

1. [Gambaran Umum](#gambaran-umum)
2. [Infrastruktur & Deployment](#infrastruktur--deployment)
3. [Kredensial & ID Penting](#kredensial--id-penting)
4. [Arsitektur Sistem](#arsitektur-sistem)
5. [Frontend — salaskuliah (Vercel)](#frontend--salaskuliah-vercel)
6. [Backend API — Vercel Serverless](#backend-api--vercel-serverless)
7. [Backend AI — Railway](#backend-ai--railway)
8. [Database — Google Sheets](#database--google-sheets)
9. [Google Drive](#google-drive)
10. [Fitur-Fitur Aplikasi](#fitur-fitur-aplikasi)
11. [AI Agent (CRAG + RAG)](#ai-agent-crag--rag)
12. [Admin Panel](#admin-panel)
13. [Cara Setting & Konfigurasi](#cara-setting--konfigurasi)
14. [Checkpoint Git](#checkpoint-git)

---

## Gambaran Umum

**salaskuliah** adalah web app akademik pribadi untuk mahasiswa (Irbababul Salas / iirsalas9@gmail.com) dengan tema GitHub dark. Dibangun dengan:

- **Frontend**: React + Vite, deploy di Vercel
- **Backend API**: Vercel Serverless Functions (Node.js)
- **AI Backend**: Python FastAPI, deploy di Railway
- **Database**: Google Sheets (sebagai pseudo-database)
- **Storage**: Google Drive (untuk file PDF, gambar, dll)
- **AI LLM**: 9router (OpenAI-compatible proxy) → model `oc/deepseek-v4.1-flash-free`
- **Vector DB**: ChromaDB (lokal di Railway filesystem)
- **Embedding**: sentence-transformers `all-MiniLM-L6-v2`

---

## Infrastruktur & Deployment

### Vercel (Frontend + API)
- **URL Produksi**: `https://salaskuliah.vercel.app`
- **Repo GitHub**: `https://github.com/irbababul/salaskuliah`
- **Branch**: `main` → auto-deploy ke production
- **Framework**: Vite (React)
- **Vercel project**: `salaskuliah-fdj3` (dari URL `salaskuliah-fdj3.vercel.app`)

### Railway (AI Backend)
- **URL**: `https://telegrammediabot-production.up.railway.app`
- **Repo GitHub**: `https://github.com/irbababul/telegram_media_bot`
- **Branch**: `main` → auto-deploy
- **Service**: `telegram_media_bot`
- **Project ID**: `1497077a-0f3a-4fc2-9e03-71cf45d8f322`
- **Service ID**: `c450d1f1-122c-447f-8bf8-f9eb5a30f6ac`
- **Environment ID**: `8f6560cc-4a9e-461c-97b1-2c1711a15d17`
- **Region**: US East (iad)
- **Runtime**: Python 3.11.18
- **Entry point**: `api_server:app` (uvicorn)

---

## Kredensial & ID Penting

> ⚠️ Simpan dokumen ini dengan aman. Jangan share ke publik.

### Google Cloud
- **Project ID**: `salaskuliah2`
- **Service Account Email**: `salaskuliah-backend@salaskuliah2.iam.gserviceaccount.com`
- **Private Key ID**: `key1`
- **Google Client ID (OAuth Drive)**: `55856679506-u1606nt9se2pv3itspj6o6uhr6ghcsrn.apps.googleusercontent.com`
- **Admin Email**: `iirsalas9@gmail.com`

### Google Sheets
- **Spreadsheet ID**: `1vlcOQ-dEU33knQHaWEtUTLF8w3fI7z7Oytq8r0YyBdA`
- **URL**: `https://docs.google.com/spreadsheets/d/1vlcOQ-dEU33knQHaWEtUTLF8w3fI7z7Oytq8r0YyBdA`

### 9router (LLM Proxy)
- **API Key**: `sk-8d18d94b547ce0c8-px5gdd-a39d27c2`
- **Base URL**: `https://9router-production-a2f04f50.up.railway.app/v1`
- **Model aktif**: `oc/deepseek-v4.1-flash-free`
- **Model backup**: `agnes/agnes-2.5-flash`, `salas`

### Tavily (Web Search)
- **API Key**: `tvly-3PZmzz-PKkz5QofaF3hh5BSTpklGc5XwsyjgmDRWsswWqyfn7`
- **Limit**: 1000 request/bulan (free tier)

### Vercel Environment Variables (set di Vercel dashboard)
```
GOOGLE_SPREADSHEET_ID=1vlcOQ-dEU33knQHaWEtUTLF8w3fI7z7Oytq8r0YyBdA
GOOGLE_SERVICE_ACCOUNT_EMAIL=salaskuliah-backend@salaskuliah2.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----
GOOGLE_PROJECT_ID=salaskuliah2
ADMIN_EMAILS=iirsalas9@gmail.com
SESSION_SECRET=[random secret string]
NODE_ENV=production
```

### Railway Environment Variables
```
OPENROUTER_API_KEY=sk-8d18d94b547ce0c8-px5gdd-a39d27c2
OPENROUTER_BASE_URL=https://9router-production-a2f04f50.up.railway.app/v1
OPENROUTER_MODEL=oc/deepseek-v4.1-flash-free
TAVILY_API_KEY=tvly-3PZmzz-PKkz5QofaF3hh5BSTpklGc5XwsyjgmDRWsswWqyfn7
GOOGLE_SPREADSHEET_ID=1vlcOQ-dEU33knQHaWEtUTLF8w3fI7z7Oytq8r0YyBdA
GOOGLE_SERVICE_ACCOUNT_KEY_B64=[base64 encoded service account JSON]
GOOGLE_SERVICE_ACCOUNT_KEY=[raw JSON service account]
CHROMA_PATH=./chroma_db
VISION_MODEL=gg
IMAGE_MODEL=ag/gemini-4-neon
```

---

## Arsitektur Sistem

```
User Browser
    │
    ├─── salaskuliah.vercel.app (React Frontend)
    │        │
    │        ├─── /api/* → Vercel Serverless Functions (Node.js)
    │        │               └── Google Sheets API (database)
    │        │               └── Google Drive API (file storage)
    │        │
    │        └─── AI Agent Requests → Railway Python Backend
    │                                   └── ChromaDB (vector store)
    │                                   └── 9router → LLM
    │                                   └── Tavily → Web Search
    │
    └─── Google Drive (file storage untuk materi PDF)
```

---

## Frontend — salaskuliah (Vercel)

### Tech Stack
- React 18 + Vite 8
- React Router v6
- Lucide React + React Icons (FI)
- ReactMarkdown + remark-gfm + remark-math + rehype-katex (render markdown & LaTeX)
- KaTeX (math rendering)
- recharts (charts)

### Halaman & Routes

| Route | Komponen | Deskripsi |
|-------|----------|-----------|
| `/` | `Dashboard.jsx` | Dashboard utama: stats, heatmap aktivitas, pinned modules, AI widget |
| `/materi` | `Materi.jsx` | Daftar materi kuliah per semester/matkul |
| `/tugas` | `Tugas.jsx` | Manajemen tugas: list + dashboard KPI + Eisenhower matrix |
| `/catatan` | `Catatan.jsx` | Catatan akademik |
| `/literasi` | `Literasi.jsx` | Koleksi buku & jurnal ilmiah |
| `/jadwal` | `Schedule.jsx` | Jadwal harian & kuliah |
| `/search` | `Search.jsx` | Pencarian global |
| `/tools` | `Tools.jsx` | Media Downloader (YouTube/TikTok/IG) |
| `/ai` | `AiAgent.jsx` | Pilih mode AI (Akademik/Literasi) |
| `/ai/materi` | `AiChat.jsx` | Chat AI mode materi kuliah |
| `/ai/literasi` | `AiChat.jsx` | Chat AI mode literasi/buku |
| `/admin` | `Admin.jsx` | Halaman login admin |
| `/admin/ai-settings` | `AdminAiSettings.jsx` | Setting AI Agent (admin only) |
| `/reading/books` | `MyBooks.jsx` | Reading tracker — daftar buku |
| `/reading/activity` | `ReadingActivity.jsx` | Aktivitas membaca |
| `/reading/goals` | `ReadingGoals.jsx` | Target membaca |
| `/reading/calendar` | `ReadingCalendar.jsx` | Kalender membaca |
| `/reading/journal` | `ReadingJournal.jsx` | Jurnal membaca |
| `/reading/categories` | `ReadingCategories.jsx` | Kategori buku |
| `/reading/achievements` | `ReadingAchievements.jsx` | Pencapaian membaca |
| `/reading/reports` | `ReadingReports.jsx` | Laporan membaca |

### Komponen Penting

| Komponen | Lokasi | Fungsi |
|----------|--------|--------|
| `Layout.jsx` | `src/components/` | Sidebar, topbar, navigasi utama |
| `DevHubPage.jsx` | `src/components/` | Template halaman bergaya GitHub |
| `AdminToolbar.jsx` | `src/components/` | Tombol CRUD admin (edit/delete/publish) |
| `AiFloatingButton.jsx` | `src/components/` | Floating robot button saat sesi AI di-minimize |
| `ApiStatusBar` | dalam `AiChat.jsx` | Status bar LLM + Tavily di chat |

### Context & State Global

| Context | File | Fungsi |
|---------|------|--------|
| `AuthContext` | `src/contexts/AuthContext.jsx` | State login admin, `isAdmin`, `login()`, `logout()` |
| `ReadingContext` | `src/reading/ReadingContext.jsx` | State buku, sesi baca, jurnal — sync ke Sheets |
| `ThemeContext` | `src/contexts/ThemeContext.jsx` | Dark/light theme |

### Environment Variables Frontend (Vercel)
```
VITE_DOWNLOADER_API=https://telegrammediabot-production.up.railway.app
```

---

## Backend API — Vercel Serverless

### File Struktur
```
api/
├── admin.js          # Semua endpoint /api/admin/*
├── auth.js           # Login/logout/me
├── public.js         # Semua endpoint /api/public/*
├── server.js         # Express-like handler
└── lib/
    ├── auth.js       # Session management (cookie-based)
    ├── sheets.js     # Google Sheets CRUD
    ├── drive.js      # Google Drive operations
    ├── google-auth.js # Service account auth
    └── utils.js      # Helpers
```

### Autentikasi Admin
- **Mekanisme**: Email-based session (cookie `sk_admin`)
- **Login**: POST `/api/auth/login` dengan password → server verifikasi email di `ADMIN_EMAILS`
- **Session**: Cookie `sk_admin` = base64(JSON payload) + simple HMAC signature
- **Durasi**: 7 hari
- **Admin email**: `iirsalas9@gmail.com`
- **Password**: disimpan di env `ADMIN_PASSWORD` (atau mekanisme Google OAuth)

### API Endpoints

#### Public (tidak butuh login)
```
GET  /api/public/dashboard          → stats + announcements + upcoming deadlines
GET  /api/public/semesters          → daftar semester
GET  /api/public/courses            → daftar mata kuliah
GET  /api/public/materials          → daftar materi
GET  /api/public/assignments        → daftar tugas
GET  /api/public/notes              → catatan (published only)
GET  /api/public/literature         → literatur/jurnal
GET  /api/public/announcements      → pengumuman aktif
GET  /api/public/search?q=...       → pencarian global
GET  /api/public/reading-books      → daftar buku
GET  /api/public/reading-sessions   → sesi membaca
GET  /api/public/reading-journals   → jurnal membaca
GET  /api/public/reading-goals      → target membaca
GET  /api/public/schedule-slots     → jadwal harian
GET  /api/public/schedule-kuliah    → jadwal kuliah
GET  /api/public/file-proxy?id=...  → proxy file dari Google Drive
```

#### Admin (butuh login)
```
# Semesters
GET/POST/PUT/DELETE  /api/admin/semesters

# Courses
GET/POST/PUT/DELETE  /api/admin/courses

# Materials
GET/POST/PUT/DELETE  /api/admin/materials

# Assignments
GET/POST/PUT/DELETE  /api/admin/assignments

# Notes
GET/POST/PUT/DELETE  /api/admin/notes

# Literature
GET/POST/PUT/DELETE  /api/admin/literature

# Announcements
GET/POST/PUT/DELETE  /api/admin/announcements

# Reading Tracker
GET/POST/PUT/DELETE  /api/admin/reading-books
GET/POST/DELETE      /api/admin/reading-sessions
GET/POST/PUT/DELETE  /api/admin/reading-journals
GET/POST             /api/admin/reading-goals

# Schedule
GET/POST/PUT/DELETE  /api/admin/schedule-slots
GET/POST/PUT/DELETE  /api/admin/schedule-kuliah

# Drive
GET/DELETE           /api/admin/drive-files
POST                 /api/admin/upload

# Auth
POST  /api/auth/login
POST  /api/auth/logout
GET   /api/auth/me
```

---

## Backend AI — Railway

### File Struktur
```
telegram_media_bot/
├── api_server.py           # FastAPI server utama
├── ai_agent/
│   ├── __init__.py
│   ├── config.py           # Baca env vars, decode SA key dari B64
│   ├── crag_pipeline.py    # LangGraph CRAG pipeline + ask() + ask_stream()
│   ├── vectorstore.py      # ChromaDB operations
│   └── indexer.py          # Baca Sheets+Drive, embed ke ChromaDB
└── requirements.txt
```

### AI Endpoints

```
GET   /ai/status              → status AI: ready, llm, tavily, collection counts
POST  /ai/chat                → chat non-streaming {question, mode, history, attachment?} (attachment: {mime, data(base64), name})
POST  /ai/image               → generate gambar {prompt, size?} via image_model (default ag/gemini-4-neon)
POST  /ai/chat/stream         → chat SSE streaming (REVERTED, tidak aktif)
POST  /ai/summarize           → ringkasan sesi {history, mode}
POST  /ai/index               → trigger indexing {mode: "materi"|"literasi"|"both", force: bool}
POST  /ai/embed               → embed satu item {item_id, item_type, title, content, ...}
GET   /ai/settings            → ambil konfigurasi AI saat ini
POST  /ai/settings            → simpan konfigurasi AI
```

### CRAG Pipeline Flow

```
User Question
    │
    ├── [1] Retrieve → ChromaDB similarity search (sentence-transformers)
    │
    ├── [2] Grade → apakah dokumen relevan? (score >= 0.5)
    │       ├── YES → Generate (pakai dokumen lokal)
    │       └── NO  → Rewrite query → Web Search (Tavily) → Generate
    │
    ├── [3] Generate → 9router LLM (model: oc/deepseek-v4.1-flash-free)
    │
    └── [4] Hallucination Check → flag jika tidak ada sumber
```

### AI Settings (bisa diubah dari Admin UI)

| Setting | Default | Keterangan |
|---------|---------|------------|
| `model` | `oc/deepseek-v4.1-flash-free` | Nama model 9router |
| `base_url` | `https://9router-production-a2f04f50.up.railway.app/v1` | URL endpoint LLM |
| `api_key` | `sk-8d18d94b547ce0c8-px5gdd-a39d27c2` | API key 9router |
| `system_materi` | Prompt Salas akademik | System message mode materi |
| `system_literasi` | Prompt Salas literasi | System message mode literasi |
| `relevance_threshold` | `0.5` | Threshold relevansi dokumen (0.0-1.0) |
| `max_history` | `5` | Jumlah pesan history dikirim ke LLM |
| `top_k` | `5` | Jumlah dokumen diambil dari ChromaDB |
| `max_tokens` | `4096` | Panjang maksimal jawaban AI |
| `vision_model` | `gg` | Model untuk lampiran gambar/PDF/audio (default alias 9router `gg` → gemini-4-hydrogen) |
| `image_model` | `ag/gemini-4-neon` | Model khusus generate gambar (`/ai/image`, via tombol 🎨 atau `/gambar`) |

Settings disimpan di `/tmp/ai_settings.json` di Railway (reset saat restart). Perubahan melalui Admin UI berlaku langsung tanpa redeploy.

### ChromaDB Collections

| Collection | Isi | Jumlah (saat ini) |
|------------|-----|-------------------|
| `materi_kuliah` | Chunks PDF materi kuliah dari Google Drive | ~178 chunks |
| `literasi_books` | Buku + jurnal dari reading tracker | ~8 dokumen |

**Penting**: ChromaDB disimpan di filesystem Railway (`./chroma_db`). **Data hilang setiap Railway restart/redeploy**. Auto-index dijalankan saat startup jika koleksi kosong (~3-5 menit).

### Auto-Index on Startup
Saat Railway container start, `api_server.py` otomatis cek apakah ChromaDB kosong. Jika kosong, langsung trigger indexing dari Google Sheets + Drive.

### Model 9router yang Tersedia
```
salas              → combo Round Robin (kadang lambat/down)
agnes/agnes-2.5-flash    → backup, cepat
oc/deepseek-v4.1-flash-free → AKTIF, bagus untuk math/markdown
kr/deepseek-3.2    → premium
kr/claude-sonnet-4.5 → premium, vision support
ag/gemini-3.8-flash → butuh Google OAuth di 9router
ag/gemini-4-neon   → butuh Google OAuth di 9router
```

---

## Database — Google Sheets

### Spreadsheet
- **ID**: `1vlcOQ-dEU33knQHaWEtUTLF8w3fI7z7Oytq8r0YyBdA`

### Sheet Tabs & Kolom

#### `semesters`
`id, name, academic_year, drive_folder_id, is_active, order_index, created_at, updated_at`

#### `courses`
`id, semester_id, name, code, credits, lecturer, description, drive_folder_id, is_active, created_at, updated_at, deleted_at`

#### `materials`
`id, course_id, title, description, order_index, is_published, tags, drive_view_url, mime_type, created_at, updated_at, deleted_at`

#### `material_attachments`
`id, material_id, drive_file_id, drive_file_name, drive_view_url, mime_type, size_bytes, created_at`

#### `assignments`
`id, course_id, title, description, due_date, assignment_type, is_published, tags, drive_view_url, mime_type, drive_folder_id, created_at, updated_at, deleted_at, status`

#### `assignment_attachments`
`id, assignment_id, drive_file_id, drive_file_name, drive_view_url, mime_type, size_bytes, file_type, created_at`

#### `notes`
`id, course_id, semester_id, title, content, tags, is_published, created_at, updated_at, deleted_at`

#### `literature`
`id, title, author, year, type, topic, summary, source_url, drive_file_id, drive_view_url, tags, is_published, created_at, updated_at, deleted_at`

#### `announcements`
`id, title, content, priority, is_published, published_at, expires_at, created_at, updated_at, deleted_at`

#### `drive_folders`
`id, drive_folder_id, folder_name, parent_folder_id, semester_id, course_id, folder_type, created_at`

#### `reading_books`
`id, title, author, category, status, totalPages, currentPage, startDate, targetDate, finishedDate, cover, rating, notes, publisher, year, createdAt, updatedAt`

#### `reading_sessions`
`id, bookId, date, startPage, endPage, pagesRead, duration, notes, createdAt`

#### `reading_journals`
`id, bookId, date, title, content, mood, tags, createdAt`

#### `reading_goals`
`id, yearlyTarget, dailyPages, startDate, endDate, updatedAt`

#### `schedule_slots`
`id, hari, type, mulai, selesai, catatan`

#### `schedule_kuliah`
`id, hari, nama, kode, mulai, selesai, ruang`

---

## Google Drive

### Service Account Access
Service account `salaskuliah-backend@salaskuliah2.iam.gserviceaccount.com` punya akses ke:
- Google Sheets API (read/write)
- Google Drive API (read file, download PDF)

### Upload Mekanisme
Upload file ke Drive menggunakan **Google Identity Services (GIS)** OAuth dari browser:
- Client ID: `55856679506-u1606nt9se2pv3itspj6o6uhr6ghcsrn.apps.googleusercontent.com`
- Scope: `drive.file`
- Hint email: `iirsalas9@gmail.com`
- Token di-cache di `window._cachedDriveToken`

---

## Fitur-Fitur Aplikasi

### 1. Dashboard (`/`)
- Stats: jumlah semester, matkul, materi, tugas, catatan
- Heatmap aktivitas 6 bulan (reading sessions + jadwal)
- Pinned modules (card navigasi ke fitur utama)
- AI Widget (shortcut ke AI Agent)
- Upcoming deadlines
- Announcements

### 2. Materi Kuliah (`/materi`)
- Hierarki: Semester → Mata Kuliah → Materi
- Filter per semester dan mata kuliah
- Upload file ke Google Drive (admin)
- Tombol ⚡ Embed per materi ke AI vector store (admin)
- Tombol ⚡ Embed Semua di header (admin)
- Status hijau/ungu tersimpan di `localStorage` key `ai_embedded_ids_v1`
- Status otomatis reset ke ungu jika ChromaDB kosong (Railway restart)

### 3. Tugas (`/tugas`)
- Dua tampilan: **Daftar** (list) dan **Dashboard** (KPI + charts)
- Dashboard: KPI cards, pie chart status, Eisenhower matrix
- Filter: semua/pending/done/urgent
- Status: `pending` / `done`

### 4. Catatan (`/catatan`)
- CRUD catatan akademik
- Tags sistem
- Filter published/all (admin)

### 5. Literasi (`/literasi`)
- Koleksi jurnal ilmiah dan buku akademik
- Filter per tipe (jurnal, buku, artikel)
- Link ke file Drive

### 6. Jadwal (`/jadwal`)
- Jadwal harian (slot per hari: belajar, tugas, organisasi, dll)
- Jadwal kuliah mingguan
- Data tersimpan di Google Sheets

### 7. Reading Tracker (`/reading/*`)
- **My Books**: daftar buku dengan status (reading, done, wishlist)
- **Activity**: log sesi membaca harian
- **Goals**: target tahunan dan harian
- **Calendar**: visualisasi kalender
- **Journal**: jurnal per buku (catatan, mood)
- **Categories**: kategori buku
- **Achievements**: pencapaian membaca
- **Reports**: laporan & statistik

### 8. Media Downloader (`/tools`)
- Download YouTube, TikTok, Instagram sebagai MP4/MP3
- Powered by yt-dlp di Railway

### 9. AI Agent (`/ai`)
Dua mode chat:
- **🎓 Asisten Akademik** (`/ai/materi`) — tanya tentang materi kuliah
- **📚 Asisten Literasi** (`/ai/literasi`) — tanya tentang buku/jurnal

#### Fitur AI Chat:
- **CRAG Pipeline**: retrieve → grade → (web search jika tidak relevan) → generate
- **Markdown rendering**: bold, italic, heading, tabel, code block
- **LaTeX math**: render `$$...$$` dan `$...$` via KaTeX
- **Multi-turn history**: 5 pesan terakhir dikirim ke LLM
- **Session minimize**: klik Minimize → sesi tersimpan di `localStorage` key `ai_minimized_session` → floating robot button 🤖 muncul di semua halaman
- **Session restore**: klik robot button → kembali ke sesi dengan history lengkap
- **Session end**: klik "Akhiri Sesi" → modal ringkasan (AI generated) → opsi simpan ke Catatan
- **Session clear**: saat "Akhiri Sesi" dikonfirmasi → `localStorage` di-clear → robot hilang
- **Sesi expire**: 24 jam otomatis expire
- **Sources**: badge sumber ditampilkan di bawah setiap jawaban
- **Lampiran multimodal** (gambar/PDF/audio, maks 10MB): tombol 📎 di input chat → file dikirim sebagai base64 ke `/ai/chat` (`attachment: {mime, data, name}`) → backend memakai `vision_model` (default `gg`) dengan content parts OpenAI (`image_url` untuk gambar/PDF, `input_audio` untuk WAV/MP3). Bisa kirim lampiran tanpa teks (default pertanyaan "Jelaskan isi lampiran ini"). Lampiran di-strip dari localStorage agar tidak memenuhi quota.

### 10. Admin Panel

#### Login (`/admin`)
- Input password → POST `/api/auth/login` → session cookie `sk_admin` (7 hari)
- Setelah login, sidebar tampil "Admin Mode" + link "🤖 AI"

#### AI Settings (`/admin/ai-settings`)
Konfigurasi AI Agent tanpa perlu ke Railway:

**Section LLM & API:**
- Model name (contoh: `salas`, `oc/deepseek-v4.1-flash-free`)
- Base URL endpoint
- API Key (dengan show/hide)
- Relevance Threshold (0.0-1.0)
- Max History (1-20)
- Top-K Docs (1-20)
- **Max Tokens** (512-8192, default 4096)

**Section System Messages:**
- System prompt mode Materi
- System prompt mode Literasi

**Section Vector Store:**
- Tombol Index (upsert): 📚 Materi / 📖 Literasi / ⚡ Semua
- Tombol Reset (hapus + reindex): 🗑️ Materi / 🗑️ Literasi / 🗑️ Semua
- Status bar auto-refresh setiap 10 detik
- Tombol Refresh manual

---

## Cara Setting & Konfigurasi

### ⚠️ Tambah Semester Manual (Folder Drive tidak otomatis terbuat)

Fitur auto-create folder Drive saat tambah semester via web **belum reliable** karena keterbatasan Vercel serverless. Ikuti langkah manual berikut:

**Langkah 1 — Tambah semester di web**
1. Login admin → halaman Materi → klik "+ Tambah Semester"
2. Isi nama semester → Simpan
3. Semester tersimpan ke Sheets tapi `drive_folder_id` kosong

**Langkah 2 — Buat folder Drive manual**
1. Buka Google Drive → folder **SALASKULIAH**: `https://drive.google.com/drive/folders/10KoyioBCPNelyv9KKT0gEKkHk0ue45wC`
2. Buat folder baru dengan nama semester (contoh: `SEMESTER 6`)
3. Copy **folder ID** dari URL: `https://drive.google.com/drive/folders/**INI_FOLDER_ID**`

**Langkah 3 — Update Sheets dengan folder ID**
1. Buka Google Sheets: `https://docs.google.com/spreadsheets/d/1vlcOQ-dEU33knQHaWEtUTLF8w3fI7z7Oytq8r0YyBdA`
2. Sheet tab **semesters** → cari baris semester yang baru ditambahkan
3. Kolom **D** (`drive_folder_id`) → isi dengan folder ID dari langkah 2
4. Sheet tab **drive_folders** → tambah baris baru:
   ```
   id: df_sem[nomor]
   drive_folder_id: [folder ID]
   folder_name: SEMESTER [nomor]
   parent_folder_id: 10KoyioBCPNelyv9KKT0gEKkHk0ue45wC
   semester_id: (kosong)
   course_id: (kosong)
   folder_type: semester
   created_at: [tanggal sekarang]
   ```

**Alternatif — Jalankan script Python**
Kalau banyak semester yang perlu difix sekaligus, gunakan script yang ada di:
`C:\Users\LEGION\AppData\Local\Temp\setup_all_semesters.py`

Script ini otomatis:
- Membuat folder Drive untuk semua semester yang belum punya folder
- Update kolom `drive_folder_id` di Sheets
- Tambah baris ke sheet `drive_folders`

**Root folder Drive:** `https://drive.google.com/drive/folders/10KoyioBCPNelyv9KKT0gEKkHk0ue45wC`
**Root folder ID:** `10KoyioBCPNelyv9KKT0gEKkHk0ue45wC`

---

### Daftar Folder Drive Semester (terkini)

| Semester | Drive Folder ID |
|----------|----------------|
| Semester 1 | `16k43uZYf_Os5RTbk0r69uLzaodG8CcvE` |
| Semester 2 | `17Da1LEOyL8hHLeduSiKH36AmWFwWBLgA` |
| Semester 3 | `1g1Dzg3HzrxDrKb6KcAIYT8of6nVdNvCb` |
| Semester 4 | `1Lz4fV60gFurEc46rban-HTmmOoYVzqbo` |
| Semester 5 | `1UEQCkpPbZB12a__KRcbG4v7sMMVO74ev` |
| Semester 6 | `1KjPIT5aKtG75Wx1Pr4wkTNL30X8YupEu` |
| Semester 7 | `1tR4wS-86rCYyHmdfyWDzLBTuLMsUefMw` |
| Semester 8 | `1XWOnqpi50V8Bp9jI2eNlDA1fR5-aWqww` |
| Bootcamp AI Agent, RAG, GEN AI | `18rnodAAWARaLBCMGKrbl23qyK79HHm4W` |

---

### Ganti Model AI
**Cara 1 (via Admin UI)** — Rekomendasi:
1. Buka `salaskuliah.vercel.app/admin/ai-settings`
2. Login admin
3. Ubah field "Model" → contoh: `oc/deepseek-v4.1-flash-free`
4. Klik "Simpan Semua"
5. Berlaku langsung (sampai Railway restart)

**Cara 2 (permanent via Railway CLI)**:
```bash
railway variables --set "OPENROUTER_MODEL=nama-model"
```

### Trigger Re-index AI
**Setelah Railway restart** (data ChromaDB hilang) → auto-index otomatis berjalan ~3-5 menit saat startup.

**Manual via Admin UI**:
1. Buka `/admin/ai-settings`
2. Klik "⚡ Index Semua"
3. Tunggu status berubah (refresh otomatis tiap 10 detik)

**Via API langsung**:
```bash
curl -X POST https://telegrammediabot-production.up.railway.app/ai/index \
  -H "Content-Type: application/json" \
  -d '{"mode":"both","force":false}'
```

### Embed Materi ke AI
**Per item**:
1. Buka `/materi`
2. Login admin
3. Klik tombol ⚡ ungu di sebelah materi
4. Tombol berubah hijau → berhasil

**Semua sekaligus**:
1. Buka `/materi` → klik "⚡ Embed Semua" di header

### Rollback ke Checkpoint
Jika ada yang rusak, rollback ke checkpoint stabil:
```bash
# Railway (bot)
cd ~/Downloads/telegram_media_bot
git revert HEAD  # atau
git checkout checkpoint-dec11-1527 -- ai_agent/crag_pipeline.py

# Vercel (frontend)
cd ~/Downloads/salaskuliah
git checkout checkpoint-dec11-1527-frontend -- src/pages/AiChat.jsx
```

---

## Checkpoint Git

### Railway (telegram_media_bot)
| Tag | Commit | Tanggal | Deskripsi |
|-----|--------|---------|-----------|
| `checkpoint-dec11-1527` | `70b67e6` | 11 Des 2026 15:27 | State stabil setelah revert semua eksperimen streaming |

### Vercel (salaskuliah)
| Tag | Commit | Tanggal | Deskripsi |
|-----|--------|---------|-----------|
| `checkpoint-dec11-1527-frontend` | `7e50875` | 11 Des 2026 15:10 | State stabil setelah revert session persist |

### Commit Penting Terbaru
**Railway**:
```
aac02fa  feat: max_tokens bisa diatur dari Admin AI Settings
fb45f67  fix: naikkan max_tokens 2048->4096
8dc66e0  fix: system prompt instruksikan LaTeX ($$...$$)
70b67e6  fix: timeout _llm 60s->90s
```

**Vercel**:
```
5a5fa97  feat: tambah field Max Tokens di Admin AI Settings
22559c5  feat: minimize chat AI — floating robot button
7e50875  revert ke kondisi stabil
```

---

## Notes Tambahan

### Kenapa 9router bukan OpenRouter biasa?
9router adalah instance proxy OpenRouter **milik sendiri** yang di-deploy di Railway. Lebih hemat dan tidak ada rate limit eksternal. Base URL: `https://9router-production-a2f04f50.up.railway.app/v1`

### Model Combo di 9router
9router mendukung "combo" = kumpulan beberapa model dengan routing strategy:
- **Fallback**: coba model pertama, kalau gagal ke berikutnya
- **Round Robin**: gilir semua model
- **Smart Router (System One)**: otomatis pilih model terbaik berdasarkan latency
- **Fusion**: kirim ke semua, judge pilih terbaik

Model `salas` di 9router adalah combo Round Robin. Disarankan ganti ke **Smart Router** untuk performa optimal.

### Kenapa jawaban AI terpotong?
Karena `max_tokens` tercapai. Default sekarang 4096. Naikkan via Admin AI Settings jika masih terpotong.

### Kenapa embedding button balik ungu setelah Railway restart?
Saat Railway restart, ChromaDB kosong. Frontend cek `/ai/status` → kalau `materi count = 0` → `localStorage` di-clear → semua tombol balik ungu. Ini by design agar user tahu perlu embed ulang.

### localStorage Keys yang Dipakai Frontend
```
ai_embedded_ids_v1    → Set of material IDs yang sudah di-embed
ai_embed_reset_at     → Timestamp saat cache di-reset (Railway restart)
ai_minimized_session  → Data sesi AI yang di-minimize {mode, messages, sessionTime, sessionCount, savedAt}
sk_schedule_v2        → Data jadwal harian (dari Schedule page)
```

---

*Dokumentasi dibuat otomatis dari codebase dan history chat. Last updated: 11 Desember 2026.*
