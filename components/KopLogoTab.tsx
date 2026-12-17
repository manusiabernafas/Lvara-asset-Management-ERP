'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Building2,
  Check,
  FileSpreadsheet,
  FileText,
  Lock,
  Trash2,
  Upload,
} from 'lucide-react';
import { KopSuratConfig, UserAccount } from '@/lib/types';
import { formatTanggalID } from '@/lib/depreciation';

interface KopLogoTabProps {
  kop: KopSuratConfig;
  currentUser: UserAccount;
  onSaveKop: (nextKop: KopSuratConfig) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

export default function KopLogoTab({
  kop,
  currentUser,
  onSaveKop,
  onExportExcel,
  onExportPDF,
}: KopLogoTabProps) {
  const [draft, setDraft] = useState<KopSuratConfig>(kop);
  const [savedNotice, setSavedNotice] = useState(false);

  const isSuperAdmin = currentUser.role === 'super_admin';

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isSuperAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;

      // Resize/compress image onto canvas so Base64 stays lightweight in localStorage
      const img = new window.Image();
      img.onload = () => {
        const maxSide = 240;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/png');
          setDraft((prev) => ({ ...prev, logoBase64: compressed }));
        } else {
          setDraft((prev) => ({ ...prev, logoBase64: result }));
        }
      };
      img.onerror = () => {
        setDraft((prev) => ({ ...prev, logoBase64: result }));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    onSaveKop(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const todayISO = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      {!isSuperAdmin && (
        <div className="flex items-start gap-3 rounded-xl border border-[#F59E0B]/50 bg-[#F59E0B]/10 p-4 text-sm text-[#92400E]">
          <Lock className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">Mode Pratinjau (Read-Only untuk Admin)</p>
            <p className="mt-0.5 text-xs">
              Pengaturan Kop & Logo hanya dapat diubah oleh <strong>Super Admin</strong>.
              Setiap export PDF atau Excel yang Anda unduh tetap otomatis menggunakan kop resmi di sebelah kanan.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Form Configuration */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-[#CBD5E1] bg-white p-5 lg:col-span-6"
        >
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="font-pixel text-2xl font-bold text-[#0F172A]">
              Pengaturan Custom Kop & Logo Laporan
            </h2>
            <p className="text-xs text-[#475569]">
              Identitas perusahaan dan tanda tangan ini otomatis disematkan saat Export PDF & Excel.
            </p>
          </div>

          {/* Logo Upload */}
          <div>
            <label className="block text-xs font-semibold text-[#0F172A]">
              Logo Perusahaan (PNG / JPG / WebP)
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border-2 border-[#0F172A] bg-[#F1F5F9]">
                {draft.logoBase64 ? (
                  <Image
                    src={draft.logoBase64}
                    alt="Logo Perusahaan"
                    width={64}
                    height={64}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain p-1"
                  />
                ) : (
                  <Building2 className="h-7 w-7 text-[#64748B]" />
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <label
                  className={`inline-flex items-center gap-1.5 rounded-lg border border-[#334155] px-3 py-2 text-xs font-semibold transition ${
                    isSuperAdmin
                      ? 'cursor-pointer bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]'
                      : 'cursor-not-allowed bg-[#F8FAFC] text-[#94A3B8]'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{draft.logoBase64 ? 'Ganti Logo' : 'Unggah Logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={!isSuperAdmin}
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>

                {draft.logoBase64 && isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, logoBase64: '' })}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#EF4444]/40 px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#EF4444]/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus Logo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Nama Perusahaan / Instansi *
              </label>
              <input
                type="text"
                required
                disabled={!isSuperAdmin}
                value={draft.companyName}
                onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Bidang Usaha / Tagline
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Alamat Lengkap *
              </label>
              <textarea
                rows={2}
                required
                disabled={!isSuperAdmin}
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Nomor Telepon / WhatsApp
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Email Resmi
              </label>
              <input
                type="email"
                disabled={!isSuperAdmin}
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Website
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={draft.website}
                onChange={(e) => setDraft({ ...draft, website: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                NPWP (Opsional)
              </label>
              <input
                type="text"
                disabled={!isSuperAdmin}
                value={draft.npwp}
                onChange={(e) => setDraft({ ...draft, npwp: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] pt-4">
            <h3 className="text-xs font-bold text-[#0F172A]">
              Pengaturan Blok Tanda Tangan Bawah PDF
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#475569]">
                  Kota Terbit
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#475569]">
                  Jabatan Penanda Tangan
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={draft.signerRole}
                  onChange={(e) => setDraft({ ...draft, signerRole: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#475569]">
                  Nama Penanggung Jawab
                </label>
                <input
                  type="text"
                  disabled={!isSuperAdmin}
                  value={draft.signerName}
                  onChange={(e) => setDraft({ ...draft, signerName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-sm text-[#0F172A] disabled:bg-[#F8FAFC]"
                />
              </div>
            </div>
          </div>

          {isSuperAdmin && (
            <div className="flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
              {savedNotice ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857]">
                  <Check className="h-4 w-4" />
                  Kop & Logo laporan tersimpan!
                </span>
              ) : (
                <span className="text-xs text-[#64748B]">
                  Perubahan disimpan otomatis ke penyimpanan lokal.
                </span>
              )}
              <button
                type="submit"
                className="rounded-lg bg-[#334155] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E293B]"
              >
                Simpan Kop Laporan
              </button>
            </div>
          )}
        </form>

        {/* Right: Live Preview Kop Laporan */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-xl border border-[#CBD5E1] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Live Preview Kop Laporan (Kertas A4)
                </h3>
                <p className="text-xs text-[#475569]">
                  Pratinjau visual kop surat dan blok tanda tangan saat cetak PDF.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onExportExcel}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#334155] bg-[#F1F5F9] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[#10B981]" />
                  Export Excel
                </button>
                <button
                  type="button"
                  onClick={onExportPDF}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#334155] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E293B]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Export PDF
                </button>
              </div>
            </div>

            {/* Paper Simulation */}
            <div className="rounded-lg border-2 border-[#0F172A] bg-white p-6 shadow-sm">
              {/* Header Kop */}
              <div className="flex items-start gap-4">
                {draft.logoBase64 ? (
                  <Image
                    src={draft.logoBase64}
                    alt="Preview Logo"
                    width={64}
                    height={64}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 shrink-0 object-contain"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-[#CBD5E1] bg-[#F8FAFC] text-[10px] font-semibold text-[#64748B]">
                    TANPA LOGO
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-base font-bold tracking-tight text-[#0F172A]">
                    {draft.companyName || 'NAMA PERUSAHAAN'}
                  </div>
                  {draft.tagline && (
                    <div className="text-xs font-medium text-[#475569]">{draft.tagline}</div>
                  )}
                  <div className="mt-1 text-[11px] leading-snug text-[#475569]">
                    {draft.address || '-'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#475569]">
                    {[
                      draft.phone && `Telp/WA: ${draft.phone}`,
                      draft.email && `Email: ${draft.email}`,
                      draft.website && `Web: ${draft.website}`,
                      draft.npwp && `NPWP: ${draft.npwp}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
              </div>

              {/* Double Border Divider (#0F172A + #334155) */}
              <div className="mt-4 space-y-1">
                <div className="h-[3px] w-full bg-[#0F172A]" />
                <div className="h-[1px] w-full bg-[#334155]" />
              </div>

              {/* Sample Report Body Snippet */}
              <div className="mt-4">
                <div className="text-xs font-bold text-[#0F172A]">
                  LAPORAN REKAPITULASI ASET TETAP & PENYUSUTAN
                </div>
                <div className="text-[11px] text-[#475569]">
                  Dicetak oleh: {currentUser.name} (
                  {currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}) · Tanggal:{' '}
                  {formatTanggalID(todayISO)}
                </div>

                <div className="mt-3 overflow-hidden rounded-sm border border-[#CBD5E1]">
                  <div className="grid grid-cols-4 bg-[#334155] px-3 py-1.5 text-[10px] font-semibold text-white">
                    <span>Kode</span>
                    <span>Nama Aset</span>
                    <span className="text-right">Perolehan</span>
                    <span className="text-right">Nilai Buku</span>
                  </div>
                  <div className="grid grid-cols-4 px-3 py-2 font-mono text-[10px] text-[#0F172A]">
                    <span>AST-001</span>
                    <span className="truncate font-sans">MacBook Pro 16&quot;</span>
                    <span className="text-right">Rp 54.000.000</span>
                    <span className="text-right">Rp 16.875.000</span>
                  </div>
                </div>
              </div>

              {/* Signature Block Bottom Right */}
              <div className="mt-8 flex justify-end">
                <div className="w-56 text-left text-xs text-[#0F172A]">
                  <div>
                    {draft.city || 'Jakarta'}, {formatTanggalID(todayISO)}
                  </div>
                  <div className="text-[#475569]">
                    {draft.signerRole || 'General Affairs & Asset Manager'}
                  </div>
                  <div className="mt-12 border-t border-[#94A3B8] pt-1 font-bold">
                    {draft.signerName || 'Penanggung Jawab'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
