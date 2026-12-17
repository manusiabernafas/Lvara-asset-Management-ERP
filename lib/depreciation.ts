import { Asset, DepreciationMetrics } from './types';

export const DEFAULT_REFERENCE_DATE = new Date('2026-12-17T00:00:00.000Z');

const BULAN_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function parseDateUTC(isoDate: string): number {
  const datePart = isoDate.slice(0, 10);
  const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const parsed = Date.parse(isoDate);
  return Number.isNaN(parsed) ? DEFAULT_REFERENCE_DATE.getTime() : parsed;
}

/**
 * Straight-line depreciation with 0% salvage value (full depreciation to Rp 0).
 */
export function calculateDepreciation(
  asset: Pick<Asset, 'purchaseDate' | 'purchasePrice' | 'usefulLifeYears'>,
  referenceDate: Date = DEFAULT_REFERENCE_DATE
): DepreciationMetrics {
  const price = Math.max(0, Number(asset.purchasePrice) || 0);
  const life = Math.max(1, Number(asset.usefulLifeYears) || 1);
  const annualDepreciation = price / life;
  const monthlyDepreciation = annualDepreciation / 12;

  const purchaseMs = parseDateUTC(asset.purchaseDate);
  const diffMs = Math.max(0, referenceDate.getTime() - purchaseMs);
  const rawElapsedYears = diffMs / (1000 * 60 * 60 * 24 * 365.25);
  const elapsedYears = Math.min(life, Math.max(0, rawElapsedYears));

  const accumulatedDepreciation = Math.min(price, Math.round(annualDepreciation * elapsedYears));
  const bookValue = Math.max(0, Math.round(price - accumulatedDepreciation));
  const depreciationPercent =
    price > 0 ? Math.min(100, Math.round((accumulatedDepreciation / price) * 100)) : 0;

  return {
    annualDepreciation: Math.round(annualDepreciation),
    monthlyDepreciation: Math.round(monthlyDepreciation),
    elapsedYears: Number(elapsedYears.toFixed(2)),
    accumulatedDepreciation,
    bookValue,
    depreciationPercent,
  };
}

export function buildDepreciationProjection(
  assets: Asset[],
  yearsAhead: number = 5,
  baseYear: number = DEFAULT_REFERENCE_DATE.getUTCFullYear()
): { year: number; totalBookValue: number; totalAccumulated: number }[] {
  const activeAssets = assets.filter((a) => a.status !== 'Rusak/Disposed');
  const series: { year: number; totalBookValue: number; totalAccumulated: number }[] = [];

  for (let offset = 0; offset <= yearsAhead; offset++) {
    const targetYear = baseYear + offset;
    const refDate = new Date(Date.UTC(targetYear, 11, 31));
    let totalBookValue = 0;
    let totalAccumulated = 0;

    for (const asset of activeAssets) {
      const metrics = calculateDepreciation(asset, refDate);
      totalBookValue += metrics.bookValue;
      totalAccumulated += metrics.accumulatedDepreciation;
    }

    series.push({
      year: targetYear,
      totalBookValue,
      totalAccumulated,
    });
  }

  return series;
}

export function formatRupiah(amount: number): string {
  const rounded = Math.round(Number(amount) || 0);
  const sign = rounded < 0 ? '-' : '';
  const absStr = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${absStr}`;
}

export function formatRupiahCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${(abs / 1_000).toFixed(0)} Rb`;
  }
  return `${sign}Rp ${abs}`;
}

export function formatTanggalID(isoDate: string): string {
  if (!isoDate) return '-';
  const datePart = isoDate.slice(0, 10);
  const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const year = match[1];
  const monthIdx = Math.max(0, Math.min(11, Number(match[2]) - 1));
  const day = match[3];
  return `${day} ${BULAN_ID[monthIdx]} ${year}`;
}

export function formatJamUTC(isoTimestamp: string): string {
  if (!isoTimestamp || isoTimestamp.length < 16) return '09:00';
  return isoTimestamp.slice(11, 16);
}
