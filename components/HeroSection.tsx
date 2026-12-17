'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Sparkles,
  Wrench,
  PackagePlus,
  X,
} from 'lucide-react';
import {
  Asset,
  AssetCategory,
  AssetStatus,
  MaintenanceType,
  ParsedPromptDraft,
  WorkspaceTab,
} from '@/lib/types';
import { parseOfflineAssetPrompt } from '@/lib/prompt-parser';
import { formatRupiah } from '@/lib/depreciation';
import {
  PixelCloud,
  PixelFeatureIcon,
  PixelVaultMascot,
  SteppedPixelDivider,
} from './PixelArt';

interface HeroSectionProps {
  assets: Asset[];
  onCommitAssetDraft: (draft: NonNullable<ParsedPromptDraft['assetDraft']>) => void;
  onCommitMaintenanceDraft: (
    draft: NonNullable<ParsedPromptDraft['maintenanceDraft']>
  ) => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

const EXAMPLE_PROMPTS = [
  'Tambah aset Laptop MacBook Pro harga 28jt di Divisi IT',
  'Servis UPS AST-004 biaya 1.2jt teknisi PT Daya',
  'Mutasi AST-003 ke Divisi Sales PIC Budi Santoso',
];

const CATEGORIES: AssetCategory[] = [
  'IT & Elektronik',
  'Kendaraan',
  'Mesin & Peralatan',
  'Furnitur',
  'Bangunan/Properti',
];

export default function HeroSection({
  assets,
  onCommitAssetDraft,
  onCommitMaintenanceDraft,
  onNavigateTab,
}: HeroSectionProps) {
  const [prompt, setPrompt] = useState('');
  const [draft, setDraft] = useState<ParsedPromptDraft | null>(null);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const parsed = parseOfflineAssetPrompt(prompt, assets);
    setDraft(parsed);
  };

  const handleConfirmDraft = () => {
    if (!draft) return;
    if (draft.intent === 'asset' && draft.assetDraft) {
      onCommitAssetDraft(draft.assetDraft);
    } else if (draft.intent === 'maintenance' && draft.maintenanceDraft) {
      onCommitMaintenanceDraft(draft.maintenanceDraft);
    }
    setDraft(null);
    setPrompt('');
  };

  return (
    <section id="top" className="bg-hero-grid pt-8 sm:pt-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Top Pixel Mascot & Sky Clouds */}
        <div className="relative flex items-center justify-center gap-6 pb-4">
          <PixelCloud className="hidden sm:inline-grid opacity-90" />
          <div className="flex flex-col items-center">
            <PixelVaultMascot size={60} />
          </div>
          <PixelCloud className="hidden sm:inline-grid opacity-90" />
        </div>

        {/* Centered 2-line Pixel Headline */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-pixel text-4xl font-bold leading-[1.08] tracking-tight text-[#0F172A] sm:text-5xl md:text-6xl text-balance">
            Aset terdata.
            <br />
            Nilai terjaga.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
            Kelola aset tetap, pantau penyusutan Garis Lurus otomatis, catat log servis
            dan mutasi, serta cetak laporan Excel dan PDF ber-kop resmi secara offline-first.
          </p>
        </div>

        {/* Interactive AI Asset Prompt Bar */}
        <div className="mx-auto mt-7 max-w-3xl">
          <form
            onSubmit={handleAnalyze}
            className="flex flex-col gap-2 rounded-2xl border-[1.5px] border-[#334155] bg-white p-2 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-2.5 px-2">
              <Sparkles className="h-5 w-5 shrink-0 text-[#38BDF8]" />
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ketik perintah, misal: Tambah aset Laptop MacBook Pro harga 28jt di Divisi IT..."
                className="w-full bg-transparent py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#334155] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E293B] whitespace-nowrap shrink-0"
            >
              <span>Proses Draf</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Command Examples */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-[#475569]">
            <span className="font-medium text-[#0F172A]">Contoh cepat:</span>
            {EXAMPLE_PROMPTS.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setPrompt(ex);
                  setDraft(parseOfflineAssetPrompt(ex, assets));
                }}
                className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs text-[#334155] transition hover:border-[#334155] hover:bg-[#F1F5F9]"
              >
                {ex}
              </button>
            ))}
          </div>

          {/* Parsed Draft Confirmation Card */}
          {draft && (
            <div className="mt-5 rounded-xl border-2 border-[#0F172A] bg-white p-5 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  {draft.intent === 'asset' ? (
                    <PackagePlus className="h-5 w-5 text-[#334155]" />
                  ) : (
                    <Wrench className="h-5 w-5 text-[#334155]" />
                  )}
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    {draft.confidenceLabel}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="rounded-md p-1 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                  aria-label="Batalkan draf"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {draft.intent === 'asset' && draft.assetDraft && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Nama Aset
                    </label>
                    <input
                      type="text"
                      value={draft.assetDraft.name}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          assetDraft: { ...draft.assetDraft!, name: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Kategori
                    </label>
                    <select
                      value={draft.assetDraft.category}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          assetDraft: {
                            ...draft.assetDraft!,
                            category: e.target.value as AssetCategory,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Harga Perolehan (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={draft.assetDraft.purchasePrice}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          assetDraft: {
                            ...draft.assetDraft!,
                            purchasePrice: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-sm text-[#0F172A]"
                    />
                    <span className="text-[11px] text-[#475569]">
                      {formatRupiah(draft.assetDraft.purchasePrice)}
                    </span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Lokasi / Departemen
                    </label>
                    <input
                      type="text"
                      value={draft.assetDraft.location}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          assetDraft: { ...draft.assetDraft!, location: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      PIC Pemegang
                    </label>
                    <input
                      type="text"
                      value={draft.assetDraft.pic}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          assetDraft: { ...draft.assetDraft!, pic: e.target.value },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Umur Ekonomis (Tahun)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={draft.assetDraft.usefulLifeYears}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          assetDraft: {
                            ...draft.assetDraft!,
                            usefulLifeYears: Math.max(1, Number(e.target.value) || 1),
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-sm text-[#0F172A]"
                    />
                  </div>
                </div>
              )}

              {draft.intent === 'maintenance' && draft.maintenanceDraft && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Target Aset
                    </label>
                    <select
                      value={draft.maintenanceDraft.assetId}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          maintenanceDraft: {
                            ...draft.maintenanceDraft!,
                            assetId: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A]"
                    >
                      {assets.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.code} — {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Jenis Aktivitas
                    </label>
                    <select
                      value={draft.maintenanceDraft.type}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          maintenanceDraft: {
                            ...draft.maintenanceDraft!,
                            type: e.target.value as MaintenanceType,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A]"
                    >
                      <option value="Servis Berkala">Servis Berkala</option>
                      <option value="Perbaikan">Perbaikan</option>
                      <option value="Mutasi Lokasi/PIC">Mutasi Lokasi/PIC</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Biaya (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={draft.maintenanceDraft.cost}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          maintenanceDraft: {
                            ...draft.maintenanceDraft!,
                            cost: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Lokasi / Departemen Tujuan
                    </label>
                    <input
                      type="text"
                      value={draft.maintenanceDraft.toLocation}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          maintenanceDraft: {
                            ...draft.maintenanceDraft!,
                            toLocation: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      PIC Baru / Terkait
                    </label>
                    <input
                      type="text"
                      value={draft.maintenanceDraft.toPic}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          maintenanceDraft: {
                            ...draft.maintenanceDraft!,
                            toPic: e.target.value,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#475569]">
                      Ubah Status Aset
                    </label>
                    <select
                      value={draft.maintenanceDraft.setAssetStatus}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          maintenanceDraft: {
                            ...draft.maintenanceDraft!,
                            setAssetStatus: e.target.value as AssetStatus,
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-sm text-[#0F172A]"
                    >
                      <option value="Aktif/Baik">Aktif/Baik</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Dipinjam/Mutasi">Dipinjam/Mutasi</option>
                      <option value="Rusak/Disposed">Rusak/Disposed</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#E2E8F0] pt-3">
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDraft}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#059669]"
                >
                  <Check className="h-4 w-4" />
                  {draft.intent === 'asset'
                    ? 'Konfirmasi & Simpan Aset'
                    : 'Konfirmasi & Catat Log'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stepped Pixel Divider + #334155 Steel Slate 3-Column Feature Cards */}
      <div className="mt-8">
        <SteppedPixelDivider />
        <div className="bg-[#334155] py-8 sm:py-10">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 sm:px-6 md:grid-cols-3">
            {/* Card 1 */}
            <div className="flex items-start gap-4 rounded-xl border-2 border-[#0F172A] bg-[#F1F5F9] p-4 shadow-sm">
              <PixelFeatureIcon variant="aset" />
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Inventaris & Mutasi Cepat
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  Kelola kode aset, serial number, PIC, dan riwayat perpindahan dalam mode Tabel atau Grid.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab('aset');
                    document
                      .getElementById('workspace-tabs')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#334155] underline-offset-4 hover:underline"
                >
                  Buka Daftar Aset <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Card 2 */}
            <div className="flex items-start gap-4 rounded-xl border-2 border-[#0F172A] bg-[#F1F5F9] p-4 shadow-sm">
              <PixelFeatureIcon variant="analitik" />
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Analitik Nilai Buku 0%
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  Proyeksi penyusutan Garis Lurus otomatis, biaya servis kategori, dan jadwal 30 hari.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab('analitik');
                    document
                      .getElementById('workspace-tabs')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#334155] underline-offset-4 hover:underline"
                >
                  Lihat Analitik <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Card 3 */}
            <div className="flex items-start gap-4 rounded-xl border-2 border-[#0F172A] bg-[#F1F5F9] p-4 shadow-sm">
              <PixelFeatureIcon variant="laporan" />
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Export Excel & PDF Ber-Kop
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  Unduh `.xlsx` multi-sheet & `.pdf` lengkap dengan Custom Kop, Logo Base64, dan Tanda Tangan.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateTab('kop');
                    document
                      .getElementById('workspace-tabs')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#334155] underline-offset-4 hover:underline"
                >
                  Atur Kop & Logo <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
