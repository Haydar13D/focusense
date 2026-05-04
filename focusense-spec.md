# FocuSense — Project Specification
**"AI Study Guardian — Sees You, Guides You, Keeps You Honest"**

> Version: 1.0 | Author: Solo Developer | Platform: Web App (Browser) | Language: Bahasa Indonesia

---

## 1. Overview

FocuSense adalah web app produktivitas belajar yang menggabungkan dua sistem menjadi satu loop terpadu:

1. **AI Study Companion** — pengguna upload silabus/materi PDF, AI membangun roadmap belajar dan quiz interaktif
2. **Camera Guardian** — kamera laptop mendeteksi postur, jarak layar, dan kehadiran HP secara real-time selama sesi belajar

Kedua sistem ini **tidak berdiri sendiri**. Kamera *memberi data* ke AI companion, dan AI companion *bereaksi* terhadap data kamera. Hasilnya adalah satu sistem yang merasakan kondisi fisik dan mental pengguna secara bersamaan.

---

## 2. Problem Statement

**Target Pengguna:** Siapa saja yang belajar menggunakan laptop — mahasiswa, pelajar SMA, profesional yang self-learning.

**Masalah Nyata:**
- Banyak orang tahu mereka harus belajar tapi tidak tahu *mulai dari mana* — Analysis Paralysis
- Sesi belajar sering terganggu tanpa disadari: buka HP, postur buruk, scroll random
- Tidak ada yang "mengingatkan" secara real-time dan personal
- Setelah belajar, tidak ada cara mengukur seberapa fokus sesi tersebut

**Kenapa Ini Mendesak:**
Masalah ini dialami oleh puluhan juta pelajar dan mahasiswa Indonesia setiap hari. Solusi yang ada (timer Pomodoro, notifikasi HP) bersifat pasif dan mudah diabaikan. FocuSense bersifat *aktif* — ia melihat dan merespons.

---

## 3. Solution

### 3.1 Core Loop

```
[Upload Silabus PDF]
        ↓
[AI Bangun Learning Roadmap]
        ↓
[Pengguna Mulai Sesi Belajar]
        ↓
[Kamera Aktif — YOLO Mendeteksi]
    ├── Postur buruk → AI kirim peringatan
    ├── Terlalu dekat layar → AI ingatkan jarak
    └── HP terdeteksi → AI "nyindir" dengan santai
        ↓
[AI Companion Aktif — Bisa Ditanya Kapan Saja]
        ↓
[Sesi Selesai → Report Card Ditampilkan]
```

### 3.2 Fitur Utama

#### Fitur 1 — Syllabus Uploader & Learning Roadmap
- Pengguna upload file PDF (silabus, slide, modul)
- AI mem-parsing konten dan mengidentifikasi topik-topik utama
- AI menghasilkan **Learning Roadmap**: daftar topik terurut berdasarkan logika belajar (bukan urutan halaman)
- Setiap topik dilengkapi: estimasi waktu belajar, tingkat kesulitan, dan pertanyaan kunci
- Pengguna bisa drag-and-drop reorder topik jika ingin

#### Fitur 2 — Study Session Mode
- Pengguna pilih topik dari roadmap → mulai sesi
- Timer sesi aktif (Pomodoro default: 25 menit fokus, 5 menit istirahat — bisa dikustomisasi)
- Kamera Guardian aktif otomatis saat sesi dimulai
- AI Companion aktif di panel samping — siap menjawab pertanyaan seputar topik yang sedang dipelajari

#### Fitur 3 — Camera Guardian (YOLO-based)
**Deteksi:**
| Kondisi | Trigger | Respons AI |
|---|---|---|
| Postur membungkuk | Shoulder/head angle menyimpang dari baseline | "Eh, punggungnya lurus dong, udah miring nih!" |
| Terlalu dekat layar | Jarak wajah < threshold (estimasi dari ukuran wajah di frame) | "Mundur dikit yuk, mata lo berharga banget bro" |
| HP terdeteksi di frame | Object class 'cell phone' terdeteksi | "Wah ada HP nih... lagi ngapain? Fokus dulu dong 😄" |
| Tidak ada orang di frame > 2 menit | No face detected | Timer di-pause otomatis, notif: "Balik dulu yuk, sesinya lagi nunggu" |

**Privacy:** Semua proses kamera berjalan **100% di browser (client-side)** menggunakan YOLO via ONNX Runtime Web. Tidak ada frame video yang dikirim ke server.

#### Fitur 4 — AI Companion (Kakak Kelas Mode)
- Kepribadian: santai, suportif, pakai Bahasa Indonesia sehari-hari, sesekali bercanda
- Context-aware: AI tahu topik apa yang sedang dipelajari dari roadmap
- Pengguna bisa tanya: "Jelasin ini dong", "Buatin quiz dong", "Aku ga ngerti bagian ini"
- AI menjawab sesuai konteks topik aktif — bukan jawaban generik
- Contoh tone: *"Oke jadi gini, bayangin kayak kamu lagi ngobrol sama kakak tingkat yang udah pernah ngambil mata kuliah ini..."*

#### Fitur 5 — Session Report Card
Setelah setiap sesi, pengguna mendapat kartu laporan visual berisi:
- **Skor Fokus** (0–100) — berdasarkan durasi tanpa gangguan
- **Skor Postur** — berapa kali postur buruk terdeteksi
- **Deteksi HP** — berapa kali HP muncul di frame
- **Topik yang dicakup** hari ini
- **Streak belajar** — berapa hari berturut-turut pengguna belajar
- Kartu ini **bisa di-screenshot/share** (desain menarik, bukan tabel biasa)

---

## 4. Tech Stack

### Frontend
| Layer | Tech | Alasan |
|---|---|---|
| Framework | React + Vite | Cepat, familiar, ekosistem besar |
| Styling | Tailwind CSS | Utility-first, mudah buat UI rapi solo |
| State Management | Zustand | Ringan, cukup untuk skala ini |
| Routing | React Router v6 | Standard |

### Computer Vision (Client-Side)
| Layer | Tech | Alasan |
|---|---|---|
| Model | YOLOv8n / YOLOv11n (custom atau pretrained) | Ringan, bisa jalan di browser |
| Runtime | ONNX Runtime Web | Jalankan model YOLO di browser tanpa server |
| Camera Access | WebRTC `getUserMedia` API | Native browser, tidak perlu library tambahan |
| Detection Loop | `requestAnimationFrame` | Smooth, tidak block UI thread |

**Catatan:** Model YOLO di-export ke format `.onnx` dan di-load langsung di browser. Deteksi berjalan di Web Worker agar tidak freeze UI.

### Backend (Python — FastAPI)
| Layer | Tech | Alasan |
|---|---|---|
| Framework | FastAPI | Async, cepat, auto docs |
| PDF Parsing | PyMuPDF (fitz) | Reliable untuk ekstrak teks dari PDF |
| AI Integration | Anthropic Claude API | Natural language, context-aware |
| Server | Uvicorn | Standard untuk FastAPI |

### Data & Storage
| Kebutuhan | Solusi |
|---|---|
| Session history | Browser LocalStorage (tidak perlu login) |
| User roadmap | LocalStorage + JSON |
| Report cards | LocalStorage |
| PDF upload | In-memory (tidak disimpan permanen) |

**Keputusan desain:** Tidak ada database, tidak ada auth. Pengguna langsung pakai tanpa daftar. Ini mempercepat development dan menurunkan friction.

---

## 5. Arsitektur Sistem

```
Browser (React)
│
├── /upload         → Upload PDF → kirim ke Backend
├── /roadmap        → Tampilkan Learning Roadmap dari AI
├── /session/:topic → Study Session Mode
│   ├── CameraGuardian (YOLO via ONNX — Web Worker)
│   ├── TimerWidget
│   └── AICompanion (chat panel → Backend)
└── /report         → Session Report Card

Backend (FastAPI)
│
├── POST /parse-syllabus    → Terima PDF → ekstrak teks → kirim ke Claude → return roadmap JSON
├── POST /chat              → Terima pesan + konteks topik → Claude API → return respons
└── POST /explain-topic     → Terima nama topik → Claude API → return penjelasan ringkas
```

---

## 6. Data Models

```typescript
// Learning Roadmap
interface Roadmap {
  id: string
  source_filename: string
  created_at: string
  topics: Topic[]
}

interface Topic {
  id: string
  title: string
  description: string
  estimated_minutes: number
  difficulty: "mudah" | "sedang" | "sulit"
  key_questions: string[]
  order: number
  completed: boolean
}

// Study Session
interface StudySession {
  id: string
  topic_id: string
  started_at: string
  ended_at: string
  duration_minutes: number
  focus_score: number        // 0-100
  posture_alerts: number     // jumlah deteksi postur buruk
  phone_detections: number   // jumlah deteksi HP
  distance_alerts: number    // jumlah deteksi terlalu dekat
}

// Camera Detection Event
interface DetectionEvent {
  type: "bad_posture" | "phone_detected" | "too_close" | "user_absent"
  timestamp: number
  confidence: number
}
```

---

## 7. API Endpoints

### POST /parse-syllabus
**Request:** `multipart/form-data` dengan field `file` (PDF)

**Response:**
```json
{
  "roadmap": {
    "topics": [
      {
        "title": "Pengantar Algoritma",
        "description": "Konsep dasar algoritma dan kompleksitas",
        "estimated_minutes": 45,
        "difficulty": "mudah",
        "key_questions": ["Apa itu Big O notation?", "Perbedaan O(n) dan O(n²)?"]
      }
    ]
  }
}
```

### POST /chat
**Request:**
```json
{
  "message": "Jelasin recursion dong dengan contoh sederhana",
  "current_topic": "Rekursi dan Stack",
  "conversation_history": [...]
}
```

**Response:**
```json
{
  "reply": "Oke jadi recursion itu kayak cermin yang ada di depan cermin lain..."
}
```

---

## 8. Claude API Prompt Design

### System Prompt — AI Companion
```
Kamu adalah "FocuSense", teman belajar AI yang kayak kakak tingkat yang asik dan supportif.

Kepribadianmu:
- Bicara Bahasa Indonesia sehari-hari, santai, tidak kaku
- Sesekali pakai humor ringan tapi tetap informatif
- Tidak pernah menghakimi kalau pengguna bingung
- Selalu encourage, bukan buat down

Konteks sesi ini:
- Topik yang sedang dipelajari: {current_topic}
- Deskripsi topik: {topic_description}

Tugasmu:
- Jawab pertanyaan seputar topik ini dengan analogi yang mudah dipahami
- Kalau diminta quiz, buat 3 pertanyaan pilihan ganda dengan nada santai
- Kalau pengguna kelihatan stuck, tawarkan pendekatan berbeda

Jangan pernah jawab di luar konteks topik belajar saat ini.
```

### Prompt — Syllabus Parser
```
Kamu adalah kurikulum designer. Analisa konten PDF berikut dan buat learning roadmap.

Konten PDF:
{pdf_text}

Buat JSON dengan struktur berikut:
- Identifikasi semua topik utama
- Urutkan berdasarkan logika belajar (prerequisite dulu)
- Estimasi waktu per topik
- Buat 2-3 key questions per topik

Return HANYA JSON, tidak ada teks lain.
```

---

## 9. UI/UX Flow

### Screen 1 — Landing / Upload
- Headline: "Belajar Lebih Cerdas, Bukan Lebih Keras"
- Tombol upload PDF (drag and drop support)
- Brief explanation 3 poin: Upload → Roadmap → Belajar + Pantau
- Tone: Bersih, modern, tidak overwhelming

### Screen 2 — Learning Roadmap
- Daftar topik dalam card layout
- Setiap card: judul, estimasi waktu, difficulty badge, progress status
- Tombol "Mulai Belajar" per topik
- Progress bar keseluruhan di atas

### Screen 3 — Study Session (Core Screen)
```
┌─────────────────────────────────────────┐
│  [Topik: Rekursi dan Stack]  ⏱ 24:31   │
├──────────────────────┬──────────────────┤
│                      │  🤖 FocuSense    │
│  [Camera Preview]    │                  │
│  (kecil, pojok)      │  "Hei! Gimana    │
│                      │   progress-nya?" │
│  Status Deteksi:     │                  │
│  ✅ Postur OK        │  [Chat input]    │
│  ✅ Jarak OK         │                  │
│  ✅ Fokus            │  [Kirim]         │
│                      │                  │
├──────────────────────┴──────────────────┤
│         [Akhiri Sesi]                   │
└─────────────────────────────────────────┘
```

### Screen 4 — Report Card
- Visual card dengan skor besar di tengah
- Breakdown: Fokus, Postur, Distraksi HP
- Streak counter
- Tombol: "Lanjut Topik Berikutnya" | "Simpan Report"

---

## 10. Build Phases (Solo Developer — 1+ Minggu)

### Phase 1 — Foundation (Hari 1-2)
- [ ] Setup React + Vite + Tailwind
- [ ] Setup FastAPI backend
- [ ] PDF upload endpoint + PyMuPDF parsing
- [ ] Claude API integration (syllabus parser)
- [ ] Tampilkan roadmap dari hasil parsing

### Phase 2 — Camera Guardian (Hari 3-4)
- [ ] Setup WebRTC camera access di browser
- [ ] Load YOLO model via ONNX Runtime Web
- [ ] Implementasi deteksi: postur, jarak, HP
- [ ] Jalankan di Web Worker (non-blocking)
- [ ] Trigger alert ke UI saat deteksi

### Phase 3 — AI Companion + Session (Hari 5-6)
- [ ] Chat UI di panel samping
- [ ] POST /chat endpoint dengan context injection
- [ ] Timer Pomodoro dengan pause/resume
- [ ] Integrasi alert kamera → trigger pesan AI companion
- [ ] Session tracking (catat semua events)

### Phase 4 — Report Card + Polish (Hari 7+)
- [ ] Kalkulasi skor dari session data
- [ ] UI Report Card (desain menarik, bisa screenshot)
- [ ] LocalStorage persistence
- [ ] Streak system
- [ ] Final UI polish, mobile-friendly minor adjustments
- [ ] Demo flow testing

---

## 11. Out of Scope (Sengaja Tidak Dibangun)

- Login / auth system
- Database server (semua LocalStorage)
- Mobile native app
- Notifikasi push
- Multi-user / collaborative study
- Export PDF report
- Integrasi Google Calendar

---

## 12. Demo Script (Untuk Presentasi Juri)

**Durasi target: 2-3 menit**

1. *"Ini adalah FocuSense — teman belajar yang bisa lihat kamu secara harfiah."*
2. Upload PDF silabus → tunjukkan roadmap yang ter-generate dalam 10 detik
3. Klik "Mulai Belajar" pada satu topik → sesi dimulai, kamera aktif
4. Demonstrasikan: bungkuk → alert muncul → AI companion kirim pesan
5. Angkat HP ke kamera → AI langsung "nyindir"
6. Tanya sesuatu ke AI companion: *"Jelasin ini dong"* → jawaban kontekstual muncul
7. Akhiri sesi → tampilkan Report Card
8. *"Semua proses kamera berjalan di browser — tidak ada data yang keluar dari device kamu."*

---

## 13. Keunggulan Kompetitif

| Aspek | Solusi Lain | FocuSense |
|---|---|---|
| Awareness fisik | Tidak ada | Real-time camera detection |
| AI companion | Chatbot generik | Context-aware, tahu topik aktif |
| Privacy kamera | Upload ke server | 100% client-side |
| Bahasa | English | Bahasa Indonesia, tone santai |
| Post-session insight | Tidak ada | Visual Report Card + streak |
| Setup | Butuh daftar/login | Langsung pakai, upload dan mulai |

---

*Spec ini adalah dokumen hidup. Update sesuai kebutuhan selama development.*
