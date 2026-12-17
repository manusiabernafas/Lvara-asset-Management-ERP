import { Asset, DepreciationMetrics } from './types';

/**
 * Straight-line depreciation with 0% salvage value (full depreciation to Rp 0).
 */
export function calculateDepreciation(
  asset: Pick<Asset, 'purchaseDate' | 'purchasePrice' | 'usefulLifeYears'>,
  referenceDate: Date = new Date()
): DepreciationMetrics {
  const price = Math.max(0, Number(asset.purchasePrice) || 0);
  const life = Math.max(1, Number(asset.usefulLifeYears) || 1);
  const annualDepreciation = price / life;
  const monthlyDepreciation = annualDepreciation / 12;

  const purchase = new Date(`${asset.purchaseDate}T00:00:00`);
  const validPurchase = Number.isNaN(purchase.getTime()) ? referenceDate : purchase;
  const diffMs = Math.max(0, referenceDate.getTime() - validPurchase.getTime());
  const rawElapsedYears = diffMs / (1000 * 60 * 60 * 24 * 365.25);
  const elapsedYears = Math.min(life, Math.max(0, rawElapsedYears));

  const accumulatedDepreciation = Math.min(price, Math.round(annualDepreciation * elapsedYears));
  const bookValue = Math.max(0, Math.round(price - accumulatedDepreciation));
  const depreciationPercent = price > 0 ? Math.min(100, Math.round((accumulatedDepreciation / price) * 100)) : 0;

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
  baseYear: number = new Date().getFullYear()
): { year: number; totalBookValue: number; totalAccumulated: number }[] {
  const activeAssets = assets.filter((a) => a.status !== 'Rusak/Disposed');
  const series: { year: number; totalBookValue: number; totalAccumulated: number }[] = [];

  for (let offset = 0; offset <= yearsAhead; offset++) {
    const targetYear = baseYear + offset;
    const refDate = new Date(targetYear, 11, 31);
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
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(rounded);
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
  const date = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
