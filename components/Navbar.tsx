'use client';

import React, { useState } from 'react';
import {
  Download,
  LogIn,
  ShieldCheck,
  UserCheck,
  Wifi,
  WifiOff,
  X,
  RefreshCw,
} from 'lucide-react';
import { UserAccount, WorkspaceTab } from '@/lib/types';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

interface NavbarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  currentUser: UserAccount;
  onQuickSwitchRole: () => void;
  onOpenLogin: () => void;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: 'aset', label: 'Aset' },
  { id: 'analitik', label: 'Analitik' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'kop', label: 'Kop & Logo' },
  { id: 'admin', label: 'Admin & Audit' },
];

export default function Navbar({
  activeTab,
  onSelectTab,
  currentUser,
  onQuickSwitchRole,
  onOpenLogin,
}: NavbarProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowInstallGuide(true);
  };

  const isSuperAdmin = currentUser.role === 'super_admin';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#0F172A]/15 bg-[#F8FAFC]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-pixel text-xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            LvaraERPAssetM
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Navigasi Workspace"
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    const el = document.getElementById('workspace-tabs');
                    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#0F172A] font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#334155]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: PWA Status, Install, Role Switcher & Login */}
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] font-medium whitespace-nowrap shrink-0 ${
                isOnline
                  ? 'border-[#10B981]/30 bg-[#10B981]/10 text-[#065F46]'
                  : 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#92400E]'
              }`}
              title={
                isOnline
                  ? 'Terhubung & sinkron lokal otomatis'
                  : 'Mode offline aktif menggunakan data lokal'
              }
            >
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5 text-[#10B981]" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 text-[#F59E0B]" />
              )}
              {isOnline ? 'ONLINE' : 'OFFLINE READY'}
            </span>

            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#334155] bg-[#F1F5F9] px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-[#E2E8F0] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5 text-[#334155]" />
                <span className="hidden md:inline">Install Aplikasi (PWA)</span>
                <span className="md:hidden">Install PWA</span>
              </button>
            )}

            <button
              type="button"
              onClick={onQuickSwitchRole}
              title="Klik untuk ganti cepat antara Admin & Super Admin"
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                isSuperAdmin
                  ? 'border-[#0F172A] bg-[#334155] text-white hover:bg-[#1E293B]'
                  : 'border-[#334155]/40 bg-white text-[#0F172A] hover:bg-[#F1F5F9]'
              }`}
            >
              {isSuperAdmin ? (
                <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
              ) : (
                <UserCheck className="h-3.5 w-3.5 text-[#334155]" />
              )}
              <span>{isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN'}</span>
              <RefreshCw className="h-3 w-3 opacity-70" />
            </button>

            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#334155] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1E293B] whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Login</span>
            </button>
          </div>
        </div>
      </header>

      {/* Install Guide Modal (for iOS Safari or when browser prompt is deferred) */}
      {showInstallGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border-2 border-[#0F172A] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-pixel text-xl font-bold text-[#0F172A]">
                  Install Aplikasi LvaraERPAssetM
                </h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Pasang aplikasi ke layar utama perangkat untuk akses offline cepat.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                aria-label="Tutup panduan instalasi"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-4 text-sm text-[#0F172A]">
              {isIOS ? (
                <>
                  <p className="font-semibold">Panduan iPhone / iPad (Safari):</p>
                  <ol className="list-decimal space-y-1.5 pl-4 text-[#475569]">
                    <li>
                      Ketuk ikon <strong>Bagikan (Share)</strong> pada bilah Safari.
                    </li>
                    <li>
                      Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama</strong> (Add to Home Screen).
                    </li>
                    <li>
                      Ketuk <strong>Tambah</strong> di sudut kanan atas.
                    </li>
                  </ol>
                </>
              ) : (
                <>
                  <p className="font-semibold">Panduan Android & Desktop (Chrome / Edge):</p>
                  <ol className="list-decimal space-y-1.5 pl-4 text-[#475569]">
                    <li>
                      Klik ikon <strong>Install / Layar Utama</strong> di bilah alamat browser (kanan URL) atau menu tiga titik.
                    </li>
                    <li>
                      Pilih <strong>Install LvaraERPAssetM</strong> untuk menjalankan dalam mode standalone offline-ready.
                    </li>
                  </ol>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="mt-5 w-full rounded-lg bg-[#334155] py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E293B]"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
