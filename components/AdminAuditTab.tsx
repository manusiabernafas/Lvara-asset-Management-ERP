'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Lock,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  Asset,
  AuditLogEntry,
  UserAccount,
  UserRole,
} from '@/lib/types';
import { formatTanggalID } from '@/lib/depreciation';

interface AdminAuditTabProps {
  currentUser: UserAccount;
  users: UserAccount[];
  assets: Asset[];
  auditLogs: AuditLogEntry[];
  onAddUser: (user: Omit<UserAccount, 'id'>) => void;
  onToggleUserActive: (userId: string) => void;
  onApproveDisposeAsset: (assetId: string) => void;
  onResetDemoData: () => void;
}

export default function AdminAuditTab({
  currentUser,
  users,
  assets,
  auditLogs,
  onAddUser,
  onToggleUserActive,
  onApproveDisposeAsset,
  onResetDemoData,
}: AdminAuditTabProps) {
  const isSuperAdmin = currentUser.role === 'super_admin';

  const [auditSearch, setAuditSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPin, setNewPin] = useState('3333');
  const [newRole, setNewRole] = useState<UserRole>('admin');
  const [newDept, setNewDept] = useState('Operasional');

  const disposedCandidates = useMemo(
    () =>
      assets.filter(
        (a) => a.status === 'Rusak/Disposed' || a.condition === 'Rusak Berat'
      ),
    [assets]
  );

  const filteredAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditLogs.filter((entry) => {
      const matchSearch =
        !q ||
        entry.actorName.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q);
      const matchAction = actionFilter === 'ALL' || entry.action === actionFilter;
      return matchSearch && matchAction;
    });
  }, [auditLogs, auditSearch, actionFilter]);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin || !newName.trim() || !newEmail.trim()) return;
    onAddUser({
      name: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      pin: newPin.trim() || '1234',
      role: newRole,
      department: newDept.trim() || 'Umum',
      active: true,
    });
    setNewName('');
    setNewEmail('');
    setNewPin('3333');
    setUserModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {!isSuperAdmin && (
        <div className="flex items-start gap-3 rounded-xl border border-[#F59E0B]/50 bg-[#F59E0B]/10 p-4 text-sm text-[#92400E]">
          <Lock className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">Akses Terbatas — Peran Admin Aset</p>
            <p className="mt-0.5 text-xs">
              Kelola pengguna, persetujuan penghapusan aset, Audit Log penuh, dan Reset Data Demo khusus untuk{' '}
              <strong>Super Admin</strong>. Gunakan tombol Role Switcher di Navbar jika ingin masuk sebagai Super Admin.
            </p>
          </div>
        </div>
      )}

      {/* Super Admin Governance Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* User Management */}
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <div>
              <h2 className="font-pixel text-xl font-bold text-[#0F172A]">
                Manajemen Pengguna (RBAC)
              </h2>
              <p className="text-xs text-[#475569]">
                Daftar akun Admin Aset & Super Admin yang dapat masuk ke sistem.
              </p>
            </div>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => setUserModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#334155] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah User
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {u.role === 'super_admin' ? (
                      <ShieldCheck className="h-4 w-4 text-[#334155]" />
                    ) : (
                      <UserCheck className="h-4 w-4 text-[#475569]" />
                    )}
                    <span className="text-sm font-bold text-[#0F172A]">{u.name}</span>
                    <span className="font-mono text-[11px] font-semibold text-[#334155]">
                      · {u.role === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-[#475569]">
                    {u.email} · {u.department} · PIN: {isSuperAdmin ? u.pin : '••••'}
                  </div>
                </div>

                {isSuperAdmin && (
                  <button
                    type="button"
                    disabled={u.id === currentUser.id}
                    onClick={() => onToggleUserActive(u.id)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
                      u.active
                        ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#047857] hover:bg-[#10B981]/20'
                        : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#B91C1C] hover:bg-[#EF4444]/20'
                    }`}
                  >
                    {u.active ? 'Aktif' : 'Nonaktif'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Disposal Queue + Reset Demo */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-[#CBD5E1] bg-white p-5">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Persetujuan Penghapusan / Disposal Aset
            </h3>
            <p className="mt-0.5 text-xs text-[#475569]">
              Aset berstatus Rusak/Disposed yang menunggu penghapusan permanen oleh Super Admin.
            </p>

            {disposedCandidates.length === 0 ? (
              <p className="mt-4 rounded-lg bg-[#F1F5F9] p-3 text-xs text-[#475569]">
                Tidak ada aset dalam antrean disposal saat ini.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {disposedCandidates.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5 p-3"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-[#0F172A]">
                        {item.code} — {item.name}
                      </div>
                      <div className="text-[11px] text-[#475569]">
                        {item.condition} · {item.location}
                      </div>
                    </div>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => onApproveDisposeAsset(item.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-[#EF4444] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#DC2626] whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Setujui Hapus
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#CBD5E1] bg-white p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Reset Data Demo</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  Mengembalikan daftar aset, log maintenance, kop surat, dan audit log ke data awal PT Lvara Teknologi Nusantara.
                </p>
                <button
                  type="button"
                  disabled={!isSuperAdmin}
                  onClick={() => setResetConfirmOpen(true)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#0F172A] bg-[#F1F5F9] px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#E2E8F0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Data Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Log Section */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white p-5">
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-pixel text-xl font-bold text-[#0F172A]">
              Audit Log Aktivitas Sistem
            </h2>
            <p className="text-xs text-[#475569]">
              Jejak kronologis seluruh perubahan aset, mutasi, kop laporan, dan ekspor dokumen.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Cari aktor atau target..."
                className="rounded-lg border border-[#CBD5E1] py-1.5 pr-3 pl-8 text-xs text-[#0F172A]"
              />
            </div>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#0F172A]"
            >
              <option value="ALL">Semua Aksi</option>
              <option value="CREATE">CREATE</option>
              <option value="UPDATE">UPDATE</option>
              <option value="DELETE">DELETE</option>
              <option value="MAINTENANCE">MAINTENANCE</option>
              <option value="MUTASI">MUTASI</option>
              <option value="CONFIG">CONFIG</option>
              <option value="EXPORT">EXPORT</option>
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#334155] text-white">
                <th className="px-3 py-2.5">Waktu</th>
                <th className="px-3 py-2.5">Pengguna</th>
                <th className="px-3 py-2.5">Aksi</th>
                <th className="px-3 py-2.5">Target</th>
                <th className="px-3 py-2.5">Detail Perubahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredAudit.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-3 py-2.5 font-mono text-[11px] text-[#475569] whitespace-nowrap">
                    {formatTanggalID(entry.timestamp)} ·{' '}
                    {new Date(entry.timestamp).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-semibold text-[#0F172A]">{entry.actorName}</div>
                    <div className="font-mono text-[10px] text-[#64748B]">
                      {entry.actorRole === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono font-bold text-[#334155]">
                    {entry.action}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-[#0F172A]">{entry.target}</td>
                  <td className="px-3 py-2.5 text-[#475569]">{entry.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {userModalOpen && isSuperAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border-2 border-[#0F172A] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="font-pixel text-xl font-bold text-[#0F172A]">
                Tambah Akun Pengguna Baru
              </h3>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="rounded-lg p-1 text-[#475569] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Role
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                  >
                    <option value="admin">Admin Aset</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    PIN Akses
                  </label>
                  <input
                    type="text"
                    required
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Departemen
                </label>
                <input
                  type="text"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#475569]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#334155] px-4 py-2 text-sm font-semibold text-white"
                >
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Demo Confirmation Modal */}
      {resetConfirmOpen && isSuperAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border-2 border-[#0F172A] bg-white p-6 shadow-xl">
            <h3 className="font-pixel text-xl font-bold text-[#0F172A]">
              Konfirmasi Reset Data Demo
            </h3>
            <p className="mt-2 text-sm text-[#475569]">
              Seluruh perubahan lokal akan dikembalikan ke data bawaan PT Lvara Teknologi Nusantara. Lanjutkan?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#475569]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setResetConfirmOpen(false);
                }}
                className="rounded-lg bg-[#334155] px-4 py-2 text-sm font-semibold text-white"
              >
                Ya, Reset Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
