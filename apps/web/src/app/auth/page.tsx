'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppIcon } from '@/components/icons';
import { API_BASE } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

type AuthMode = 'otp' | 'password' | 'register';

export default function AuthPage() {
  const router = useRouter();
  const { isEn, showToast, refreshUser } = useStore();
  const [mode, setMode] = useState<AuthMode>('otp');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [code, setCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'خطا در ارسال کد');
      setOtpSent(true);
      if (data.devOtpPreview) setDevCode(data.devOtpPreview);
      showToast(isEn ? 'Verification code sent!' : 'کد تایید به شماره موبایل شما ارسال شد.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ارسال کد');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone, code, fullName: fullName || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'کد نامعتبر است');
      await refreshUser();
      showToast(isEn ? 'Welcome to ScaniaChi!' : 'با موفقیت وارد حساب کاربری شدید.');
      router.push('/account');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'کد تایید نادرست است');
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'اطلاعات ورود نادرست است');
      await refreshUser();
      showToast(isEn ? 'Logged in successfully!' : 'ورود با موفقیت انجام شد.');
      router.push(data.user?.role === 'ADMIN' ? '/admin' : '/account');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ورود');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-14">
      <div className="grid grid-cols-1 overflow-hidden rounded-hero border border-line bg-white shadow-card md:grid-cols-12">
        {/* Brand Side Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-b from-scania-deep via-scania-navy to-scania-blue p-7 text-white md:col-span-5">
          <div>
            <div className="mb-5 inline-block rounded-2xl bg-white p-2.5 shadow-soft">
              <img src="/images/brand/logo-wordmark.jpg" alt="ScaniaChi" className="h-9 w-auto object-contain" />
            </div>
            <h1 className="mb-3 text-xl font-black leading-snug">
              {isEn ? 'Sign in or Create Your ScaniaChi Account' : 'ورود و عضویت در سامانه‌ی اسکانیاچی'}
            </h1>
            <p className="text-xs leading-7 text-blue-100">
              {isEn
                ? 'Track orders, manage wallet balance, view partner wholesale pricing, and submit part inquiries.'
                : 'با ورود به حساب کاربری می‌توانید سفارش‌های خود را پیگیری کنید، از کیف پول استفاده نمایید و در پنل همکاری در فروش عضو شوید.'}
            </p>
          </div>

          <div className="mt-8 space-y-2.5 border-t border-white/15 pt-5 text-xs text-blue-100">
            <div className="flex items-center gap-2">
              <AppIcon name="shield" size={16} className="text-scania-sky" />
              <span>{isEn ? 'Secure OTP & Password Authentication' : 'احراز هویت امن با رمز یک‌بارمصرف و رمز عبور'}</span>
            </div>
            <div className="flex items-center gap-2">
              <AppIcon name="truck" size={16} className="text-scania-sky" />
              <span>{isEn ? 'Fast Order & Dispatch Tracking' : 'پیگیری لحظه‌ای وضعیت سفارش و بارنامه'}</span>
            </div>
            <div className="flex items-center gap-2">
              <AppIcon name="user" size={16} className="text-scania-sky" />
              <span>{isEn ? 'Dedicated Cooperation Panel' : 'دسترسی به پنل اختصاصی همکاری در فروش'}</span>
            </div>
          </div>
        </div>

        {/* Interactive Auth Form */}
        <div className="p-6 sm:p-8 md:col-span-7">
          <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-full bg-surface-canvas p-1 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => { setMode('otp'); setOtpSent(false); }}
              className={`rounded-full py-2 transition ${mode === 'otp' ? 'bg-scania-blue text-white shadow-soft' : 'text-ink-soft'}`}
            >
              {isEn ? 'Quick OTP' : 'ورود با کد پیامکی'}
            </button>
            <button
              type="button"
              onClick={() => setMode('password')}
              className={`rounded-full py-2 transition ${mode === 'password' ? 'bg-scania-blue text-white shadow-soft' : 'text-ink-soft'}`}
            >
              {isEn ? 'Password' : 'ورود با رمز'}
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setOtpSent(false); }}
              className={`rounded-full py-2 transition ${mode === 'register' ? 'bg-scania-blue text-white shadow-soft' : 'text-ink-soft'}`}
            >
              {isEn ? 'Register' : 'ثبت‌نام سریع'}
            </button>
          </div>

          {mode === 'password' ? (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                  {isEn ? 'Mobile Number' : 'شماره موبایل'}
                </label>
                <input
                  dir="ltr"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09153441442"
                  className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                  {isEn ? 'Password' : 'رمز عبور'}
                </label>
                <input
                  dir="ltr"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-left text-sm outline-none focus:border-scania-blue focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
              >
                {loading ? (isEn ? 'Signing in...' : 'در حال ورود...') : (isEn ? 'Sign In' : 'ورود به حساب کاربری')}
              </button>
            </form>
          ) : !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                    {isEn ? 'Full Name / Workshop Name' : 'نام و نام خانوادگی (یا نام تعمیرگاه)'}
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isEn ? 'e.g. Reza Ahmadi' : 'مثلاً: رضا احمدی'}
                    className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-sm outline-none focus:border-scania-blue focus:bg-white"
                  />
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                  {isEn ? 'Mobile Number' : 'شماره موبایل'}
                </label>
                <input
                  dir="ltr"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
              >
                {loading ? (isEn ? 'Sending code...' : 'در حال ارسال کد...') : (isEn ? 'Send Verification Code' : 'دریافت کد تایید ۶ رقمی')}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {devCode && (
                <div className="rounded-xl border border-blue-200 bg-scania-ice p-3 text-xs font-bold text-scania-navy">
                  {isEn ? 'Test OTP Code: ' : 'کد تست آزمایشی: '}
                  <span className="font-mono text-scania-blue">{devCode}</span>
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                  {isEn ? '6-Digit Verification Code' : 'کد تایید ۶ رقمی ارسال‌شده'}
                </label>
                <input
                  dir="ltr"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-center font-mono text-lg tracking-widest outline-none focus:border-scania-blue focus:bg-white"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="rounded-full border border-line px-4 py-3 text-xs font-bold text-ink-soft"
                >
                  {isEn ? 'Edit Number' : 'تغییر شماره'}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-full bg-scania-blue py-3 text-sm font-black text-white shadow-soft"
                >
                  {loading ? (isEn ? 'Verifying...' : 'در حال بررسی...') : (isEn ? 'Verify & Continue' : 'تایید و ورود')}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-ink-muted">
            <span>{isEn ? 'Interested in Wholesale/Affiliate Cooperation?' : 'قصد همکاری در فروش دارید؟'}</span>
            <Link href="/cooperation" className="font-extrabold text-scania-blue hover:underline">
              {isEn ? 'Apply for Cooperation →' : 'مشاهده‌ی شرایط و فرم همکاری ←'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
