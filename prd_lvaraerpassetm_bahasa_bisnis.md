# Product Requirements Document (PRD)
## LvaraERPAssetM — Aplikasi ERP Manajemen Aset (PWA)

* **Nama Produk:** LvaraERPAssetM
* **Versi Dokumen:** 1.0
* **Bahasa Aplikasi:** Bahasa Indonesia
* **Platform:** Web & Progressive Web App (bisa dipasang di HP Android/iOS dan Komputer)

---

## 1. Ringkasan Produk
**LvaraERPAssetM** adalah aplikasi manajemen aset perusahaan (*Asset Management ERP*) yang membantu bisnis mendata, memperbarui, melacak lokasi, mengelola jadwal perawatan (*maintenance*), serta menghitung penyusutan nilai buku seluruh aset tetap secara otomatis.

Dilengkapi fitur **Custom Kop & Logo Laporan**, setiap dokumen PDF maupun Excel yang diunduh otomatis menampilkan logo resmi perusahaan, alamat, kontak, NPWP, dan kolom tanda tangan penanggung jawab. Sebagai **PWA (Progressive Web App)**, aplikasi ini dapat dipasang langsung ke layar utama ponsel atau komputer untuk memudahkan pengecekan aset di lapangan.

---

## 2. Masalah Bisnis yang Diselesaikan
1. **Aset hilang atau tidak jelas pemegangnya:** Tanpa pencatatan lokasi dan PIC yang rapi, sulit melacak keberadaan laptop, kendaraan, mesin, atau peralatan kantor.
2. **Perhitungan penyusutan (*depresiasi*) dilakukan manual:** Tim keuangan dan umum kesulitan mengetahui nilai buku terkini seluruh aset perusahaan saat audit atau tutup buku.
3. **Biaya perbaikan membengkak akibat lupa servis:** Jadwal perawatan berkala sering terlewat sehingga kerusakan ringan berubah menjadi kerusakan berat.
4. **Pembuatan laporan resmi memakan waktu:** Tim harus menambahkan logo, kop surat, dan tanda tangan secara manual di file Excel/PDF.

---

## 3. Peran Pengguna & Hak Akses (2 Level User)

| Aktivitas / Hak Akses | Admin Aset | Super Admin |
| :--- | :---: | :---: |
| Menambah, melihat & mengubah data aset (*Create/Read/Update*) | ✅ | ✅ |
| Mencatat mutasi lokasi/PIC & jadwal *maintenance* | ✅ | ✅ |
| Melihat Dashboard Analitik & nilai penyusutan | ✅ | ✅ |
| Mengunduh laporan Excel & PDF ber-kop & logo resmi | ✅ | ✅ |
| Menghapus aset secara permanen (*Delete / Disposal*) | ❌ | ✅ |
| Mengatur & mengubah **Custom Kop & Logo Laporan** | ❌ (Lihat saja) | ✅ |
| Mengelola akun pengguna (Admin & Super Admin) | ❌ | ✅ |
| Melihat riwayat aktivitas lengkap (*Audit Log*) | ❌ | ✅ |

---

## 4. Fitur Utama & Analitik
* **Asisten Perintah Pintar (AI Prompt Bar):** Ketik perintah dalam bahasa sehari-hari (contoh: *"Tambah aset Laptop MacBook Pro harga 28jt di Divisi IT"*), dan sistem langsung menyiapkan draf data aset baru.
* **Dashboard Analitik Aset Mendalam:**
  * **6 Indikator Utama (KPI):** Total unit aset, total nilai perolehan, nilai buku saat ini, akumulasi penyusutan, jumlah aset dalam perawatan, dan tingkat utilisasi aset.
  * **Grafik Nilai per Kategori & Kondisi Aset:** Memantau proporsi aset di kategori IT, Kendaraan, Mesin, Furnitur, dan Properti.
  * **Proyeksi Penyusutan & Biaya Maintenance:** Membantu perencanaan anggaran penggantian aset dan jadwal servis berkala.
* **Pengaturan Custom Kop & Logo Laporan:** Unggah logo perusahaan, isi nama instansi, alamat, kontak, NPWP, dan kolom tanda tangan dengan pratinjau langsung (*live preview*).
* **Export Laporan Instan:** Unduh ke **Excel (`.xlsx`)** multi-lembar dan **PDF (`.pdf`)** resmi ber-kop & logo siap cetak.

---

## 5. Ukuran Keberhasilan Produk
* Tingkat keterlacakan fisik aset dan PIC mencapai **100%**.
* Waktu penyusunan laporan aset tetap dan penyusutan ber-kop resmi turun menjadi **kurang dari 3 menit**.
* Kejadian kerusakan mendadak akibat terlewat jadwal perawatan berkurang minimal **40%**.