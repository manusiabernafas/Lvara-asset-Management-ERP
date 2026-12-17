'use client';

import React, { useState } from 'react';
import { KeyRound, ShieldCheck, UserCheck, X } from 'lucide-react';
import { UserAccount } from '@/lib/types';

interface LoginModalProps {
  isOpen: boolean;
  users: UserAccount[];
  currentUser: UserAccount;
  onClose: () => void;
  onLoginSuccess: (user: UserAccount) => void;
}

export default function LoginModal({
  isOpen,
  users,
  currentUser,
  onClose,
  onLoginSuccess,
}: LoginModalProps) {
  const [email, setEmail] = useState(currentUser.email);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.pin === pin.trim()
    );
    if (!matched) {
      setError('Email atau PIN tidak cocok. Gunakan akun demo di bawah.');
      return;
    }
    if (!matched.active) {
      setError('Akun ini sedang dinonaktifkan oleh Super Admin.');
      return;
    }
    setError('');
    setPin('');
    onLoginSuccess(matched);
    onClose();
  };

  const handleDemoFill = (demoEmail: string, demoPin: string) => {
    setEmail(demoEmail);
    setPin(demoPin);
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-xl border-2 border-[#0F172A] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-pixel text-2xl font-bold text-[#0F172A]">
              Masuk Akun ERP
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Pilih peran Admin Aset atau Super Admin untuk menguji hak akses.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            aria-label="Tutup modal login"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Demo Credential Presets */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleDemoFill('admin@lvaraerpassetm.id', '1111')}
            className="flex flex-col items-start rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] p-3 text-left transition hover:border-[#334155]"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
              <UserCheck className="h-3.5 w-3.5 text-[#334155]" />
              Admin Aset
            </span>
            <span className="mt-1 font-mono text-[11px] text-[#475569] break-all">
              admin@lvaraerpassetm.id
            </span>
            <span className="mt-0.5 font-mono text-[11px] font-semibold text-[#334155]">
              PIN: 1111
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleDemoFill('superadmin@lvaraerpassetm.id', '9999')}
            className="flex flex-col items-start rounded-lg border border-[#334155] bg-[#334155] p-3 text-left text-white transition hover:bg-[#1E293B]"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-bold">
              <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
              Super Admin
            </span>
            <span className="mt-1 font-mono text-[11px] text-slate-200 break-all">
              superadmin@lvaraerpassetm.id
            </span>
            <span className="mt-0.5 font-mono text-[11px] font-semibold text-[#38BDF8]">
              PIN: 9999
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A]">
              Email Pengguna
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@lvaraerpassetm.id"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#334155] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A]">
              PIN Akses
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#475569]" />
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN (misal 1111 atau 9999)"
                className="w-full rounded-lg border border-[#CBD5E1] py-2.5 pr-3 pl-9 font-mono text-sm text-[#0F172A] focus:border-[#334155] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs font-medium text-[#B91C1C]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F1F5F9]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#334155] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1E293B]"
            >
              Masuk Sekarang
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
