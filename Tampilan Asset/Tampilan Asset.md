# Tampilan Asset — LvaraERPAssetM

Dokumen dan aset visual lengkap untuk aplikasi **LvaraERPAssetM** (ERP Manajemen Aset Tetap berbasis PWA, *Steel Slate Retro Pixel-Art*, *offline-first* `localStorage`).

> **Catatan Halaman Interaktif:** Seluruh aset gambar, galeri tampilan fitur, serta tombol unduh **Logo 1:1** dan **Thumbnail 1920×720 PNG** juga tersedia langsung di dalam aplikasi pada rute **`/tampilan-asset`**.

---

## 1. Logo Aplikasi (Rasio 1:1)
- **File:** `logo-lvaraerpassetm-1x1.jpg`
- **Konsep:** Brankas aset piksel *Steel Slate* (`#334155`) berbingkai garis obsidian (`#0F172A`), tag digital `#38BDF8`, dan indikator status hijau `#10B981` di atas latar `#F8FAFC`.

![Logo LvaraERPAssetM 1:1](./logo-lvaraerpassetm-1x1.jpg)

---

## 2. Thumbnail Landscape 1920×720 (Dengan Teks Fitur Aplikasi)
- **File Utama (1920×720 Presisi):** `thumbnail-lvaraerpassetm-1920x720.svg` (dapat diekspor langsung menjadi PNG 1920×720 melalui `/tampilan-asset`)
- **File Banner Ilustrasi (16:9):** `thumbnail-banner-16x9.jpg`
- **Teks Fitur Utama pada Thumbnail:**
  - **AI Prompt Bar Offline** — Tambah aset & catat servis otomatis dari perintah teks bahasa Indonesia
  - **CRUD Master Aset & Mutasi** — Mode Tabel/Grid, kode `AST-001`, serial number, lokasi & PIC
  - **Analitik 6 KPI & 5 Grafik** — Nilai buku Garis Lurus (nilai sisa 0%), biaya servis & jadwal 30 hari
  - **Custom Kop & Logo Export PDF / Excel** — Upload logo Base64, garis kop ganda, tanda tangan & 4 sheet `.xlsx`
  - **PWA Offline-First + 2 Role RBAC** — Install di HP/Desktop, Admin (`1111`) & Super Admin (`9999`) + Audit Log

![Thumbnail Landscape 1920x720 LvaraERPAssetM](./thumbnail-lvaraerpassetm-1920x720.svg)

---

## 3. Tampilan Seluruh Layar & Fitur Utama

### A. Hero Section, AI Asset Prompt Bar & Kartu Fitur
- **File:** `01-tampilan-hero-ai-prompt.jpg`
- Menampilkan headline piksel `"Aset terdata. Nilai terjaga."`, maskot brankas piksel, **AI Prompt Bar** lokal offline dengan konfirmasi draf sebelum simpan, **Stepped Pixel Divider**, dan 3 kartu fitur `#F1F5F9` di atas blok `#334155`.

![Tampilan Hero & AI Prompt Bar](./01-tampilan-hero-ai-prompt.jpg)

### B. Master Aset CRUD (Tabel & Grid View)
- **File:** `02-tampilan-master-aset-crud.jpg`
- Pencarian real-time, filter kategori & status, peralihan mode Tabel/Grid, modal Tambah/Edit aset, mutasi cepat, serta tombol **Export Excel (.xlsx)** dan **Export PDF (.pdf)**.

![Tampilan Master Aset CRUD](./02-tampilan-master-aset-crud.jpg)

### C. Analitik Valuasi & Penyusutan Aset
- **File:** `03-tampilan-analitik-valuasi.jpg`
- Menampilkan **6 KPI Cards** dan **5 visualisasi grafik SVG responsif**: distribusi nilai per kategori, status operasional aset, proyeksi penyusutan Garis Lurus 5 tahun (nilai sisa 0%), biaya perawatan & jadwal servis 30 hari, serta top lokasi/departemen.

![Tampilan Analitik Valuasi](./03-tampilan-analitik-valuasi.jpg)

### D. Custom Kop & Logo Laporan + Admin & Audit Log
- **File:** `04-tampilan-kop-logo-audit.jpg`
- Pengaturan upload logo perusahaan (Base64), profil perusahaan, penanda tangan laporan, **Live Preview Kop A4** bergaris ganda, manajemen user RBAC (`Admin` & `Super Admin`), persetujuan disposal aset, dan **Audit Log**.

![Tampilan Custom Kop & Audit Log](./04-tampilan-kop-logo-audit.jpg)
