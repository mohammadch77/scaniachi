'use client';

import React, { useState } from 'react';
import { AppIcon } from '@/components/icons';
import { API_BASE } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

export function OtpAuthModal() {
  const { authModalOpen, setAuthModalOpen, showToast } = useStore();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [devPreview, setDevPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message);
      setDevPreview(data.devOtpPreview ?? null);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ارسال کد تایید');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone, code, fullName: fullName || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message);
      showToast(`خوش آمدید، ${data.user.fullName}!`);
      setAuthModalOpen(false);
      setStep('phone');
      setCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'کد تایید نادرست است');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-scania-deep/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-hero border border-line bg-white p-6 shadow-float">
        <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
          <h2 className="text-lg font-black text-scania-navy">ورود یا ثبت‌نام در اسکانیاچی</h2>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-scania-ice hover:text-scania-navy"
            aria-label="بستن"
          >
            <AppIcon name="close" size={18} />
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-red-200 bg-scania-redSoft px-3 py-2 text-xs font-bold text-scania-red">
            {error}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink-soft">شماره موبایل</label>
              <input
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09153441442"
                className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-left text-sm font-bold outline-none focus:border-scania-blue focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-scania-blue py-3 text-sm font-extrabold text-white transition hover:bg-scania-blueHover disabled:opacity-60"
            >
              {loading ? 'در حال ارسال...' : 'ارسال کد تایید پیامکی (OTP)'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-3">
            {devPreview && (
              <div className="rounded-xl bg-scania-ice px-3 py-2 text-xs font-bold text-scania-blue">
                کد تست محیط توسعه: <span className="font-mono">{devPreview}</span>
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-bold text-ink-soft">کد ۶ رقمی ارسال‌شده</label>
              <input
                type="text"
                dir="ltr"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-center font-mono text-base font-bold tracking-widest outline-none focus:border-scania-blue focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-ink-soft">نام و نام خانوادگی (برای کاربران جدید)</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثلاً: رضا کاظمی"
                className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-scania-blue py-3 text-sm font-extrabold text-white transition hover:bg-scania-blueHover disabled:opacity-60"
            >
              {loading ? 'در حال بررسی...' : 'تایید و ورود به حساب'}
            </button>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="w-full text-center text-xs font-bold text-ink-muted hover:text-scania-blue"
            >
              ویرایش شماره موبایل
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
