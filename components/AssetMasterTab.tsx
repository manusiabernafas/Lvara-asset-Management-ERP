'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  FileSpreadsheet,
  FileText,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  Asset,
  AssetCategory,
  AssetCondition,
  AssetStatus,
  UserAccount,
} from '@/lib/types';
import {
  calculateDepreciation,
  formatRupiah,
  formatTanggalID,
} from '@/lib/depreciation';

interface AssetMasterTabProps {
  assets: Asset[];
  currentUser: UserAccount;
  referenceDate: Date;
  onCreateAsset: (assetData: Omit<Asset, 'id' | 'code' | 'updatedAt'>) => void;
  onUpdateAsset: (asset: Asset) => void;
  onDeleteAsset: (assetId: string) => void;
  onQuickMutateOrService: (asset: Asset) => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
}

const CATEGORIES: AssetCategory[] = [
  'IT & Elektronik',
  'Kendaraan',
  'Mesin & Peralatan',
  'Furnitur',
  'Bangunan/Properti',
];

const CONDITIONS: AssetCondition[] = [
  'Sangat Baik',
  'Baik',
  'Perlu Perbaikan',
  'Rusak Berat',
];

const STATUSES: AssetStatus[] = [
  'Aktif/Baik',
  'Maintenance',
  'Dipinjam/Mutasi',
  'Rusak/Disposed',
];

function statusStyle(status: AssetStatus): { color: string; bg: string } {
  switch (status) {
    case 'Aktif/Baik':
      return { color: '#047857', bg: 'rgba(16, 185, 129, 0.12)' };
    case 'Maintenance':
      return { color: '#B45309', bg: 'rgba(245, 158, 11, 0.14)' };
    case 'Dipinjam/Mutasi':
      return { color: '#0369A1', bg: 'rgba(14, 165, 233, 0.13)' };
    case 'Rusak/Disposed':
      return { color: '#B91C1C', bg: 'rgba(239, 68, 68, 0.12)' };
  }
}

export default function AssetMasterTab({
  assets,
  currentUser,
  referenceDate,
  onCreateAsset,
  onUpdateAsset,
  onDeleteAsset,
  onQuickMutateOrService,
  onExportExcel,
  onExportPDF,
}: AssetMasterTabProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);

  const [formState, setFormState] = useState<Omit<Asset, 'id' | 'code' | 'updatedAt'>>({
    name: '',
    category: 'IT & Elektronik',
    serialNumber: '',
    location: '',
    pic: '',
    purchaseDate: '2026-12-17',
    purchasePrice: 10000000,
    usefulLifeYears: 4,
    condition: 'Sangat Baik',
    status: 'Aktif/Baik',
    notes: '',
  });

  const isSuperAdmin = currentUser.role === 'super_admin';

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      const matchQuery =
        !q ||
        a.code.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.serialNumber.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.pic.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'ALL' || a.category === categoryFilter;
      const matchStatus = statusFilter === 'ALL' || a.status === statusFilter;
      return matchQuery && matchCat && matchStatus;
    });
  }, [assets, search, categoryFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingAsset(null);
    setFormState({
      name: '',
      category: 'IT & Elektronik',
      serialNumber: `SN-${new Date().getFullYear()}-${String(assets.length + 101)}`,
      location: 'Divisi IT — HQ Jakarta',
      pic: currentUser.name,
      purchaseDate: new Date().toISOString().slice(0, 10),
      purchasePrice: 15000000,
      usefulLifeYears: 4,
      condition: 'Sangat Baik',
      status: 'Aktif/Baik',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (asset: Asset) => {
    setEditingAsset(asset);
    setFormState({
      name: asset.name,
      category: asset.category,
      serialNumber: asset.serialNumber,
      location: asset.location,
      pic: asset.pic,
      purchaseDate: asset.purchaseDate,
      purchasePrice: asset.purchasePrice,
      usefulLifeYears: asset.usefulLifeYears,
      condition: asset.condition,
      status: asset.status,
      notes: asset.notes || '',
    });
    setModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    if (editingAsset) {
      onUpdateAsset({
        ...editingAsset,
        ...formState,
        updatedAt: new Date().toISOString(),
      });
    } else {
      onCreateAsset(formState);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode, nama, serial, PIC..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] py-2 pr-3 pl-9 text-sm text-[#0F172A] focus:border-[#334155] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter Kategori"
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#334155] focus:outline-none"
          >
            <option value="ALL">Semua Kategori</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter Status"
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#334155] focus:outline-none"
          >
            <option value="ALL">Semua Status</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                viewMode === 'table'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Tabel
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                viewMode === 'grid'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#334155] bg-[#F1F5F9] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0] whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#10B981]" />
            Export Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#334155] bg-[#F1F5F9] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0] whitespace-nowrap"
          >
            <FileText className="h-4 w-4 text-[#334155]" />
            Export PDF (.pdf)
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#334155] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E293B] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Tambah Aset
          </button>
        </div>
      </div>

      {/* Results count summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
        <span>
          Menampilkan <strong className="text-[#0F172A]">{filteredAssets.length}</strong> dari{' '}
          <strong className="text-[#0F172A]">{assets.length}</strong> aset terdaftar ·
          Penyusutan Garis Lurus (Nilai Sisa 0%)
        </span>
        {!isSuperAdmin && (
          <span>
            Mode <strong>Admin Aset</strong>: Hapus permanen/disposal hanya tersedia untuk Super Admin.
          </span>
        )}
      </div>

      {/* Empty State */}
      {filteredAssets.length === 0 ? (
        <div className="rounded-xl border border-[#CBD5E1] bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            Tidak ada aset yang cocok dengan filter pencarian.
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Coba ubah kata kunci pencarian atau tambah aset baru ke inventaris.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('ALL');
                setStatusFilter('ALL');
              }}
              className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9]"
            >
              Reset Filter
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-lg bg-[#334155] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
            >
              Tambah Aset Baru
            </button>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#334155] text-xs font-semibold text-white">
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Aset & Serial</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Lokasi & PIC</th>
                <th className="px-4 py-3 text-right">Harga Perolehan</th>
                <th className="px-4 py-3 text-right">Nilai Buku</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredAssets.map((asset) => {
                const dep = calculateDepreciation(asset, referenceDate);
                const st = statusStyle(asset.status);
                return (
                  <tr key={asset.id} className="transition hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                      {asset.code}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0F172A]">{asset.name}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#64748B]">
                        SN: {asset.serialNumber} · Beli {formatTanggalID(asset.purchaseDate)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569] whitespace-nowrap">
                      {asset.category}
                      <div className="text-[11px] text-[#64748B]">
                        Umur {asset.usefulLifeYears} thn · {asset.condition}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#0F172A]">
                      <div>{asset.location}</div>
                      <div className="text-[11px] text-[#475569]">PIC: {asset.pic}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-medium text-[#0F172A] tabular-nums whitespace-nowrap">
                      {formatRupiah(asset.purchasePrice)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#334155] tabular-nums whitespace-nowrap">
                      {formatRupiah(dep.bookValue)}
                      <div className="text-[10px] font-normal text-[#64748B]">
                        Susut {dep.depreciationPercent}%
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className="inline-block rounded-md px-2 py-1 text-xs font-semibold"
                        style={{ color: st.color, backgroundColor: st.bg }}
                      >
                        {asset.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onQuickMutateOrService(asset)}
                          title="Catat Servis / Mutasi"
                          className="rounded-md p-2 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                        >
                          <ArrowLeftRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(asset)}
                          title="Edit Aset"
                          className="rounded-md p-2 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(asset)}
                            title="Hapus Aset (Super Admin)"
                            className="rounded-md p-2 text-[#EF4444] hover:bg-[#EF4444]/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredAssets.map((asset) => {
            const dep = calculateDepreciation(asset, referenceDate);
            const st = statusStyle(asset.status);
            return (
              <div
                key={asset.id}
                className="flex flex-col justify-between rounded-xl border border-[#CBD5E1] bg-white p-4 transition hover:border-[#334155]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#334155]">
                      {asset.code} · {asset.category}
                    </span>
                    <span
                      className="rounded-md px-2 py-0.5 text-[11px] font-semibold"
                      style={{ color: st.color, backgroundColor: st.bg }}
                    >
                      {asset.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[#0F172A]">{asset.name}</h3>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    {asset.location} · PIC {asset.pic}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#64748B]">
                    SN: {asset.serialNumber} · Kondisi: {asset.condition}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#F1F5F9] pt-3">
                    <div>
                      <span className="block text-[11px] text-[#64748B]">Harga Perolehan</span>
                      <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                        {formatRupiah(asset.purchasePrice)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[11px] text-[#64748B]">
                        Nilai Buku ({dep.depreciationPercent}% susut)
                      </span>
                      <span className="font-mono text-xs font-bold text-[#334155] tabular-nums">
                        {formatRupiah(dep.bookValue)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#F1F5F9] pt-3">
                  <button
                    type="button"
                    onClick={() => onQuickMutateOrService(asset)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] px-2.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9]"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Servis/Mutasi
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(asset)}
                    className="inline-flex items-center gap-1 rounded-md bg-[#334155] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#1E293B]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(asset)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#EF4444]/40 px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#EF4444]/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Asset Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border-2 border-[#0F172A] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="font-pixel text-2xl font-bold text-[#0F172A]">
                  {editingAsset ? `Edit Aset ${editingAsset.code}` : 'Tambah Aset Tetap Baru'}
                </h3>
                <p className="text-xs text-[#475569]">
                  Nilai buku dihitung otomatis dengan metode Garis Lurus (nilai sisa 0%).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Nama Aset *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="Contoh: MacBook Pro 14 M3"
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#334155] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Kategori *
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({ ...formState, category: e.target.value as AssetCategory })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Serial Number / Plat *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.serialNumber}
                    onChange={(e) =>
                      setFormState({ ...formState, serialNumber: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Lokasi / Departemen *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.location}
                    onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    PIC Pemegang *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.pic}
                    onChange={(e) => setFormState({ ...formState, pic: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Tanggal Pembelian *
                  </label>
                  <input
                    type="date"
                    required
                    value={formState.purchaseDate}
                    onChange={(e) =>
                      setFormState({ ...formState, purchaseDate: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Harga Perolehan (Rp) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formState.purchasePrice}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        purchasePrice: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Umur Ekonomis (Tahun) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={formState.usefulLifeYears}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        usefulLifeYears: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Kondisi Fisik
                  </label>
                  <select
                    value={formState.condition}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        condition: e.target.value as AssetCondition,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Status Aset
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({ ...formState, status: e.target.value as AssetStatus })
                    }
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Catatan Tambahan
                  </label>
                  <textarea
                    rows={2}
                    value={formState.notes}
                    onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F1F5F9]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#334155] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E293B]"
                >
                  {editingAsset ? 'Simpan Perubahan' : 'Daftarkan Aset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Super Admin Only) */}
      {deleteTarget && isSuperAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border-2 border-[#0F172A] bg-white p-6 shadow-xl">
            <h3 className="font-pixel text-xl font-bold text-[#0F172A]">
              Konfirmasi Hapus Aset Permanen
            </h3>
            <p className="mt-2 text-sm text-[#475569]">
              Apakah Anda yakin ingin menghapus aset{' '}
              <strong className="text-[#0F172A]">
                {deleteTarget.code} — {deleteTarget.name}
              </strong>
              ? Tindakan ini tercatat di Audit Log Super Admin.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F1F5F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteAsset(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-lg bg-[#EF4444] px-4 py-2 text-sm font-semibold text-white hover:bg-[#DC2626]"
              >
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
