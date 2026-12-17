'use client';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Asset,
  AssetCategory,
  AssetStatus,
  AuditLogEntry,
  KopSuratConfig,
  MaintenanceLog,
  UserAccount,
} from './types';
import {
  buildDepreciationProjection,
  calculateDepreciation,
  formatRupiah,
  formatTanggalID,
} from './depreciation';

interface ExportPayload {
  assets: Asset[];
  maintenanceLogs: MaintenanceLog[];
  kop: KopSuratConfig;
  auditLogs: AuditLogEntry[];
  currentUser: UserAccount;
}

function getTodayStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildKopHeaderRows(
  kop: KopSuratConfig,
  sheetTitle: string,
  currentUser: UserAccount
): (string | number)[][] {
  const roleLabel = currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';
  const contactLine = [
    kop.phone ? `Telp/WA: ${kop.phone}` : '',
    kop.email ? `Email: ${kop.email}` : '',
    kop.website ? `Web: ${kop.website}` : '',
    kop.npwp ? `NPWP: ${kop.npwp}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  return [
    [kop.companyName || 'PT LVARA TEKNOLOGI NUSANTARA'],
    [kop.tagline || 'Laporan Manajemen Aset Tetap'],
    [kop.address || '-'],
    [contactLine || '-'],
    [
      `Dokumen: ${sheetTitle} | Tanggal Cetak: ${formatTanggalID(getTodayStamp())} | Pencetak: ${currentUser.name} (${roleLabel})`,
    ],
    [],
  ];
}

export function exportAssetsToExcel({
  assets,
  maintenanceLogs,
  kop,
  auditLogs,
  currentUser,
}: ExportPayload): string {
  const wb = XLSX.utils.book_new();
  const stamp = getTodayStamp();

  // 1. Sheet: Daftar_Aset_Tetap
  const assetKop = buildKopHeaderRows(kop, 'Daftar Aset Tetap & Penyusutan', currentUser);
  const assetHeaders = [
    'Kode Aset',
    'Nama Aset',
    'Kategori',
    'Serial Number',
    'Lokasi / Departemen',
    'PIC Pemegang',
    'Tanggal Beli',
    'Harga Perolehan (Rp)',
    'Umur Ekonomis (Thn)',
    'Akumulasi Penyusutan (Rp)',
    'Nilai Buku Saat Ini (Rp)',
    'Kondisi',
    'Status',
  ];
  const assetRows = assets.map((asset) => {
    const dep = calculateDepreciation(asset);
    return [
      asset.code,
      asset.name,
      asset.category,
      asset.serialNumber,
      asset.location,
      asset.pic,
      asset.purchaseDate,
      asset.purchasePrice,
      asset.usefulLifeYears,
      dep.accumulatedDepreciation,
      dep.bookValue,
      asset.condition,
      asset.status,
    ];
  });
  const wsAssets = XLSX.utils.aoa_to_sheet([...assetKop, assetHeaders, ...assetRows]);
  wsAssets['!cols'] = [
    { wch: 12 },
    { wch: 32 },
    { wch: 20 },
    { wch: 18 },
    { wch: 24 },
    { wch: 18 },
    { wch: 13 },
    { wch: 20 },
    { wch: 18 },
    { wch: 22 },
    { wch: 22 },
    { wch: 16 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsAssets, 'Daftar_Aset_Tetap');

  // 2. Sheet: Riwayat_Maintenance
  const mntKop = buildKopHeaderRows(kop, 'Riwayat Maintenance & Mutasi Aset', currentUser);
  const mntHeaders = [
    'Tanggal',
    'Kode Aset',
    'Nama Aset',
    'Jenis Aktivitas',
    'Biaya Servis (Rp)',
    'Teknisi / Vendor',
    'Lokasi Baru',
    'PIC Baru',
    'Jadwal Servis Berikutnya',
    'Keterangan',
    'Dicatat Oleh',
  ];
  const mntRows = maintenanceLogs.map((log) => [
    log.date,
    log.assetCode,
    log.assetName,
    log.type,
    log.cost,
    log.vendorOrTechnician,
    log.toLocation || '-',
    log.toPic || '-',
    log.nextServiceDate || '-',
    log.description,
    log.createdBy,
  ]);
  const wsMnt = XLSX.utils.aoa_to_sheet([...mntKop, mntHeaders, ...mntRows]);
  wsMnt['!cols'] = [
    { wch: 13 },
    { wch: 12 },
    { wch: 28 },
    { wch: 20 },
    { wch: 18 },
    { wch: 22 },
    { wch: 22 },
    { wch: 18 },
    { wch: 20 },
    { wch: 36 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsMnt, 'Riwayat_Maintenance');

  // 3. Sheet: Analitik_Valuasi_KPI
  const totalAcquisition = assets.reduce((s, a) => s + a.purchasePrice, 0);
  const totalBookValue = assets.reduce((s, a) => s + calculateDepreciation(a).bookValue, 0);
  const totalAccumDep = assets.reduce(
    (s, a) => s + calculateDepreciation(a).accumulatedDepreciation,
    0
  );
  const inMaintenance = assets.filter((a) => a.status === 'Maintenance').length;
  const activeCount = assets.filter(
    (a) => a.status === 'Aktif/Baik' || a.status === 'Dipinjam/Mutasi'
  ).length;
  const utilization = assets.length > 0 ? Math.round((activeCount / assets.length) * 100) : 0;

  const categories: AssetCategory[] = [
    'IT & Elektronik',
    'Kendaraan',
    'Mesin & Peralatan',
    'Furnitur',
    'Bangunan/Properti',
  ];
  const statuses: AssetStatus[] = [
    'Aktif/Baik',
    'Maintenance',
    'Dipinjam/Mutasi',
    'Rusak/Disposed',
  ];
  const projection = buildDepreciationProjection(assets, 5);

  const kpiKop = buildKopHeaderRows(kop, 'Analitik Valuasi & Proyeksi Penyusutan', currentUser);
  const kpiRows: (string | number)[][] = [
    ['RINGKASAN KPI UTAMA', 'Nilai'],
    ['Total Unit Aset', assets.length],
    ['Total Nilai Perolehan (Rp)', totalAcquisition],
    ['Total Nilai Buku Saat Ini (Rp)', totalBookValue],
    ['Akumulasi Penyusutan (Rp)', totalAccumDep],
    ['Aset dalam Maintenance (Unit)', inMaintenance],
    ['Tingkat Utilisasi Aset (%)', `${utilization}%`],
    [],
    ['DISTRIBUSI PER KATEGORI', 'Jumlah Unit', 'Nilai Perolehan (Rp)', 'Nilai Buku (Rp)'],
    ...categories.map((cat) => {
      const items = assets.filter((a) => a.category === cat);
      return [
        cat,
        items.length,
        items.reduce((s, a) => s + a.purchasePrice, 0),
        items.reduce((s, a) => s + calculateDepreciation(a).bookValue, 0),
      ];
    }),
    [],
    ['STATUS & KONDISI ASET', 'Jumlah Unit'],
    ...statuses.map((st) => [st, assets.filter((a) => a.status === st).length]),
    [],
    ['PROYEKSI PENYUSUTAN GARIS LURUS (NILAI SISA 0%)', 'Proyeksi Nilai Buku (Rp)', 'Akumulasi Penyusutan (Rp)'],
    ...projection.map((p) => [p.year, p.totalBookValue, p.totalAccumulated]),
  ];
  const wsKpi = XLSX.utils.aoa_to_sheet([...kpiKop, ...kpiRows]);
  wsKpi['!cols'] = [{ wch: 44 }, { wch: 24 }, { wch: 26 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, wsKpi, 'Analitik_Valuasi_KPI');

  // 4. Sheet: Audit_Log (Khusus Super Admin)
  if (currentUser.role === 'super_admin') {
    const auditKop = buildKopHeaderRows(kop, 'Audit Log Aktivitas Sistem', currentUser);
    const auditHeaders = ['Waktu', 'Aktor', 'Email', 'Role', 'Aksi', 'Target', 'Detail'];
    const auditRows = auditLogs.map((entry) => [
      entry.timestamp,
      entry.actorName,
      entry.actorEmail,
      entry.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN',
      entry.action,
      entry.target,
      entry.details,
    ]);
    const wsAudit = XLSX.utils.aoa_to_sheet([...auditKop, auditHeaders, ...auditRows]);
    wsAudit['!cols'] = [
      { wch: 24 },
      { wch: 20 },
      { wch: 28 },
      { wch: 14 },
      { wch: 14 },
      { wch: 28 },
      { wch: 44 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAudit, 'Audit_Log');
  }

  const filename = `lvaraerpassetm-laporan-${stamp}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}

export function exportAssetsToPDF({
  assets,
  maintenanceLogs,
  kop,
  currentUser,
}: ExportPayload): string {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const stamp = getTodayStamp();

  // Header Kop & Logo
  let textStartX = marginX;
  if (kop.logoBase64 && kop.logoBase64.startsWith('data:image/')) {
    try {
      const format = kop.logoBase64.includes('image/png')
        ? 'PNG'
        : kop.logoBase64.includes('image/webp')
          ? 'WEBP'
          : 'JPEG';
      doc.addImage(kop.logoBase64, format, marginX, 11, 20, 20);
      textStartX = marginX + 25;
    } catch {
      textStartX = marginX;
    }
  }

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(kop.companyName || 'PT LVARA TEKNOLOGI NUSANTARA', textStartX, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  if (kop.tagline) {
    doc.text(kop.tagline, textStartX, 21);
  }
  doc.text(kop.address || '-', textStartX, 25.5);

  const contactLine = [
    kop.phone ? `Telp/WA: ${kop.phone}` : '',
    kop.email ? `Email: ${kop.email}` : '',
    kop.website ? `Web: ${kop.website}` : '',
    kop.npwp ? `NPWP: ${kop.npwp}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');
  doc.text(contactLine || '-', textStartX, 30);

  // Double separator line (#0F172A + #334155)
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.8);
  doc.line(marginX, 34, pageWidth - marginX, 34);
  doc.setDrawColor(51, 65, 85);
  doc.setLineWidth(0.3);
  doc.line(marginX, 35.4, pageWidth - marginX, 35.4);

  // Report title & printer metadata
  const roleLabel = currentUser.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN';
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('LAPORAN REKAPITULASI ASET TETAP & PENYUSUTAN (GARIS LURUS)', marginX, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Dicetak oleh: ${currentUser.name} (${roleLabel})  |  Tanggal Cetak: ${formatTanggalID(stamp)}`,
    marginX,
    47
  );

  // KPI Summary Table
  const totalAcquisition = assets.reduce((s, a) => s + a.purchasePrice, 0);
  const totalBookValue = assets.reduce((s, a) => s + calculateDepreciation(a).bookValue, 0);
  const totalAccumDep = assets.reduce(
    (s, a) => s + calculateDepreciation(a).accumulatedDepreciation,
    0
  );
  const inMaintenance = assets.filter((a) => a.status === 'Maintenance').length;
  const activeCount = assets.filter(
    (a) => a.status === 'Aktif/Baik' || a.status === 'Dipinjam/Mutasi'
  ).length;
  const utilization = assets.length > 0 ? Math.round((activeCount / assets.length) * 100) : 0;

  autoTable(doc, {
    startY: 50,
    margin: { left: marginX, right: marginX },
    head: [
      [
        'Total Unit Aset',
        'Total Nilai Perolehan',
        'Total Nilai Buku Saat Ini',
        'Akumulasi Penyusutan',
        'Dalam Maintenance',
        'Utilisasi Aset',
      ],
    ],
    body: [
      [
        `${assets.length} Unit`,
        formatRupiah(totalAcquisition),
        formatRupiah(totalBookValue),
        formatRupiah(totalAccumDep),
        `${inMaintenance} Unit`,
        `${utilization}%`,
      ],
    ],
    headStyles: {
      fillColor: [51, 65, 85],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      fontSize: 9,
    },
    theme: 'grid',
  });

  // Master Asset Table
  const afterKpiY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 68;

  autoTable(doc, {
    startY: afterKpiY + 6,
    margin: { left: marginX, right: marginX },
    head: [
      [
        'Kode',
        'Nama Aset',
        'Kategori',
        'Lokasi / Departemen',
        'PIC',
        'Tgl Beli',
        'Harga Perolehan',
        'Penyusutan',
        'Nilai Buku',
        'Status',
      ],
    ],
    body: assets.map((a) => {
      const dep = calculateDepreciation(a);
      return [
        a.code,
        a.name,
        a.category,
        a.location,
        a.pic,
        formatTanggalID(a.purchaseDate),
        formatRupiah(a.purchasePrice),
        formatRupiah(dep.accumulatedDepreciation),
        formatRupiah(dep.bookValue),
        a.status,
      ];
    }),
    headStyles: {
      fillColor: [51, 65, 85],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      textColor: [15, 23, 42],
      fontSize: 7.8,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    theme: 'grid',
  });

  // Maintenance Summary Table
  const afterAssetsY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 130;

  if (maintenanceLogs.length > 0) {
    const startMntY = afterAssetsY + 8 > pageHeight - 48 ? (doc.addPage(), 16) : afterAssetsY + 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('RIWAYAT MAINTENANCE & MUTASI TERBARU', marginX, startMntY);

    autoTable(doc, {
      startY: startMntY + 3,
      margin: { left: marginX, right: marginX },
      head: [
        [
          'Tanggal',
          'Kode',
          'Nama Aset',
          'Aktivitas',
          'Teknisi / Vendor',
          'Biaya Servis',
          'Jadwal Berikutnya',
          'Keterangan',
        ],
      ],
      body: maintenanceLogs.slice(0, 12).map((m) => [
        formatTanggalID(m.date),
        m.assetCode,
        m.assetName,
        m.type,
        m.vendorOrTechnician,
        formatRupiah(m.cost),
        m.nextServiceDate ? formatTanggalID(m.nextServiceDate) : '-',
        m.description,
      ]),
      headStyles: {
        fillColor: [51, 65, 85],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
      },
      bodyStyles: {
        textColor: [15, 23, 42],
        fontSize: 7.8,
      },
      theme: 'grid',
    });
  }

  // Signature block at bottom-right
  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 150;
  let signY = finalY + 10;
  if (signY + 34 > pageHeight - 10) {
    doc.addPage();
    signY = 22;
  }

  const signX = pageWidth - marginX - 65;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(`${kop.city || 'Jakarta'}, ${formatTanggalID(stamp)}`, signX, signY);
  doc.text(kop.signerRole || 'General Affairs & Asset Manager', signX, signY + 5);

  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.3);
  doc.line(signX, signY + 23, signX + 58, signY + 23);

  doc.setFont('helvetica', 'bold');
  doc.text(kop.signerName || 'Penanggung Jawab Aset', signX, signY + 28);

  const filename = `lvaraerpassetm-laporan-${stamp}.pdf`;
  doc.save(filename);
  return filename;
}
