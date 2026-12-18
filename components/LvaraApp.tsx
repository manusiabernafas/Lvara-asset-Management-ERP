'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Layers,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Asset,
  AssetStatus,
  AuditAction,
  AuditLogEntry,
  KopSuratConfig,
  MaintenanceLog,
  MaintenanceType,
  ParsedPromptDraft,
  UserAccount,
  WorkspaceTab,
} from '@/lib/types';
import {
  DEFAULT_ASSETS,
  DEFAULT_AUDIT_LOGS,
  DEFAULT_KOP_CONFIG,
  DEFAULT_MAINTENANCE_LOGS,
  DEFAULT_USERS,
} from '@/lib/demo-data';
import { DEFAULT_REFERENCE_DATE } from '@/lib/depreciation';
import { exportAssetsToExcel, exportAssetsToPDF } from '@/lib/export-reports';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import LoginModal from './LoginModal';
import AssetMasterTab from './AssetMasterTab';
import AnalyticsDashboardTab from './AnalyticsDashboardTab';
import MaintenanceMutasiTab from './MaintenanceMutasiTab';
import KopLogoTab from './KopLogoTab';
import AdminAuditTab from './AdminAuditTab';

const STORAGE_KEYS = {
  assets: 'lvara_erp_assets_v1',
  maintenance: 'lvara_erp_maintenance_v1',
  kop: 'lvara_erp_kop_v1',
  users: 'lvara_erp_users_v1',
  audit: 'lvara_erp_audit_v1',
  currentUserId: 'lvara_erp_current_user_id_v1',
};

const TABS: { id: WorkspaceTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'aset', label: 'Master Aset', shortLabel: 'Aset', icon: Layers },
  { id: 'analitik', label: 'Analitik', shortLabel: 'Analitik', icon: BarChart3 },
  { id: 'maintenance', label: 'Maintenance & Mutasi', shortLabel: 'Servis', icon: Wrench },
  { id: 'kop', label: 'Kop & Logo', shortLabel: 'Kop', icon: Building2 },
  { id: 'admin', label: 'Admin & Audit', shortLabel: 'Admin', icon: ShieldAlert },
];

export default function LvaraApp() {
  const [hasHydrated, setHasHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('aset');
  const [loginOpen, setLoginOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [preselectedAssetForLog, setPreselectedAssetForLog] = useState<Asset | null>(null);

  const [assets, setAssets] = useState<Asset[]>(DEFAULT_ASSETS);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>(
    DEFAULT_MAINTENANCE_LOGS
  );
  const [kop, setKop] = useState<KopSuratConfig>(DEFAULT_KOP_CONFIG);
  const [users, setUsers] = useState<UserAccount[]>(DEFAULT_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(DEFAULT_AUDIT_LOGS);
  const [currentUserId, setCurrentUserId] = useState<string>(DEFAULT_USERS[1].id);

  const [kopResetKey, setKopResetKey] = useState(0);
  const [mntTriggerKey, setMntTriggerKey] = useState(0);
  const [referenceDate, setReferenceDate] = useState<Date>(DEFAULT_REFERENCE_DATE);

  // Hydrate safely from localStorage on mount without synchronous setState in effect body
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setReferenceDate(new Date());
      try {
        const savedAssets = localStorage.getItem(STORAGE_KEYS.assets);
        const savedMnt = localStorage.getItem(STORAGE_KEYS.maintenance);
        const savedKop = localStorage.getItem(STORAGE_KEYS.kop);
        const savedUsers = localStorage.getItem(STORAGE_KEYS.users);
        const savedAudit = localStorage.getItem(STORAGE_KEYS.audit);
        const savedUid = localStorage.getItem(STORAGE_KEYS.currentUserId);

        if (savedAssets) setAssets(JSON.parse(savedAssets));
        if (savedMnt) setMaintenanceLogs(JSON.parse(savedMnt));
        if (savedKop) {
          setKop(JSON.parse(savedKop));
          setKopResetKey((k) => k + 1);
        }
        if (savedUsers) setUsers(JSON.parse(savedUsers));
        if (savedAudit) setAuditLogs(JSON.parse(savedAudit));
        if (savedUid) setCurrentUserId(savedUid);
      } catch {
        // Fallback safely to defaults if localStorage is corrupted or unavailable
      } finally {
        setHasHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Auto-persist to localStorage after hydration
  useEffect(() => {
    if (!hasHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.assets, JSON.stringify(assets));
      localStorage.setItem(STORAGE_KEYS.maintenance, JSON.stringify(maintenanceLogs));
      localStorage.setItem(STORAGE_KEYS.kop, JSON.stringify(kop));
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
      localStorage.setItem(STORAGE_KEYS.audit, JSON.stringify(auditLogs));
      localStorage.setItem(STORAGE_KEYS.currentUserId, currentUserId);
    } catch {
      // Ignore quota exceeded safely
    }
  }, [hasHydrated, assets, maintenanceLogs, kop, users, auditLogs, currentUserId]);

  const currentUser =
    users.find((u) => u.id === currentUserId) || users[0] || DEFAULT_USERS[0];

  const notify = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const appendAudit = useCallback(
    (action: AuditAction, target: string, details: string, actor = currentUser) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        actorName: actor.name,
        actorEmail: actor.email,
        actorRole: actor.role,
        action,
        target,
        details,
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 120));
    },
    [currentUser]
  );

  const generateNextAssetCode = useCallback(
    (list: Asset[]) => {
      let maxNum = 0;
      for (const a of list) {
        const m = a.code.match(/(\d+)$/);
        if (m) {
          const num = parseInt(m[1], 10);
          if (num > maxNum) maxNum = num;
        }
      }
      return `AST-${String(maxNum + 1).padStart(3, '0')}`;
    },
    []
  );

  const handleCreateAsset = (data: Omit<Asset, 'id' | 'code' | 'updatedAt'>) => {
    const code = generateNextAssetCode(assets);
    const created: Asset = {
      ...data,
      id: `ast-${Date.now()}`,
      code,
      updatedAt: new Date().toISOString(),
    };
    setAssets((prev) => [created, ...prev]);
    appendAudit('CREATE', `${created.code} (${created.name})`, `Menambahkan aset baru senilai Rp ${created.purchasePrice.toLocaleString('id-ID')}.`);
    notify(`Aset ${created.code} — ${created.name} berhasil ditambahkan.`);
  };

  const handleUpdateAsset = (updated: Asset) => {
    setAssets((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    appendAudit('UPDATE', `${updated.code} (${updated.name})`, `Memperbarui data atau status aset menjadi ${updated.status}.`);
    notify(`Perubahan pada ${updated.code} telah disimpan.`);
  };

  const handleDeleteAsset = (assetId: string) => {
    if (currentUser.role !== 'super_admin') {
      notify('Akses ditolak: Hanya Super Admin yang dapat menghapus aset.');
      return;
    }
    const target = assets.find((a) => a.id === assetId);
    if (!target) return;
    setAssets((prev) => prev.filter((a) => a.id !== assetId));
    appendAudit('DELETE', `${target.code} (${target.name})`, 'Menghapus aset secara permanen dari master inventaris.');
    notify(`Aset ${target.code} dihapus permanen.`);
  };

  const handleAddMaintenanceLog = (payload: {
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
  }) => {
    const target = assets.find((a) => a.id === payload.assetId);
    if (!target) return;

    const newLog: MaintenanceLog = {
      id: `mnt-${Date.now()}`,
      assetId: target.id,
      assetCode: target.code,
      assetName: target.name,
      type: payload.type,
      date: payload.date,
      nextServiceDate: payload.nextServiceDate,
      cost: payload.cost,
      vendorOrTechnician: payload.vendorOrTechnician,
      fromLocation: payload.type === 'Mutasi Lokasi/PIC' ? target.location : undefined,
      toLocation: payload.toLocation,
      fromPic: payload.type === 'Mutasi Lokasi/PIC' ? target.pic : undefined,
      toPic: payload.toPic,
      description: payload.description,
      createdBy: currentUser.name,
    };

    setMaintenanceLogs((prev) => [newLog, ...prev]);

    setAssets((prev) =>
      prev.map((a) => {
        if (a.id !== target.id) return a;
        return {
          ...a,
          location: payload.toLocation || a.location,
          pic: payload.toPic || a.pic,
          status: payload.setAssetStatus,
          updatedAt: new Date().toISOString(),
        };
      })
    );

    appendAudit(
      payload.type === 'Mutasi Lokasi/PIC' ? 'MUTASI' : 'MAINTENANCE',
      `${target.code} (${target.name})`,
      `${payload.type}: ${payload.description}`
    );
    notify(`${payload.type} untuk ${target.code} berhasil dicatat.`);
  };

  const handleCommitAssetDraft = (
    draft: NonNullable<ParsedPromptDraft['assetDraft']>
  ) => {
    handleCreateAsset(draft);
    setActiveTab('aset');
    document.getElementById('workspace-tabs')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCommitMaintenanceDraft = (
    draft: NonNullable<ParsedPromptDraft['maintenanceDraft']>
  ) => {
    handleAddMaintenanceLog(draft);
    setActiveTab('maintenance');
    document.getElementById('workspace-tabs')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSaveKop = (nextKop: KopSuratConfig) => {
    if (currentUser.role !== 'super_admin') return;
    setKop(nextKop);
    appendAudit('CONFIG', 'Kop & Logo Laporan', `Memperbarui profil kop untuk ${nextKop.companyName}.`);
    notify('Konfigurasi Kop & Logo Laporan berhasil disimpan.');
  };

  const handleAddUser = (userData: Omit<UserAccount, 'id'>) => {
    if (currentUser.role !== 'super_admin') return;
    const newUser: UserAccount = { ...userData, id: `usr-${Date.now()}` };
    setUsers((prev) => [...prev, newUser]);
    appendAudit('USER', newUser.email, `Menambahkan pengguna ${newUser.name} (${newUser.role}).`);
    notify(`Pengguna ${newUser.name} berhasil ditambahkan.`);
  };

  const handleToggleUserActive = (userId: string) => {
    if (currentUser.role !== 'super_admin') return;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u))
    );
    const target = users.find((u) => u.id === userId);
    if (target) {
      appendAudit(
        'USER',
        target.email,
        `${target.active ? 'Menonaktifkan' : 'Mengaktifkan'} akses akun.`
      );
    }
  };

  const handleResetDemoData = () => {
    if (currentUser.role !== 'super_admin') return;
    setAssets(DEFAULT_ASSETS);
    setMaintenanceLogs(DEFAULT_MAINTENANCE_LOGS);
    setKop(DEFAULT_KOP_CONFIG);
    setKopResetKey((k) => k + 1);
    setUsers(DEFAULT_USERS);
    setAuditLogs([
      {
        id: `aud-reset-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actorName: currentUser.name,
        actorEmail: currentUser.email,
        actorRole: currentUser.role,
        action: 'RESET',
        target: 'Seluruh Data Demo',
        details: 'Mengembalikan seluruh dataset ke kondisi awal PT Lvara Teknologi Nusantara.',
      },
      ...DEFAULT_AUDIT_LOGS,
    ]);
    notify('Seluruh data berhasil direset ke dataset demo awal.');
  };

  const handleQuickSwitchRole = () => {
    const targetRole = currentUser.role === 'super_admin' ? 'admin' : 'super_admin';
    const candidate = users.find((u) => u.role === targetRole && u.active);
    if (candidate) {
      setCurrentUserId(candidate.id);
      notify(
        `Berhasil beralih ke ${candidate.name} (${
          candidate.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'
        }).`
      );
    }
  };

  const handleExportExcel = () => {
    const filename = exportAssetsToExcel({
      assets,
      maintenanceLogs,
      kop,
      auditLogs,
      currentUser,
    });
    appendAudit('EXPORT', filename, 'Mengunduh laporan Excel (.xlsx) dengan Kop Resmi.');
    notify(`File ${filename} berhasil diunduh.`);
  };

  const handleExportPDF = () => {
    const filename = exportAssetsToPDF({
      assets,
      maintenanceLogs,
      kop,
      auditLogs,
      currentUser,
    });
    appendAudit('EXPORT', filename, 'Mengunduh laporan PDF (.pdf) dengan Custom Kop & Logo.');
    notify(`File ${filename} berhasil diunduh.`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 lg:pb-12">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={currentUser}
        onQuickSwitchRole={handleQuickSwitchRole}
        onOpenLogin={() => setLoginOpen(true)}
      />

      <main>
        <HeroSection
          assets={assets}
          onCommitAssetDraft={handleCommitAssetDraft}
          onCommitMaintenanceDraft={handleCommitMaintenanceDraft}
          onNavigateTab={setActiveTab}
        />

        {/* Workspace Section */}
        <section
          id="workspace-tabs"
          className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6"
        >
          {/* Desktop & Tablet Tab Switcher */}
          <div className="mb-6 flex flex-col gap-3 border-b border-[#CBD5E1] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
                      active
                        ? 'bg-[#334155] text-white shadow-xs'
                        : 'border border-[#CBD5E1] bg-white text-[#475569] hover:border-[#334155] hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-[#475569]">
              Aktif sebagai:{' '}
              <strong className="text-[#0F172A]">{currentUser.name}</strong> (
              {currentUser.role === 'super_admin' ? 'Super Admin' : 'Admin Aset'})
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              {activeTab === 'aset' && (
                <AssetMasterTab
                  assets={assets}
                  currentUser={currentUser}
                  referenceDate={referenceDate}
                  onCreateAsset={handleCreateAsset}
                  onUpdateAsset={handleUpdateAsset}
                  onDeleteAsset={handleDeleteAsset}
                  onQuickMutateOrService={(asset) => {
                    setPreselectedAssetForLog(asset);
                    setMntTriggerKey((k) => k + 1);
                    setActiveTab('maintenance');
                  }}
                  onExportExcel={handleExportExcel}
                  onExportPDF={handleExportPDF}
                />
              )}

              {activeTab === 'analitik' && (
                <AnalyticsDashboardTab
                  assets={assets}
                  maintenanceLogs={maintenanceLogs}
                  referenceDate={referenceDate}
                  onExportExcel={handleExportExcel}
                  onExportPDF={handleExportPDF}
                />
              )}

              {activeTab === 'maintenance' && (
                <MaintenanceMutasiTab
                  key={mntTriggerKey}
                  assets={assets}
                  logs={maintenanceLogs}
                  preselectedAsset={preselectedAssetForLog}
                  onClearPreselected={() => setPreselectedAssetForLog(null)}
                  onAddLog={handleAddMaintenanceLog}
                />
              )}

              {activeTab === 'kop' && (
                <KopLogoTab
                  key={kopResetKey}
                  kop={kop}
                  currentUser={currentUser}
                  todayISO={referenceDate.toISOString().slice(0, 10)}
                  onSaveKop={handleSaveKop}
                  onExportExcel={handleExportExcel}
                  onExportPDF={handleExportPDF}
                />
              )}

              {activeTab === 'admin' && (
                <AdminAuditTab
                  currentUser={currentUser}
                  users={users}
                  assets={assets}
                  auditLogs={auditLogs}
                  onAddUser={handleAddUser}
                  onToggleUserActive={handleToggleUserActive}
                  onApproveDisposeAsset={handleDeleteAsset}
                  onResetDemoData={handleResetDemoData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#CBD5E1] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#475569] sm:flex-row sm:px-6">
          <span className="font-pixel text-sm font-bold text-[#0F172A]">
            LvaraERPAssetM
          </span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span>
              ERP Manajemen Aset Tetap · Offline-First PWA · Penyusutan Garis Lurus (0%)
            </span>
            <Link
              href="/tampilan-asset"
              className="font-semibold text-[#334155] underline underline-offset-4 hover:text-[#0F172A]"
            >
              Galeri Tampilan Asset &amp; Logo
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (Thumb Ergonomics, <= 15% total sticky height) */}
      <nav
        aria-label="Navigasi Mobile"
        className="fixed right-0 bottom-0 left-0 z-40 grid h-14 grid-cols-5 border-t border-[#CBD5E1] bg-white/95 backdrop-blur-md lg:hidden"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                document
                  .getElementById('workspace-tabs')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
                active ? 'text-[#0F172A]' : 'text-[#64748B]'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-[#334155]' : ''}`} />
              <span>{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed right-4 bottom-18 z-50 flex items-center gap-2 rounded-lg border border-[#0F172A] bg-[#334155] px-4 py-2.5 text-xs font-semibold text-white shadow-lg lg:bottom-5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38BDF8]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Login Modal */}
      <LoginModal
        isOpen={loginOpen}
        users={users}
        currentUser={currentUser}
        onClose={() => setLoginOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUserId(user.id);
          notify(
            `Selamat datang, ${user.name} (${
              user.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'
            }).`
          );
        }}
      />
    </div>
  );
}
