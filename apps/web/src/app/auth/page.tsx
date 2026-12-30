'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppIcon } from '@/components/icons';
import { API_BASE } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

type AuthMode = 'otp' | 'password' | 'register' | 'forgot';

function OtpDigitBoxes({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  function handleChange(idx: number, raw: string) {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[idx] = '';
      onChange(next.join(''));
      return;
    }
    if (clean.length > 1) {
      const sliced = clean.slice(0, 6);
      onChange(sliced);
      refs.current[Math.min(5, sliced.length - 1)]?.focus();
      return;
    }
    const next = [...digits];
    next[idx] = clean[0];
    onChange(next.join(''));
    if (idx < 5) refs.current[idx + 1]?.focus();
  }

  function handleKeyDown(idx: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length >= 4) {
      e.preventDefault();
      onChange(pasted);
      refs.current[Math.min(5, pasted.length - 1)]?.focus();
    }
  }

  return (
    <div dir="ltr" className="grid grid-cols-6 gap-2 sm:gap-2.5">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          value={d}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className="h-12 w-full rounded-xl border-2 border-line bg-surface-canvas text-center font-mono text-lg font-black text-scania-navy outline-none transition focus:border-scania-blue focus:bg-white focus:ring-4 focus:ring-scania-blue/10 sm:h-13"
        />
      ))}
    </div>
  );
}

export default function AuthPage() {
  const router = useRouter();
  const { isEn, showToast, refreshUser } = useStore();
  const [mode, setMode] = useState<AuthMode>('otp');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [fullName, setFullName] = useState('');
  const [code, setCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendSec, setResendSec] = useState(0);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resendSec <= 0) return;
    const t = setInterval(() => setResendSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [resendSec]);

  function switchMode(next: AuthMode) {
    setMode(next);
    setOtpSent(false);
    setCode('');
    setInlineError(null);
    setDevCode(null);
  }

  function formatTimer(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  async function handleSendOtp(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setInlineError(null);
    setLoading(true);
    try {
      const purpose = mode === 'forgot' ? 'RESET_PASSWORD' : 'LOGIN';
      const res = await fetch(`${API_BASE}/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, purpose }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message[0] : data.message || 'خطا در ارسال کد تایید';
        throw new Error(msg);
      }
      setOtpSent(true);
      setCode('');
      setResendSec(data.resendAfterSeconds || 90);
      if (data.devOtpPreview) setDevCode(data.devOtpPreview);
      showToast(
        mode === 'forgot'
          ? 'کد بازیابی ۶ رقمی به شماره موبایل شما پیامک شد.'
          : isEn
            ? 'Verification code sent!'
            : 'کد تایید ۶ رقمی به شماره موبایل شما پیامک شد.',
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا در ارسال کد';
      setInlineError(msg);
      showToast(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setInlineError(null);
    if (code.length !== 6) {
      setInlineError('لطفاً کد تایید ۶ رقمی را کامل وارد کنید.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          phone,
          code,
          fullName: fullName.trim() || undefined,
          password: mode === 'register' && password.trim().length >= 6 ? password.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message[0] : data.message || 'کد نامعتبر است';
        throw new Error(msg);
      }
      await refreshUser();
      showToast(isEn ? 'Welcome to ScaniaChi!' : 'با موفقیت وارد حساب کاربری شدید.');
      router.push('/account');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'کد تایید نادرست است';
      setInlineError(msg);
      showToast(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setInlineError(null);
    if (code.length !== 6) {
      setInlineError('لطفاً کد بازیابی ۶ رقمی را کامل وارد کنید.');
      return;
    }
    if (password.trim().length < 6) {
      setInlineError('رمز عبور جدید باید حداقل ۶ کاراکتر باشد.');
      return;
    }
    if (password !== confirmPassword) {
      setInlineError('رمز عبور جدید و تکرار آن یکسان نیستند.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/password/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          phone,
          code,
          newPassword: password.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message[0] : data.message || 'بازیابی رمز عبور ناموفق بود';
        throw new Error(msg);
      }
      await refreshUser();
      showToast('رمز عبور شما با موفقیت تغییر یافت و وارد حساب شدید!');
      router.push('/account');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا در بازیابی رمز عبور';
      setInlineError(msg);
      showToast(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setInlineError(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message[0] : data.message || 'شماره موبایل یا رمز عبور نادرست است';
        throw new Error(msg);
      }
      await refreshUser();
      showToast(isEn ? 'Logged in successfully!' : 'ورود با موفقیت انجام شد.');
      router.push(data.user?.role === 'ADMIN' || data.user?.role === 'STAFF' ? '/admin' : '/account');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا در ورود';
      setInlineError(msg);
      showToast(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-14">
      <div className="grid grid-cols-1 overflow-hidden rounded-hero border border-line bg-white shadow-card md:grid-cols-12">
        {/* Brand Side Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-b from-scania-deep via-scania-navy to-scania-blue p-7 text-white md:col-span-5">
          <div className="relative z-10">
            <div className="mb-5 inline-block rounded-2xl bg-white p-2.5 shadow-soft">
              <img src="/images/brand/logo-wordmark.jpg" alt="ScaniaChi" className="h-9 w-auto object-contain" />
            </div>
            <h1 className="mb-3 text-xl font-black leading-snug">
              {mode === 'forgot'
                ? isEn
                  ? 'Reset Your Password'
                  : 'بازیابی امن رمز عبور اسکانیاچی'
                : mode === 'register'
                  ? isEn
                    ? 'Create Your ScaniaChi Account'
                    : 'عضویت سریع در سامانه‌ی اسکانیاچی'
                  : isEn
                    ? 'Sign in to ScaniaChi'
                    : 'ورود و عضویت در سامانه‌ی اسکانیاچی'}
            </h1>
            <p className="text-xs leading-7 text-blue-100">
              {isEn
                ? 'Fast SMS OTP sign-in, password access, instant password recovery, order tracking, wallet management & partner pricing.'
                : 'ورود سریع با کد پیامکی، ورود با رمز عبور، بازیابی آنی رمز، پیگیری لحظه‌ای سفارش‌ها، شارژ کیف پول و دسترسی به پنل همکاری در فروش.'}
            </p>
          </div>

          <div className="relative z-10 mt-8 space-y-2.5 border-t border-white/15 pt-5 text-xs text-blue-100">
            <div className="flex items-center gap-2">
              <AppIcon name="shield" size={16} className="shrink-0 text-scania-sky" />
              <span>{isEn ? 'Verified SMS Pattern OTP & Encrypted Password' : 'احراز هویت سریع با پیامک خدماتی و رمزنگاری امن'}</span>
            </div>
            <div className="flex items-center gap-2">
              <AppIcon name="truck" size={16} className="shrink-0 text-scania-sky" />
              <span>{isEn ? 'Auto-Fill Checkout & Live Waybill Tracking' : 'تکمیل خودکار اطلاعات سفارش و پیگیری بارنامه'}</span>
            </div>
            <div className="flex items-center gap-2">
              <AppIcon name="wallet" size={16} className="shrink-0 text-scania-sky" />
              <span>{isEn ? 'Dedicated Wallet & Cooperation Panel' : 'کیف پول اختصاصی و پنل همکاری تعمیرگاه‌ها'}</span>
            </div>
          </div>
        </div>

        {/* Interactive Auth Workspace */}
        <div className="p-6 sm:p-8 md:col-span-7">
          {/* Top Mode Tabs */}
          {mode !== 'forgot' ? (
            <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-2xl bg-surface-canvas p-1.5 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => switchMode('otp')}
                className={`rounded-xl py-2.5 transition ${
                  mode === 'otp' ? 'bg-scania-blue text-white shadow-soft' : 'text-ink-soft hover:text-scania-navy'
                }`}
              >
                {isEn ? 'SMS OTP' : 'ورود با کد پیامکی'}
              </button>
              <button
                type="button"
                onClick={() => switchMode('password')}
                className={`rounded-xl py-2.5 transition ${
                  mode === 'password' ? 'bg-scania-blue text-white shadow-soft' : 'text-ink-soft hover:text-scania-navy'
                }`}
              >
                {isEn ? 'Password' : 'ورود با رمز عبور'}
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`rounded-xl py-2.5 transition ${
                  mode === 'register' ? 'bg-scania-blue text-white shadow-soft' : 'text-ink-soft hover:text-scania-navy'
                }`}
              >
                {isEn ? 'Register' : 'ثبت‌نام جدید'}
              </button>
            </div>
          ) : (
            <div className="mb-6 flex items-center justify-between border-b border-line pb-3">
              <div>
                <h2 className="text-base font-black text-scania-navy">
                  {isEn ? 'Forgot Password Recovery' : 'فراموشی و بازیابی رمز عبور'}
                </h2>
                <p className="text-[11px] text-ink-muted">
                  شماره موبایل خود را وارد کنید تا کد ۶ رقمی بازیابی برایتان پیامک شود.
                </p>
              </div>
              <button
                type="button"
                onClick={() => switchMode('password')}
                className="rounded-full border border-line bg-surface-canvas px-3 py-1.5 text-xs font-bold text-scania-navy hover:border-scania-blue"
              >
                بازگشت به ورود ←
              </button>
            </div>
          )}

          {inlineError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-scania-red">
              ✕ {inlineError}
            </div>
          )}

          {/* MODE 1: PASSWORD LOGIN */}
          {mode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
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
                  placeholder="09153441442"
                  className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold text-ink-soft">
                    {isEn ? 'Password' : 'رمز عبور'}
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-[11px] font-extrabold text-scania-blue hover:underline"
                  >
                    {isEn ? 'Forgot password?' : 'رمز عبور را فراموش کرده‌اید؟'}
                  </button>
                </div>
                <div className="relative">
                  <input
                    dir="ltr"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-line bg-surface-canvas py-3 pl-4 pr-16 text-left text-sm outline-none focus:border-scania-blue focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-ink-soft border border-line"
                  >
                    {showPass ? 'مخفی' : 'نمایش'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
              >
                {loading ? (isEn ? 'Signing in...' : 'در حال ورود...') : (isEn ? 'Sign In' : 'ورود به حساب کاربری')}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => switchMode('otp')}
                  className="text-xs font-bold text-ink-muted hover:text-scania-blue"
                >
                  رمز عبور ندارید؟ <strong className="text-scania-blue">ورود سریع با کد پیامکی</strong>
                </button>
              </div>
            </form>
          )}

          {/* MODE 2 & 3: OTP LOGIN & REGISTRATION (STEP 1: PHONE) */}
          {(mode === 'otp' || mode === 'register') && !otpSent && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                    {isEn ? 'Full Name / Workshop Name *' : 'نام و نام خانوادگی (یا نام تعمیرگاه) *'}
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
                  {isEn ? 'Mobile Number *' : 'شماره موبایل *'}
                </label>
                <input
                  dir="ltr"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09153441442"
                  className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                    رمز عبور دلخواه (اختیاری — برای ورود با رمز در مراجعات بعدی، حداقل ۶ کاراکتر)
                  </label>
                  <div className="relative">
                    <input
                      dir="ltr"
                      type={showPass ? 'text' : 'password'}
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="حداقل ۶ کاراکتر (اختیاری)"
                      className="w-full rounded-xl border border-line bg-surface-canvas py-3 pl-4 pr-16 text-left text-sm outline-none focus:border-scania-blue focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-ink-soft border border-line"
                    >
                      {showPass ? 'مخفی' : 'نمایش'}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
              >
                {loading
                  ? isEn
                    ? 'Sending SMS code...'
                    : 'در حال ارسال کد تایید پیامکی...'
                  : mode === 'register'
                    ? isEn
                      ? 'Send Code & Register'
                      : 'ارسال کد تایید و ادامه ثبت‌نام'
                    : isEn
                      ? 'Send 6-Digit Verification Code'
                      : 'دریافت کد تایید ۶ رقمی'}
              </button>
            </form>
          )}

          {/* MODE 2 & 3: OTP LOGIN & REGISTRATION (STEP 2: 6-DIGIT BOXES) */}
          {(mode === 'otp' || mode === 'register') && otpSent && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-scania-ice/70 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-scania-navy">
                  کد تایید به شماره <strong dir="ltr" className="font-mono text-scania-blue">{phone}</strong> ارسال شد
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setCode('');
                  }}
                  className="font-extrabold text-scania-blue hover:underline"
                >
                  ویرایش شماره
                </button>
              </div>

              {devCode && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
                  کد تست آزمایشی: <span className="font-mono text-sm">{devCode}</span>
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-bold text-ink-soft">
                  {isEn ? 'Enter 6-Digit Code' : 'کد ۶ رقمی پیامک‌شده را وارد کنید'}
                </label>
                <OtpDigitBoxes value={code} onChange={setCode} />
              </div>

              <div className="flex items-center justify-between text-xs">
                {resendSec > 0 ? (
                  <span className="font-bold text-ink-muted tabular-nums">
                    ارسال مجدد کد تا <strong dir="ltr" className="font-mono text-scania-navy">{formatTimer(resendSec)}</strong> دیگر
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSendOtp()}
                    className="font-extrabold text-scania-blue hover:underline"
                  >
                    ارسال مجدد کد تایید ↻
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || code.length < 6}
                className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
              >
                {loading
                  ? isEn
                    ? 'Verifying...'
                    : 'در حال بررسی کد...'
                  : mode === 'register'
                    ? 'تایید کد و تکمیل عضویت ✓'
                    : isEn
                      ? 'Verify & Sign In'
                      : 'تایید کد و ورود به حساب ✓'}
              </button>
            </form>
          )}

          {/* MODE 4: FORGOT / RESET PASSWORD */}
          {mode === 'forgot' && !otpSent && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                  شماره موبایل ثبت‌شده در سایت *
                </label>
                <input
                  dir="ltr"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09153441442"
                  className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
              >
                {loading ? 'در حال ارسال کد بازیابی...' : 'ارسال کد پیامکی بازیابی رمز عبور'}
              </button>
            </form>
          )}

          {mode === 'forgot' && otpSent && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-scania-ice/70 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-scania-navy">
                  کد بازیابی به <strong dir="ltr" className="font-mono text-scania-blue">{phone}</strong> پیامک شد
                </span>
                {resendSec > 0 ? (
                  <span dir="ltr" className="font-mono text-[11px] font-bold text-ink-muted">
                    {formatTimer(resendSec)}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    className="font-extrabold text-scania-blue hover:underline"
                  >
                    ارسال مجدد ↻
                  </button>
                )}
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-ink-soft">کد بازیابی ۶ رقمی</label>
                <OtpDigitBoxes value={code} onChange={setCode} />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink-soft">رمز عبور جدید *</label>
                  <input
                    dir="ltr"
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="حداقل ۶ کاراکتر"
                    className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-left text-sm outline-none focus:border-scania-blue focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink-soft">تکرار رمز عبور جدید *</label>
                  <input
                    dir="ltr"
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="تکرار رمز جدید"
                    className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-left text-sm outline-none focus:border-scania-blue focus:bg-white"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-soft">
                <input type="checkbox" checked={showPass} onChange={(e) => setShowPass(e.target.checked)} />
                نمایش رمز عبور
              </label>

              <button
                type="submit"
                disabled={loading || code.length < 6}
                className="w-full rounded-full bg-emerald-600 py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? 'در حال ثبت رمز جدید...' : 'ذخیره رمز عبور جدید و ورود ✓'}
              </button>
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
