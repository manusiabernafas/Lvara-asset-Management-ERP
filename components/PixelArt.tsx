'use client';

import React from 'react';

const MASCOT_PALETTE: Record<string, string> = {
  '.': 'transparent',
  O: '#0F172A', // pixel-outline-obsidian
  S: '#334155', // steel slate
  C: '#F1F5F9', // cloud slate
  W: '#FFFFFF', // highlight
  B: '#38BDF8', // accent sky
  G: '#10B981', // status good
  D: '#64748B', // muted slate
};

// 14x14 cute pixel-art asset vault & tag mascot framed in #0F172A
const VAULT_MASCOT_GRID = [
  '....OOOOOO....',
  '...OBBBBBBO...',
  '..OCCCCCCCCO..',
  '.OOCWWWWWWCOO.',
  '.OCSSSSSSSSCO.',
  '.OCSBSSSSBSCO.',
  '.OCSSSSSSSSCO.',
  '.OCSSBBBBSSCO.',
  '.OCSSBBBBSSCO.',
  '.OCSSSSSSSSCO.',
  '.OCSSGGGGSSCO.',
  '.OCCCCCCCCCCO.',
  '..OOOOOOOOOO..',
  '...OO....OO...',
];

export function PixelVaultMascot({ size = 56 }: { size?: number }) {
  const cols = VAULT_MASCOT_GRID[0].length;
  const rows = VAULT_MASCOT_GRID.length;
  const cell = size / cols;

  return (
    <div
      className="pixelated inline-grid select-none"
      style={{
        width: size,
        height: Math.round(cell * rows),
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
      }}
      aria-hidden="true"
    >
      {VAULT_MASCOT_GRID.flatMap((row, rIdx) =>
        row.split('').map((ch, cIdx) => (
          <span
            key={`${rIdx}-${cIdx}`}
            style={{ backgroundColor: MASCOT_PALETTE[ch] || 'transparent' }}
          />
        ))
      )}
    </div>
  );
}

const FEATURE_GRIDS: Record<'aset' | 'analitik' | 'laporan', string[]> = {
  aset: [
    'OOOOOOOOOO',
    'OCCCCCCCCO',
    'OCBBBBBBCO',
    'OCCCCCCCCO',
    'OCSSCCSSCO',
    'OCSSCCSSCO',
    'OCCCCCCCCO',
    'OCGGGGSSCO',
    'OCCCCCCCCO',
    'OOOOOOOOOO',
  ],
  analitik: [
    'OOOOOOOOOO',
    'OCCCCCCCCO',
    'OCCCCCCBBO',
    'OCCCCCBBCO',
    'OCCSSBBBCO',
    'OCCSSBBBCO',
    'OCSSSBBBCO',
    'OCGGGGGGCO',
    'OCCCCCCCCO',
    'OOOOOOOOOO',
  ],
  laporan: [
    'OOOOOOOOOO',
    'OCCCCCCOOO',
    'OCBBBBOCOO',
    'OCCCCCCOOO',
    'OCSSSSSSCO',
    'OCCCCCCCCO',
    'OCSSSSSSCO',
    'OCGGGGSSCO',
    'OCCCCCCCCO',
    'OOOOOOOOOO',
  ],
};

export function PixelFeatureIcon({ variant }: { variant: 'aset' | 'analitik' | 'laporan' }) {
  const grid = FEATURE_GRIDS[variant];
  return (
    <div
      className="pixelated grid h-10 w-10 shrink-0 border-2 border-[#0F172A] bg-white p-0.5"
      style={{ gridTemplateColumns: 'repeat(10, 1fr)' }}
      aria-hidden="true"
    >
      {grid.flatMap((row, rIdx) =>
        row.split('').map((ch, cIdx) => (
          <span
            key={`${rIdx}-${cIdx}`}
            style={{ backgroundColor: MASCOT_PALETTE[ch] || 'transparent' }}
          />
        ))
      )}
    </div>
  );
}

const CLOUD_GRID = [
  '...OOOOOO...',
  '..OCCCCCCOO.',
  '.OCWWWWWWCCO',
  'OCBBBBBBBBCO',
  'OOOOOOOOOOOO',
];

export function PixelCloud({ className = '' }: { className?: string }) {
  return (
    <div
      className={`pixelated inline-grid select-none ${className}`}
      style={{
        width: 48,
        height: 20,
        gridTemplateColumns: 'repeat(12, 1fr)',
      }}
      aria-hidden="true"
    >
      {CLOUD_GRID.flatMap((row, rIdx) =>
        row.split('').map((ch, cIdx) => (
          <span
            key={`${rIdx}-${cIdx}`}
            style={{ backgroundColor: MASCOT_PALETTE[ch] || 'transparent' }}
          />
        ))
      )}
    </div>
  );
}

export function SteppedPixelDivider() {
  // 2-row stepped pixel staircase transitioning #F8FAFC -> #38BDF8 accent -> #334155
  const patternTop = [0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0];
  const patternBottom = [1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1];

  return (
    <div className="w-full overflow-hidden select-none" aria-hidden="true">
      {/* Pixel hill silhouette strip */}
      <div className="mx-auto flex max-w-6xl items-end justify-between px-6">
        <div className="flex items-end">
          <div className="h-3 w-6 bg-[#38BDF8]/40 border-t-2 border-l-2 border-[#0F172A]" />
          <div className="h-5 w-8 bg-[#38BDF8]/60 border-t-2 border-x-2 border-[#0F172A]" />
          <div className="h-2 w-6 bg-[#38BDF8]/40 border-t-2 border-r-2 border-[#0F172A]" />
        </div>
        <div className="hidden sm:flex items-end">
          <div className="h-2 w-5 bg-[#38BDF8]/40 border-t-2 border-l-2 border-[#0F172A]" />
          <div className="h-4 w-10 bg-[#38BDF8]/60 border-t-2 border-x-2 border-[#0F172A]" />
          <div className="h-3 w-5 bg-[#38BDF8]/40 border-t-2 border-r-2 border-[#0F172A]" />
        </div>
      </div>

      {/* Stepped pixel border */}
      <div
        className="grid w-full"
        style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
      >
        {patternTop.map((filled, idx) => (
          <div
            key={`top-${idx}`}
            className={`h-2.5 ${filled ? 'bg-[#334155]' : 'bg-transparent'}`}
          />
        ))}
        {patternBottom.map((filled, idx) => (
          <div
            key={`bot-${idx}`}
            className={`h-2.5 ${filled ? 'bg-[#334155]' : 'bg-[#38BDF8]/30'}`}
          />
        ))}
      </div>
    </div>
  );
}
