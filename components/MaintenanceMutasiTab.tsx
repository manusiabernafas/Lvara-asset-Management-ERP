'use client';

import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Plus, Search, Wrench, X } from 'lucide-react';
import {
  Asset,
  AssetStatus,
  MaintenanceLog,
  MaintenanceType,
} from '@/lib/types';
import { formatRupiah, formatTanggalID } from '@/lib/depreciation';

interface MaintenanceMutasiTabProps {
  assets: Asset[];
  logs: MaintenanceLog[];
  preselectedAsset: Asset | null;
  onClearPreselected: () => void;
  onAddLog: (payload: {
    assetId: string;
    type: MaintenanceType;
    date: string;
    nextServiceDate?: string;
    cost: number;
    vendorOrTechnician: string;
    toLocation?: string;
    toPic?: string;
    description: string;
    setAssetStatus: AssetStatus;
  }) => void;
}

export default function MaintenanceMutasiTab({
  assets,
  logs,
  preselectedAsset,
  onClearPreselected,
  onAddLog,
}: MaintenanceMutasiTabProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState<boolean>(!!preselectedAsset);

  const [assetId, setAssetId] = useState(
    preselectedAsset?.id || assets[0]?.id || ''
  );
  const [type, setType] = useState<MaintenanceType>('Servis Berkala');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [nextServiceDate, setNextServiceDate] = useState('');
  const [cost, setCost] = useState(500000);
  const [vendorOrTechnician, setVendorOrTechnician] = useState('Tim Teknis Internal');
  const [toLocation, setToLocation] = useState(preselectedAsset?.location || '');
  const [toPic, setToPic] = useState(preselectedAsset?.pic || '');
  const [description, setDescription] = useState('');
  const [setAssetStatus, setSetAssetStatus] = useState<AssetStatus>(
    preselectedAsset?.status || 'Maintenance'
  );

  const selectedAsset = useMemo(
    () => assets.find((a) => a.id === assetId) || assets[0],
    [assets, assetId]
  );

  const openNewModal = () => {
    const target = assets[0];
    if (target) {
      setAssetId(target.id);
      setToLocation(target.location);
      setToPic(target.pic);
      setSetAssetStatus('Maintenance');
    }
    setType('Servis Berkala');
    setDate(new Date().toISOString().slice(0, 10));
    setNextServiceDate('');
    setCost(500000);
    setVendorOrTechnician('Tim Teknis Internal');
    setDescription('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetId || !description.trim()) return;
    onAddLog({
      assetId,
      type,
      date,
      nextServiceDate: nextServiceDate || undefined,
      cost: type === 'Mutasi Lokasi/PIC' ? 0 : Math.max(0, cost),
      vendorOrTechnician: vendorOrTechnician.trim() || 'Internal GA',
      toLocation: type === 'Mutasi Lokasi/PIC' ? toLocation.trim() : undefined,
      toPic: type === 'Mutasi Lokasi/PIC' ? toPic.trim() : undefined,
      description: description.trim(),
      setAssetStatus,
    });
    setModalOpen(false);
  };

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((log) => {
      const matchSearch =
        !q ||
        log.assetCode.toLowerCase().includes(q) ||
        log.assetName.toLowerCase().includes(q) ||
        log.description.toLowerCase().includes(q) ||
        log.vendorOrTechnician.toLowerCase().includes(q);
      const matchType = typeFilter === 'ALL' || log.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [logs, search, typeFilter]);

  const totalCost = useMemo(
    () => logs.reduce((sum, item) => sum + (item.cost || 0), 0),
    [logs]
  );

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
          <span className="text-xs font-medium text-[#475569]">Total Catatan Aktivitas</span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
            {logs.length} Log
          </div>
        </div>
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
          <span className="text-xs font-medium text-[#475569]">Total Biaya Maintenance</span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#B45309] tabular-nums">
            {formatRupiah(totalCost)}
          </div>
        </div>
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
          <span className="text-xs font-medium text-[#475569]">Mutasi Lokasi/PIC</span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0369A1] tabular-nums">
            {logs.filter((l) => l.type === 'Mutasi Lokasi/PIC').length} Kali
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode aset, vendor, keterangan..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] py-2 pr-3 pl-9 text-sm text-[#0F172A] focus:border-[#334155] focus:bg-white focus:outline-none"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
          >
            <option value="ALL">Semua Aktivitas</option>
            <option value="Servis Berkala">Servis Berkala</option>
            <option value="Perbaikan">Perbaikan</option>
            <option value="Mutasi Lokasi/PIC">Mutasi Lokasi/PIC</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          disabled={assets.length === 0}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#334155] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E293B] disabled:opacity-50 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Catat Maintenance / Mutasi
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
        <table className="w-full min-w-[880px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-[#334155] text-xs font-semibold text-white">
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Aset</th>
              <th className="px-4 py-3">Jenis Aktivitas</th>
              <th className="px-4 py-3">Detail & Perpindahan</th>
              <th className="px-4 py-3">Teknisi / Vendor</th>
              <th className="px-4 py-3 text-right">Biaya</th>
              <th className="px-4 py-3">Jadwal Berikutnya</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-xs text-[#64748B]">
                  Belum ada catatan maintenance atau mutasi yang sesuai.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-mono text-xs text-[#475569] whitespace-nowrap">
                    {formatTanggalID(log.date)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-bold text-[#0F172A]">
                      {log.assetCode}
                    </span>
                    <div className="text-xs font-medium text-[#334155]">{log.assetName}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${
                        log.type === 'Mutasi Lokasi/PIC'
                          ? 'bg-[#0EA5E9]/15 text-[#0369A1]'
                          : log.type === 'Perbaikan'
                            ? 'bg-[#F59E0B]/15 text-[#B45309]'
                            : 'bg-[#10B981]/15 text-[#047857]'
                      }`}
                    >
                      {log.type === 'Mutasi Lokasi/PIC' ? (
                        <ArrowLeftRight className="h-3 w-3" />
                      ) : (
                        <Wrench className="h-3 w-3" />
                      )}
                      {log.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#0F172A]">
                    <div>{log.description}</div>
                    {log.type === 'Mutasi Lokasi/PIC' && (log.toLocation || log.toPic) && (
                      <div className="mt-1 font-mono text-[11px] text-[#0369A1]">
                        {log.fromLocation || '-'} → {log.toLocation || '-'} · PIC:{' '}
                        {log.toPic || '-'}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    <div>{log.vendorOrTechnician}</div>
                    <div className="text-[11px] text-[#64748B]">Oleh: {log.createdBy}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                    {formatRupiah(log.cost)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#475569] whitespace-nowrap">
                    {log.nextServiceDate ? formatTanggalID(log.nextServiceDate) : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Tambah Log */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border-2 border-[#0F172A] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="font-pixel text-2xl font-bold text-[#0F172A]">
                  Catat Maintenance & Mutasi Aset
                </h3>
                <p className="text-xs text-[#475569]">
                  Lokasi, PIC, dan status aset target akan ikut tersinkron otomatis.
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

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Pilih Aset *
                </label>
                <select
                  value={assetId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setAssetId(nextId);
                    const found = assets.find((a) => a.id === nextId);
                    if (found) {
                      setToLocation(found.location);
                      setToPic(found.pic);
                    }
                  }}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.code} — {a.name} ({a.location})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Jenis Aktivitas *
                  </label>
                  <select
                    value={type}
                    onChange={(e) => {
                      const nextType = e.target.value as MaintenanceType;
                      setType(nextType);
                      if (nextType === 'Mutasi Lokasi/PIC') {
                        setSetAssetStatus('Dipinjam/Mutasi');
                      } else {
                        setSetAssetStatus('Maintenance');
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                  >
                    <option value="Servis Berkala">Servis Berkala</option>
                    <option value="Perbaikan">Perbaikan</option>
                    <option value="Mutasi Lokasi/PIC">Mutasi Lokasi/PIC</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Update Status Aset
                  </label>
                  <select
                    value={setAssetStatus}
                    onChange={(e) => setSetAssetStatus(e.target.value as AssetStatus)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                  >
                    <option value="Aktif/Baik">Aktif/Baik</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Dipinjam/Mutasi">Dipinjam/Mutasi</option>
                    <option value="Rusak/Disposed">Rusak/Disposed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Tanggal Pelaksanaan *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Jadwal Servis Berikutnya (Opsional)
                  </label>
                  <input
                    type="date"
                    value={nextServiceDate}
                    onChange={(e) => setNextServiceDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A]"
                  />
                </div>

                {type !== 'Mutasi Lokasi/PIC' ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        Biaya Perbaikan / Servis (Rp)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={cost}
                        onChange={(e) => setCost(Number(e.target.value) || 0)}
                        className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        Teknisi / Vendor
                      </label>
                      <input
                        type="text"
                        value={vendorOrTechnician}
                        onChange={(e) => setVendorOrTechnician(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        Lokasi Baru (Sebelumnya: {selectedAsset?.location})
                      </label>
                      <input
                        type="text"
                        required
                        value={toLocation}
                        onChange={(e) => setToLocation(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        PIC Baru (Sebelumnya: {selectedAsset?.pic})
                      </label>
                      <input
                        type="text"
                        required
                        value={toPic}
                        onChange={(e) => setToPic(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                      />
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Keterangan Aktivitas *
                </label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Penggantian thermal paste dan pembersihan kipas server."
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A]"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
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
                  Simpan Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
