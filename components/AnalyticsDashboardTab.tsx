'use client';

import React, { useMemo } from 'react';
import { CalendarClock, FileSpreadsheet, FileText } from 'lucide-react';
import {
  Asset,
  AssetCategory,
  AssetStatus,
  MaintenanceLog,
} from '@/lib/types';
import {
  buildDepreciationProjection,
  calculateDepreciation,
  formatRupiah,
  formatRupiahCompact,
  formatTanggalID,
} from '@/lib/depreciation';

interface AnalyticsDashboardTabProps {
  assets: Asset[];
  maintenanceLogs: MaintenanceLog[];
  referenceDate: Date;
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

const STATUS_META: { status: AssetStatus; color: string }[] = [
  { status: 'Aktif/Baik', color: '#10B981' },
  { status: 'Maintenance', color: '#F59E0B' },
  { status: 'Dipinjam/Mutasi', color: '#0EA5E9' },
  { status: 'Rusak/Disposed', color: '#EF4444' },
];

export default function AnalyticsDashboardTab({
  assets,
  maintenanceLogs,
  referenceDate,
  onExportExcel,
  onExportPDF,
}: AnalyticsDashboardTabProps) {
  const summary = useMemo(() => {
    const totalUnits = assets.length;
    let totalAcquisition = 0;
    let totalBookValue = 0;
    let totalAccumulated = 0;
    let maintenanceCount = 0;
    let utilizedCount = 0;

    for (const a of assets) {
      const dep = calculateDepreciation(a, referenceDate);
      totalAcquisition += a.purchasePrice;
      totalBookValue += dep.bookValue;
      totalAccumulated += dep.accumulatedDepreciation;
      if (a.status === 'Maintenance') maintenanceCount += 1;
      if (a.status === 'Aktif/Baik' || a.status === 'Dipinjam/Mutasi') utilizedCount += 1;
    }

    const utilizationRate =
      totalUnits > 0 ? Math.round((utilizedCount / totalUnits) * 100) : 0;

    return {
      totalUnits,
      totalAcquisition,
      totalBookValue,
      totalAccumulated,
      maintenanceCount,
      utilizationRate,
    };
  }, [assets, referenceDate]);

  // 2. Category Distribution
  const categoryStats = useMemo(() => {
    const maxVal = Math.max(
      1,
      ...CATEGORIES.map((cat) =>
        assets
          .filter((a) => a.category === cat)
          .reduce((s, a) => s + a.purchasePrice, 0)
      )
    );
    return CATEGORIES.map((cat) => {
      const items = assets.filter((a) => a.category === cat);
      const acquisition = items.reduce((s, a) => s + a.purchasePrice, 0);
      const bookValue = items.reduce(
        (s, a) => s + calculateDepreciation(a, referenceDate).bookValue,
        0
      );
      return {
        category: cat,
        count: items.length,
        acquisition,
        bookValue,
        ratio: acquisition / maxVal,
      };
    });
  }, [assets, referenceDate]);

  // 3. Status Breakdown
  const statusStats = useMemo(() => {
    const total = Math.max(1, assets.length);
    return STATUS_META.map((item) => {
      const count = assets.filter((a) => a.status === item.status).length;
      return {
        ...item,
        count,
        percent: Math.round((count / total) * 100),
      };
    });
  }, [assets]);

  // 4. Straight-line Depreciation Projection (5 Years)
  const projection = useMemo(
    () => buildDepreciationProjection(assets, 5, referenceDate.getUTCFullYear()),
    [assets, referenceDate]
  );

  // 5. Maintenance Cost per Category & Upcoming 30-day Service Schedule
  const maintenanceByCategory = useMemo(() => {
    const assetCategoryMap = new Map<string, AssetCategory>();
    for (const a of assets) assetCategoryMap.set(a.id, a.category);

    const map = new Map<AssetCategory, number>();
    for (const cat of CATEGORIES) map.set(cat, 0);

    for (const log of maintenanceLogs) {
      const cat = assetCategoryMap.get(log.assetId) || 'IT & Elektronik';
      map.set(cat, (map.get(cat) || 0) + (log.cost || 0));
    }

    const maxCost = Math.max(1, ...Array.from(map.values()));
    return CATEGORIES.map((cat) => ({
      category: cat,
      cost: map.get(cat) || 0,
      ratio: (map.get(cat) || 0) / maxCost,
    }));
  }, [assets, maintenanceLogs]);

  const upcomingServices = useMemo(() => {
    const startISO = referenceDate.toISOString().slice(0, 10);
    const limitDate = new Date(referenceDate.getTime() + 30 * 86400000);
    const limitISO = limitDate.toISOString().slice(0, 10);

    return maintenanceLogs
      .filter((log) => {
        if (!log.nextServiceDate) return false;
        return log.nextServiceDate >= startISO && log.nextServiceDate <= limitISO;
      })
      .sort((a, b) => (a.nextServiceDate || '').localeCompare(b.nextServiceDate || ''));
  }, [maintenanceLogs, referenceDate]);

  // 6. Top Locations / Departments
  const departmentStats = useMemo(() => {
    const deptMap = new Map<string, { count: number; bookValue: number }>();
    for (const a of assets) {
      const current = deptMap.get(a.location) || { count: 0, bookValue: 0 };
      deptMap.set(a.location, {
        count: current.count + 1,
        bookValue: current.bookValue + calculateDepreciation(a, referenceDate).bookValue,
      });
    }
    const entries = Array.from(deptMap.entries())
      .map(([location, data]) => ({ location, ...data }))
      .sort((a, b) => b.bookValue - a.bookValue)
      .slice(0, 6);
    const maxVal = Math.max(1, ...entries.map((e) => e.bookValue));
    return entries.map((e) => ({ ...e, ratio: e.bookValue / maxVal }));
  }, [assets, referenceDate]);

  // SVG Geometry for Straight-Line Depreciation Curve
  const chartW = 520;
  const chartH = 190;
  const padL = 58;
  const padR = 20;
  const padT = 18;
  const padB = 28;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxProjVal = Math.max(
    1,
    ...projection.map((p) => Math.max(p.totalBookValue, p.totalAccumulated))
  );

  const bookPoints = projection
    .map((p, idx) => {
      const x = padL + (idx / Math.max(1, projection.length - 1)) * plotW;
      const y = padT + plotH - (p.totalBookValue / maxProjVal) * plotH;
      return `${x},${y}`;
    })
    .join(' ');

  const accumPoints = projection
    .map((p, idx) => {
      const x = padL + (idx / Math.max(1, projection.length - 1)) * plotW;
      const y = padT + plotH - (p.totalAccumulated / maxProjVal) * plotH;
      return `${x},${y}`;
    })
    .join(' ');

  // SVG Donut Geometry for Status Breakdown
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = useMemo(() => {
    return statusStats.map((seg, idx) => {
      const segLength =
        assets.length > 0 ? (seg.count / assets.length) * circumference : 0;
      const priorLength = statusStats
        .slice(0, idx)
        .reduce(
          (sum, prev) =>
            sum + (assets.length > 0 ? (prev.count / assets.length) * circumference : 0),
          0
        );
      return { ...seg, segLength, dashOffset: -priorLength };
    });
  }, [statusStats, assets.length, circumference]);

  return (
    <div className="space-y-6">
      {/* Header row with quick export */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-[#0F172A]">
            Analitik Valuasi & Kesehatan Aset
          </h2>
          <p className="text-xs text-[#475569]">
            Perhitungan penyusutan metode Garis Lurus (Nilai Sisa 0%) secara real-time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#10B981]" />
            Export Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={onExportPDF}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#334155] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
          >
            <FileText className="h-4 w-4" />
            Export PDF (.pdf)
          </button>
        </div>
      </div>

      {/* 1. 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
          <span className="text-xs font-medium text-[#475569]">Total Unit Aset</span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
            {summary.totalUnits} Unit
          </div>
          <span className="mt-1 block text-[11px] text-[#64748B]">
            Terdaftar di seluruh departemen
          </span>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
          <span className="text-xs font-medium text-[#475569]">Total Nilai Perolehan</span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
            {formatRupiah(summary.totalAcquisition)}
          </div>
          <span className="mt-1 block text-[11px] text-[#64748B]">
            Nilai historis pembelian awal
          </span>
        </div>

        <div className="rounded-xl border border-[#334155] bg-[#334155] p-4 text-white">
          <span className="text-xs font-medium text-slate-200">
            Total Nilai Buku Saat Ini
          </span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#38BDF8] tabular-nums">
            {formatRupiah(summary.totalBookValue)}
          </div>
          <span className="mt-1 block text-[11px] text-slate-300">
            Valuasi bersih pasca penyusutan
          </span>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
          <span className="text-xs font-medium text-[#475569]">Akumulasi Penyusutan</span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
            {formatRupiah(summary.totalAccumulated)}
          </div>
          <span className="mt-1 block text-[11px] text-[#64748B]">
            Garis Lurus · Nilai sisa 0%
          </span>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
          <span className="text-xs font-medium text-[#475569]">Aset dalam Maintenance</span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#B45309] tabular-nums">
            {summary.maintenanceCount} Unit
          </div>
          <span className="mt-1 block text-[11px] text-[#64748B]">
            Sedang kalibrasi atau perbaikan
          </span>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
          <span className="text-xs font-medium text-[#475569]">Tingkat Utilisasi Aset</span>
          <div className="mt-1 font-mono text-2xl font-bold text-[#047857] tabular-nums">
            {summary.utilizationRate}%
          </div>
          <span className="mt-1 block text-[11px] text-[#64748B]">
            Proporsi aset aktif & produktif
          </span>
        </div>
      </div>

      {/* Charts Grid Row 1: Category Value + Status Donut */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 2. Distribusi Nilai Aset per Kategori (SVG Horizontal Bar Chart) */}
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">
                Distribusi Nilai Aset per Kategori
              </h3>
              <p className="text-xs text-[#475569]">
                Perbandingan Nilai Perolehan vs Nilai Buku saat ini
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#475569]">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 bg-[#CBD5E1]" />
                Perolehan
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 bg-[#334155]" />
                Nilai Buku
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-3.5">
            {categoryStats.map((item) => {
              const acqPct = Math.round(item.ratio * 100);
              const bookPct =
                item.acquisition > 0
                  ? Math.round((item.bookValue / item.acquisition) * acqPct)
                  : 0;
              return (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">
                      {item.category} ({item.count} unit)
                    </span>
                    <span className="font-mono text-[#334155] tabular-nums">
                      {formatRupiahCompact(item.bookValue)} /{' '}
                      {formatRupiahCompact(item.acquisition)}
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 400 14"
                    className="mt-1.5 h-3.5 w-full overflow-hidden rounded-sm bg-[#F1F5F9]"
                    role="img"
                    aria-label={`${item.category} nilai buku`}
                  >
                    <rect
                      x={0}
                      y={0}
                      width={(acqPct / 100) * 400}
                      height={14}
                      fill="#CBD5E1"
                    />
                    <rect
                      x={0}
                      y={0}
                      width={(bookPct / 100) * 400}
                      height={14}
                      fill="#334155"
                    />
                  </svg>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Kondisi & Status Aset (SVG Donut Chart) */}
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 lg:col-span-5">
          <h3 className="text-sm font-bold text-[#0F172A]">
            Kondisi & Status Operasional Aset
          </h3>
          <p className="text-xs text-[#475569]">
            Breakdown unit berdasarkan status penggunaan saat ini
          </p>

          <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
            <svg viewBox="0 0 130 130" className="h-36 w-36 shrink-0">
              <circle
                cx="65"
                cy="65"
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth="18"
              />
              {donutSegments.map((seg) => {
                if (seg.segLength === 0) return null;
                return (
                  <circle
                    key={seg.status}
                    cx="65"
                    cy="65"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={`${seg.segLength} ${circumference}`}
                    strokeDashoffset={seg.dashOffset}
                    transform="rotate(-90 65 65)"
                  />
                );
              })}
              <text
                x="65"
                y="62"
                textAnchor="middle"
                className="fill-[#0F172A] font-mono text-base font-bold"
              >
                {assets.length}
              </text>
              <text
                x="65"
                y="77"
                textAnchor="middle"
                className="fill-[#64748B] text-[9px] font-medium"
              >
                Total Unit
              </text>
            </svg>

            <div className="w-full space-y-2.5">
              {statusStats.map((seg) => (
                <div
                  key={seg.status}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-3 w-3 rounded-xs"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="font-medium text-[#0F172A]">{seg.status}</span>
                  </div>
                  <span className="font-mono font-semibold text-[#334155] tabular-nums">
                    {seg.count} unit ({seg.percent}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid Row 2: Depreciation Curve + Maintenance Cost */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 4. Proyeksi Penyusutan Garis Lurus */}
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">
                Proyeksi Penyusutan 5 Tahun (Straight-Line)
              </h3>
              <p className="text-xs text-[#475569]">
                Penurunan nilai buku tahunan aset aktif dengan nilai sisa 0%
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#475569]">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 bg-[#334155]" />
                Nilai Buku
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2.5 w-2.5 bg-[#38BDF8]" />
                Akumulasi Susut
              </span>
            </div>
          </div>

          <div className="mt-3 overflow-x-auto">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="h-52 w-full min-w-[380px]">
              {/* Horizontal Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = padT + plotH - t * plotH;
                return (
                  <g key={t}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padL - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-[#64748B] font-mono text-[9px]"
                    >
                      {formatRupiahCompact(maxProjVal * t).replace('Rp ', '')}
                    </text>
                  </g>
                );
              })}

              {/* Polylines */}
              <polyline
                fill="none"
                stroke="#334155"
                strokeWidth="2.5"
                points={bookPoints}
              />
              <polyline
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.5"
                points={accumPoints}
              />

              {/* Data nodes & X-axis labels */}
              {projection.map((p, idx) => {
                const x = padL + (idx / Math.max(1, projection.length - 1)) * plotW;
                const yBook = padT + plotH - (p.totalBookValue / maxProjVal) * plotH;
                const yAcc = padT + plotH - (p.totalAccumulated / maxProjVal) * plotH;
                return (
                  <g key={p.year}>
                    <circle cx={x} cy={yBook} r="4" fill="#334155" stroke="#FFF" strokeWidth="1.5" />
                    <circle cx={x} cy={yAcc} r="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="1" />
                    <text
                      x={x}
                      y={chartH - 8}
                      textAnchor="middle"
                      className="fill-[#0F172A] font-mono text-[10px] font-semibold"
                    >
                      {p.year}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* 5. Analisis Biaya Perawatan & Jadwal Servis 30 Hari */}
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 lg:col-span-5">
          <h3 className="text-sm font-bold text-[#0F172A]">
            Biaya Maintenance & Jadwal 30 Hari
          </h3>
          <p className="text-xs text-[#475569]">
            Total biaya perawatan per kategori dan jadwal servis terdekat
          </p>

          <div className="mt-4 space-y-2.5">
            {maintenanceByCategory.map((item) => (
              <div key={item.category}>
                <div className="flex justify-between text-xs">
                  <span className="text-[#0F172A]">{item.category}</span>
                  <span className="font-mono font-semibold text-[#334155] tabular-nums">
                    {formatRupiah(item.cost)}
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-xs bg-[#F1F5F9]">
                  <div
                    className="h-full bg-[#F59E0B]"
                    style={{ width: `${Math.round(item.ratio * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-[#E2E8F0] pt-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
              <CalendarClock className="h-4 w-4 text-[#334155]" />
              Jadwal Servis 30 Hari ke Depan ({upcomingServices.length})
            </div>
            {upcomingServices.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748B]">
                Tidak ada jadwal servis terjadwal dalam 30 hari ke depan.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2">
                {upcomingServices.slice(0, 4).map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-[#0F172A]">
                        {s.assetCode} — {s.assetName}
                      </div>
                      <div className="truncate text-[11px] text-[#475569]">
                        {s.vendorOrTechnician}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#B45309] whitespace-nowrap">
                      {formatTanggalID(s.nextServiceDate || '')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* 6. Top Lokasi / Departemen Pemilik Aset */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white p-5">
        <h3 className="text-sm font-bold text-[#0F172A]">
          Top Lokasi & Departemen Pemilik Aset
        </h3>
        <p className="text-xs text-[#475569]">
          Distribusi jumlah unit dan valuasi nilai buku pada tiap lokasi kerja
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {departmentStats.map((dept) => (
            <div
              key={dept.location}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-bold text-[#0F172A]">{dept.location}</span>
                <span className="font-mono text-[#475569] whitespace-nowrap">
                  {dept.count} unit
                </span>
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-[#334155] tabular-nums">
                {formatRupiah(dept.bookValue)}
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-xs bg-[#E2E8F0]">
                <div
                  className="h-full bg-[#38BDF8]"
                  style={{ width: `${Math.max(8, Math.round(dept.ratio * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
