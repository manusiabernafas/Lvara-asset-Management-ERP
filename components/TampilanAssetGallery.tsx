'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Download,
  Image as ImageIcon,
  Layers,
  Sparkles,
} from 'lucide-react';

const SCREEN_CARDS = [
  {
    title: '01. Hero Section, AI Prompt Bar & 3 Kartu Fitur',
    subtitle: 'Layar Utama · Parser Perintah Lokal Offline',
    description:
      'Menampilkan judul piksel "Aset terdata. Nilai terjaga.", maskot brankas piksel, AI Prompt Bar offline yang otomatis menyusun draf aset atau log servis, Stepped Pixel Divider, serta 3 kartu fitur Steel Slate.',
    image: '/tampilan-asset/01-tampilan-hero-ai-prompt.jpg',
    highlights: [
      'Micro-grid #F8FAFC & Steel Slate #334155',
      'Parser bahasa Indonesia 100% offline',
      'Konfirmasi draf sebelum masuk database lokal',
    ],
  },
  {
    title: '02. Master Aset CRUD (Mode Tabel & Grid)',
    subtitle: 'Inventaris Aset · Filter & Export',
    description:
      'Kelola kode aset (AST-001), serial number, lokasi/departemen, PIC pemegang, harga perolehan, umur ekonomis, nilai buku otomatis, kondisi, dan status operasional lengkap dengan tombol Export Excel & PDF.',
    image: '/tampilan-asset/02-tampilan-master-aset-crud.jpg',
    highlights: [
      'Tampilan Tabel padat & Grid kartu responsif',
      'Pencarian, filter kategori & status real-time',
      'Hapus permanen terlindungi khusus Super Admin',
    ],
  },
  {
    title: '03. Dashboard Analitik Valuasi & Penyusutan',
    subtitle: '6 KPI Cards & 5 Grafik SVG Responsif',
    description:
      'Pantau Total Unit, Nilai Perolehan, Nilai Buku Saat Ini, Akumulasi Penyusutan, Aset Maintenance, dan Utilisasi (%), disertai grafik distribusi kategori, donat status, kurva Garis Lurus 0%, biaya servis, dan top departemen.',
    image: '/tampilan-asset/03-tampilan-analitik-valuasi.jpg',
    highlights: [
      'Proyeksi penyusutan Garis Lurus 5 tahun (nilai sisa 0%)',
      'Jadwal servis terdekat 30 hari ke depan',
      'Angka finansial rata kanan tabular-nums',
    ],
  },
  {
    title: '04. Custom Kop & Logo Laporan + Admin & Audit',
    subtitle: 'Pengaturan Kop A4, RBAC & Audit Log',
    description:
      'Super Admin dapat mengunggah logo perusahaan (Base64), mengatur identitas kop & penanda tangan dengan Live Preview A4, mengelola akun Admin/Super Admin, menyetujui disposal aset, dan memantau Audit Log.',
    image: '/tampilan-asset/04-tampilan-kop-logo-audit.jpg',
    highlights: [
      'Live Preview kop surat ber-garis ganda #0F172A / #334155',
      'Export Excel 4 sheet & PDF otomatis memakai kop',
      '2 Role Demo: Admin (PIN 1111) & Super Admin (PIN 9999)',
    ],
  },
];

export default function TampilanAssetGallery() {
  const [downloading1920, setDownloading1920] = useState(false);
  const [downloadedNote, setDownloadedNote] = useState<string | null>(null);

  const handleDownload1920x720Png = async () => {
    setDownloading1920(true);
    try {
      const response = await fetch('/tampilan-asset/thumbnail-lvaraerpassetm-1920x720.svg');
      const svgText = await response.text();
      const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 1920;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, 1920, 720);
          canvas.toBlob((pngBlob) => {
            if (pngBlob) {
              const dlUrl = URL.createObjectURL(pngBlob);
              const a = document.createElement('a');
              a.href = dlUrl;
              a.download = 'thumbnail-lvaraerpassetm-1920x720.png';
              a.click();
              URL.revokeObjectURL(dlUrl);
              setDownloadedNote('Thumbnail 1920×720 PNG berhasil diunduh!');
              setTimeout(() => setDownloadedNote(null), 3000);
            }
            setDownloading1920(false);
          }, 'image/png');
        } else {
          setDownloading1920(false);
        }
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setDownloading1920(false);
      };
      img.src = url;
    } catch {
      setDownloading1920(false);
    }
  };

  return (
    <div className="min-h-screen bg-hero-grid pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#0F172A]/15 bg-[#F8FAFC]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Aplikasi
            </Link>
            <span className="font-pixel text-lg font-bold text-[#0F172A] whitespace-nowrap">
              Tampilan Asset
            </span>
          </div>

          <span className="hidden sm:inline-block font-mono text-xs text-[#475569]">
            Folder Proyek: /Tampilan Asset/
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 pt-8 sm:px-6">
        {/* Intro Banner */}
        <section className="rounded-2xl border-2 border-[#0F172A] bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#334155]">
                <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                Paket Visual & Dokumentasi Fitur LvaraERPAssetM
              </div>
              <h1 className="mt-1 font-pixel text-3xl font-bold text-[#0F172A] sm:text-4xl">
                Tampilan Asset, Logo 1:1 & Thumbnail 1920×720
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-[#475569]">
                Seluruh aset visual di bawah ini juga tersimpan langsung di folder baru{' '}
                <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-xs text-[#0F172A]">
                  Tampilan Asset/
                </code>{' '}
                beserta file dokumentasi{' '}
                <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-xs text-[#0F172A]">
                  Tampilan Asset.md
                </code>
                .
              </p>
            </div>
            {downloadedNote && (
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-white">
                <Check className="h-4 w-4" />
                {downloadedNote}
              </div>
            )}
          </div>
        </section>

        {/* Section 1: Logo 1:1 & Thumbnail 1920x720 */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Logo 1:1 */}
          <div className="flex flex-col justify-between rounded-xl border-2 border-[#0F172A] bg-white p-5 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-pixel text-xl font-bold text-[#0F172A]">
                  Logo Aplikasi (Rasio 1:1)
                </h2>
                <span className="font-mono text-xs font-semibold text-[#334155]">
                  1:1 Square
                </span>
              </div>
              <p className="mt-1 text-xs text-[#475569]">
                Ikon brankas aset piksel Steel Slate (#334155), tag sky (#38BDF8), dan outline obsidian (#0F172A).
              </p>
              <div className="mt-4 overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]">
                <Image
                  src="/tampilan-asset/logo-lvaraerpassetm-1x1.jpg"
                  alt="Logo LvaraERPAssetM rasio 1:1"
                  width={600}
                  height={600}
                  referrerPolicy="no-referrer"
                  className="aspect-square w-full object-cover"
                />
              </div>
            </div>

            <a
              href="/tampilan-asset/logo-lvaraerpassetm-1x1.jpg"
              download="logo-lvaraerpassetm-1x1.jpg"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#334155] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1E293B]"
            >
              <Download className="h-4 w-4" />
              Unduh Logo 1:1 (.jpg)
            </a>
          </div>

          {/* Thumbnail 1920x720 Landscape */}
          <div className="flex flex-col justify-between rounded-xl border-2 border-[#0F172A] bg-white p-5 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-pixel text-xl font-bold text-[#0F172A]">
                  Thumbnail Landscape (1920 × 720) — Teks Fitur Aplikasi
                </h2>
                <span className="font-mono text-xs font-semibold text-[#334155]">
                  1920×720 px
                </span>
              </div>
              <p className="mt-1 text-xs text-[#475569]">
                Banner landscape presisi 1920×720 memuat ringkasan seluruh fitur utama LvaraERPAssetM dan pratinjau dashboard.
              </p>

              <div className="mt-4 overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]">
                <Image
                  src="/tampilan-asset/thumbnail-lvaraerpassetm-1920x720.svg"
                  alt="Thumbnail Landscape 1920x720 LvaraERPAssetM"
                  width={1920}
                  height={720}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownload1920x720Png}
                disabled={downloading1920}
                className="inline-flex items-center gap-2 rounded-lg bg-[#334155] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1E293B] disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {downloading1920
                  ? 'Merender 1920×720 PNG...'
                  : 'Unduh Thumbnail 1920×720 (.png)'}
              </button>
              <a
                href="/tampilan-asset/thumbnail-lvaraerpassetm-1920x720.svg"
                download="thumbnail-lvaraerpassetm-1920x720.svg"
                className="inline-flex items-center gap-2 rounded-lg border border-[#334155] bg-[#F1F5F9] px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
              >
                <ImageIcon className="h-4 w-4" />
                Unduh Vektor (.svg)
              </a>
              <a
                href="/tampilan-asset/thumbnail-banner-16x9.jpg"
                download="thumbnail-banner-16x9.jpg"
                className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
              >
                <Download className="h-4 w-4" />
                Unduh Banner Ilustrasi 16:9 (.jpg)
              </a>
            </div>
          </div>
        </section>

        {/* Section 2: All App Screen Previews */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#334155]" />
            <h2 className="font-pixel text-2xl font-bold text-[#0F172A]">
              Screenshot Tampilan & Fitur Aplikasi
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {SCREEN_CARDS.map((card) => (
              <article
                key={card.title}
                className="flex flex-col justify-between overflow-hidden rounded-xl border-2 border-[#0F172A] bg-white"
              >
                <div>
                  <div className="border-b border-[#E2E8F0] bg-[#F1F5F9]">
                    <Image
                      src={card.image}
                      alt={card.title}
                      width={1280}
                      height={720}
                      referrerPolicy="no-referrer"
                      className="aspect-video w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="text-xs font-semibold text-[#334155]">
                      {card.subtitle}
                    </div>
                    <h3 className="mt-1 font-pixel text-xl font-bold text-[#0F172A]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                      {card.description}
                    </p>
                    <ul className="mt-3 space-y-1 border-t border-[#F1F5F9] pt-3 text-xs text-[#0F172A]">
                      {card.highlights.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="inline-block h-1.5 w-1.5 bg-[#38BDF8]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
                  <a
                    href={card.image}
                    download
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#334155] hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh Gambar Tampilan (.jpg)
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
