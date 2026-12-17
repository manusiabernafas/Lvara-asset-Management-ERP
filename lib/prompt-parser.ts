import {
  Asset,
  AssetCategory,
  AssetCondition,
  AssetStatus,
  MaintenanceType,
  ParsedPromptDraft,
} from './types';

function parseIndonesianMoney(text: string): number | null {
  const lower = text.toLowerCase();

  // Match patterns like "28jt", "28,5 juta", "850rb", "850 ribu", "1.2m", "rp 15.000.000"
  const unitMatch = lower.match(
    /(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|m|miliar|milyar)\b/i
  );
  if (unitMatch) {
    const rawNum = unitMatch[1].replace(',', '.');
    const val = parseFloat(rawNum);
    const unit = unitMatch[2].toLowerCase();
    if (!Number.isNaN(val)) {
      if (unit === 'jt' || unit === 'juta') return Math.round(val * 1_000_000);
      if (unit === 'rb' || unit === 'ribu') return Math.round(val * 1_000);
      if (unit === 'm' || unit === 'miliar' || unit === 'milyar') {
        return Math.round(val * 1_000_000_000);
      }
    }
  }

  // Match explicit Rp or large formatted numbers like "Rp 28.000.000" or "harga 12500000"
  const plainMatch = lower.match(/(?:rp\.?\s*|harga\s+|biaya\s+|nilai\s+)(\d[\d.]{3,})/i);
  if (plainMatch) {
    const cleaned = Number(plainMatch[1].replace(/\./g, ''));
    if (!Number.isNaN(cleaned) && cleaned > 0) return cleaned;
  }

  return null;
}

function inferCategory(text: string): AssetCategory {
  const lower = text.toLowerCase();
  if (
    /(mobil|motor|avanza|innova|xpander|truk|pickup|forklift|kendaraan|brio|hilux|van)/i.test(
      lower
    )
  ) {
    return 'Kendaraan';
  }
  if (
    /(genset|mesin|cnc|kompresor|ups|ac\s|air\s?conditioner|bor|las|alat\s+ukur|pompa|chiller)/i.test(
      lower
    )
  ) {
    return 'Mesin & Peralatan';
  }
  if (
    /(meja|kursi|lemari|sofa|rak\s|kabinet|furnitur|furniture|loker|partisi)/i.test(
      lower
    )
  ) {
    return 'Furnitur';
  }
  if (
    /(gedung|gudang|ruko|tanah|bangunan|properti|kantor\s+cabang|lahan|workshop)/i.test(
      lower
    )
  ) {
    return 'Bangunan/Properti';
  }
  return 'IT & Elektronik';
}

function defaultUsefulLife(category: AssetCategory): number {
  switch (category) {
    case 'IT & Elektronik':
      return 4;
    case 'Kendaraan':
      return 8;
    case 'Mesin & Peralatan':
      return 6;
    case 'Furnitur':
      return 5;
    case 'Bangunan/Properti':
      return 20;
  }
}

function extractLocation(text: string): string {
  const match = text.match(
    /(?:di|ke|lokasi|ruang|divisi|departemen|cabang)\s+([A-Za-z0-9\s&.-]{2,32}?)(?=\s+(?:harga|biaya|nilai|pic|pegang|umur|untuk|tgl|tanggal|seri|serial|rp)|[,.;]|$)/i
  );
  if (match && match[1]) {
    const val = match[1].trim();
    if (!/^\d/.test(val)) {
      return val.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  if (/divisi\s+it|tim\s+it|\bit\b/i.test(text)) return 'Divisi IT — HQ Jakarta';
  if (/finance|keuangan/i.test(text)) return 'Divisi Finance & Legal';
  if (/gudang|logistik/i.test(text)) return 'Gudang Cikarang';
  if (/operasional|armada/i.test(text)) return 'Operasional & Armada';
  return 'Kantor Pusat HQ';
}

function extractPic(text: string): string {
  const match = text.match(
    /(?:pic|pegang|pemegang|oleh|untuk)\s+([A-Za-z][A-Za-z\s]{1,24}?)(?=\s+(?:di|harga|biaya|umur|rp)|[,.;]|$)/i
  );
  if (match && match[1]) {
    return match[1]
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return 'Admin Operasional';
}

function extractAssetName(text: string): string {
  let cleaned = text
    .replace(/^(tolong\s+)?(tambah(kan)?|buat(kan)?|input|catat|beli|pengadaan|daftarkan)\s+(aset\s+)?(baru\s+)?/i, '')
    .replace(/(?:harga|nilai|senilai|seharga)\s*(?:rp\.?\s*)?\d+(?:[.,]\d+)?\s*(?:jt|juta|rb|ribu|m|miliar)?/gi, '')
    .replace(/(?:rp\.?\s*)\d[\d.,]*(?:\s*(?:jt|juta|rb|ribu|m))?/gi, '')
    .replace(/(?:di|lokasi|divisi|departemen|cabang)\s+[A-Za-z0-9\s&.-]{2,32}$/i, '')
    .replace(/(?:di|lokasi)\s+[A-Za-z0-9\s&.-]+?(?=\s+(?:pic|pegang|umur|untuk)|$)/gi, '')
    .replace(/(?:pic|pegang|pemegang|untuk)\s+[A-Za-z\s]+?(?=\s+(?:umur|di)|$)/gi, '')
    .replace(/(?:umur(?:\s+ekonomis)?|masa\s+pakai)\s*\d+\s*(?:thn|tahun)/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!cleaned || cleaned.length < 3) {
    cleaned = 'Perangkat Operasional Baru';
  }
  return cleaned.replace(/^[,.\-:\s]+|[,.\-:\s]+$/g, '');
}

export function parseOfflineAssetPrompt(
  prompt: string,
  existingAssets: Asset[]
): ParsedPromptDraft {
  const trimmed = prompt.trim();
  const lower = trimmed.toLowerCase();
  const todayISO = new Date().toISOString().slice(0, 10);

  const isMaintenanceOrMutasi =
    /(servis|service|maintenance|perbaikan|perbaiki|kalibrasi|ganti\s+oli|rusak|mutasi|pindah|pinjam)/i.test(
      lower
    ) && !/^(tambah|beli|pengadaan)\s+aset/i.test(lower);

  if (isMaintenanceOrMutasi && existingAssets.length > 0) {
    const isMutasi = /(mutasi|pindah|pinjam|alih\s+tangan)/i.test(lower);
    const type: MaintenanceType = isMutasi
      ? 'Mutasi Lokasi/PIC'
      : /(perbaikan|perbaiki|rusak|ganti)/i.test(lower)
        ? 'Perbaikan'
        : 'Servis Berkala';

    // Match asset by code (AST-001) or keyword overlap
    let matchedAsset = existingAssets.find((a) =>
      lower.includes(a.code.toLowerCase())
    );
    if (!matchedAsset) {
      let bestScore = 0;
      for (const asset of existingAssets) {
        const tokens = asset.name
          .toLowerCase()
          .split(/\s+/)
          .filter((t) => t.length >= 3);
        const score = tokens.reduce(
          (acc, token) => (lower.includes(token) ? acc + 1 : acc),
          0
        );
        if (score > bestScore) {
          bestScore = score;
          matchedAsset = asset;
        }
      }
    }
    if (!matchedAsset) {
      matchedAsset = existingAssets[0];
    }

    const cost = parseIndonesianMoney(trimmed) ?? (isMutasi ? 0 : 750000);
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 30);

    const setAssetStatus: AssetStatus = isMutasi
      ? 'Dipinjam/Mutasi'
      : /(selesai|normal|baik)/i.test(lower)
        ? 'Aktif/Baik'
        : 'Maintenance';

    return {
      intent: 'maintenance',
      confidenceLabel: isMutasi
        ? 'Draf Mutasi Lokasi/PIC (Parser Lokal)'
        : 'Draf Log Maintenance (Parser Lokal)',
      rawPrompt: trimmed,
      maintenanceDraft: {
        assetId: matchedAsset.id,
        type,
        date: todayISO,
        nextServiceDate: nextDate.toISOString().slice(0, 10),
        cost,
        vendorOrTechnician: isMutasi ? 'Internal GA' : 'Teknisi Mitra Resmi',
        toLocation: isMutasi ? extractLocation(trimmed) : matchedAsset.location,
        toPic: isMutasi ? extractPic(trimmed) : matchedAsset.pic,
        description: trimmed,
        setAssetStatus,
      },
    };
  }

  // Intent: New Asset
  const category = inferCategory(trimmed);
  const price = parseIndonesianMoney(trimmed) ?? 15000000;
  const lifeMatch = lower.match(/(?:umur(?:\s+ekonomis)?|masa\s+pakai)\s*(\d+)\s*(?:thn|tahun)/i);
  const usefulLifeYears = lifeMatch
    ? Math.max(1, Math.min(30, parseInt(lifeMatch[1], 10)))
    : defaultUsefulLife(category);

  const location = extractLocation(trimmed);
  const pic = extractPic(trimmed);
  const name = extractAssetName(trimmed);
  const serialMatch = trimmed.match(/(?:sn|serial(?:\s+number)?)\s*[:#-]?\s*([A-Z0-9-]{4,20})/i);
  const serialNumber = serialMatch
    ? serialMatch[1].toUpperCase()
    : `SN-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 899))}`;

  let condition: AssetCondition = 'Sangat Baik';
  let status: AssetStatus = 'Aktif/Baik';
  if (/bekas|second/i.test(lower)) condition = 'Baik';
  if (/perlu\s+perbaikan|servis/i.test(lower)) {
    condition = 'Perlu Perbaikan';
    status = 'Maintenance';
  }

  return {
    intent: 'asset',
    confidenceLabel: 'Draf Aset Tetap Baru (Parser Lokal)',
    rawPrompt: trimmed,
    assetDraft: {
      name,
      category,
      serialNumber,
      location,
      pic,
      purchaseDate: todayISO,
      purchasePrice: price,
      usefulLifeYears,
      condition,
      status,
      notes: `Dibuat cepat via AI Prompt Bar: "${trimmed}"`,
    },
  };
}
