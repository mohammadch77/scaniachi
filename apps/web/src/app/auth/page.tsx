'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LogIn, MessageSquare, UserPlus } from 'lucide-react';
import { AppIcon } from '@/components/icons';
import { API_BASE } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

type MainTab = 'login' | 'register';
type LoginSubMode = 'password' | 'otp' | 'forgot';
type WizardStep = 1 | 2 | 3;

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
    <div dir="ltr" className="grid grid-cols-6 gap-2">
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
          className="h-12 w-full rounded-xl border border-line bg-white text-center font-mono text-lg font-black text-scania-navy outline-none transition focus:border-scania-blue focus:ring-2 focus:ring-scania-blue/15"
        />
      ))}
    </div>
  );
}

function StepperBar({
  step,
  labels,
}: {
  step: WizardStep;
  labels: [string, string, string];
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-2 text-[11px]">
      {([1, 2, 3] as WizardStep[]).map((num, idx) => {
        const active = step === num;
        const done = step > num;
        return (
          <React.Fragment key={num}>
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black transition ${
                  done
                    ? 'bg-emerald-600 text-white'
                    : active
                      ? 'bg-scania-navy text-white'
                      : 'bg-surface-canvas text-ink-muted border border-line'
                }`}
              >
                {done ? '✓' : num.toLocaleString('fa-IR')}
              </span>
              <span className={active || done ? 'font-extrabold text-scania-navy' : 'font-medium text-ink-muted'}>
                {labels[idx]}
              </span>
            </div>
            {idx < 2 && (
              <div className={`h-px flex-1 ${step > num ? 'bg-emerald-400' : 'bg-line'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function AuthPage() {
  const router = useRouter();
  const { isEn, showToast, refreshUser } = useStore();

  const [mainTab, setMainTab] = useState<MainTab>('login');
  const [loginSub, setLoginSub] = useState<LoginSubMode>('password');
  const [wizardStep, setWizardStep] = useState<WizardStep>(1);

  const [phone, setPhone] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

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

  function switchMainTab(next: MainTab) {
    setMainTab(next);
    setLoginSub('password');
    setWizardStep(1);
    setOtpSent(false);
    setCode('');
    setInlineError(null);
    setDevCode(null);
  }

  function switchLoginSub(next: LoginSubMode) {
    setMainTab('login');
    setLoginSub(next);
    setWizardStep(1);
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

  async function requestSmsCode(purpose: 'LOGIN' | 'RESET_PASSWORD') {
    setInlineError(null);
    setLoading(true);
    try {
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
      setWizardStep(2);
      showToast(
        purpose === 'RESET_PASSWORD'
          ? 'کد بازیابی ۶ رقمی به شماره موبایل شما پیامک شد.'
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
      showToast('ورود با موفقیت انجام شد.');
      router.push(data.user?.role === 'ADMIN' || data.user?.role === 'STAFF' ? '/admin' : '/account');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا در ورود';
      setInlineError(msg);
      showToast(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleOtpLoginVerify(e: React.FormEvent) {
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
        body: JSON.stringify({ phone, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message[0] : data.message || 'کد تایید نادرست است';
        throw new Error(msg);
      }
      await refreshUser();
      showToast('با موفقیت وارد حساب کاربری شدید.');
      router.push('/account');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'کد تایید نادرست است';
      setInlineError(msg);
      showToast(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterComplete(e: React.FormEvent) {
    e.preventDefault();
    setInlineError(null);
    if (password.trim().length < 6) {
      setInlineError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }
    if (password !== confirmPassword) {
      setInlineError('رمز عبور و تکرار آن یکسان نیستند.');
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
          password: password.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message[0] : data.message || 'کد تایید نامعتبر است';
        if (msg.includes('کد')) setWizardStep(2);
        throw new Error(msg);
      }
      await refreshUser();
      showToast('ثبت‌نام شما با موفقیت انجام شد! خوش آمدید.');
      router.push('/account');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا در تکمیل ثبت‌نام';
      setInlineError(msg);
      showToast(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPasswordComplete(e: React.FormEvent) {
    e.preventDefault();
    setInlineError(null);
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
        if (msg.includes('کد')) setWizardStep(2);
        throw new Error(msg);
      }
      await refreshUser();
      showToast('رمز عبور جدید ذخیره شد و وارد حساب کاربری شدید!');
      router.push('/account');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطا در بازیابی رمز عبور';
      setInlineError(msg);
      showToast(msg);
    } finally {
      setLoading(false);
    }
  }

  const inputCls =
    'w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-scania-navy focus:ring-2 focus:ring-scania-blue/10';

  return (
    <div className="mx-auto flex min-h-[calc(100vh-220px)] max-w-4xl items-center justify-center px-4 py-10 md:py-16">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-[26px] border border-line/80 bg-white shadow-float md:grid-cols-12">
        {/* RIGHT HALF (RTL): Lumina-style Deep Scania Brand Panel */}
        <div className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-scania-blue via-scania-navy to-scania-deep px-8 py-12 text-white md:col-span-6 md:px-10">
          {/* Subtle decorative radial glow */}
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/5 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-12 h-64 w-64 rounded-full bg-scania-sky/10 blur-3xl" />

          <div className="relative z-10">
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-3xl font-black tracking-tight text-white">
                {isEn ? 'ScaniaChi.' : 'اسکانیاچی.'}
              </h2>
            </div>
            <p className="mb-9 text-sm font-medium leading-7 text-blue-100/90">
              {isEn
                ? 'Trusted source for genuine European used Scania truck parts'
                : 'تجربه‌ی خرید مطمئن قطعات استوک اصلی اروپایی اسکانیا'}
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white">
                  <AppIcon name="verified" size={18} />
                </span>
                <span className="text-xs font-bold text-white/95 sm:text-sm">
                  {isEn ? 'Authenticity & Technical Test Guarantee' : 'ضمانت اصالت و سلامت فنی همه‌ی قطعات'}
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white">
                  <AppIcon name="truck" size={18} />
                </span>
                <span className="text-xs font-bold text-white/95 sm:text-sm">
                  {isEn ? 'Fast Nationwide Dispatch Across Iran' : 'ارسال سریع به سراسر ایران (باربری و تیپاکس)'}
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white">
                  <AppIcon name="shield" size={18} />
                </span>
                <span className="text-xs font-bold text-white/95 sm:text-sm">
                  {isEn ? 'Live Order & Waybill Tracking in Your Panel' : 'پیگیری لحظه‌ای سفارش‌ها در حساب کاربری'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* LEFT HALF (RTL): Lumina-style White Interactive Auth Form */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
          <div>
            {/* Exact 2-Tab Segmented Switcher (ورود | ثبت‌نام) */}
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-line bg-surface-canvas p-1 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => switchMainTab('login')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2.5 transition ${
                  mainTab === 'login'
                    ? 'bg-white text-scania-navy shadow-xs'
                    : 'text-ink-muted hover:text-scania-navy'
                }`}
              >
                <LogIn size={15} />
                <span>{isEn ? 'Sign In' : 'ورود'}</span>
              </button>
              <button
                type="button"
                onClick={() => switchMainTab('register')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2.5 transition ${
                  mainTab === 'register'
                    ? 'bg-white text-scania-navy shadow-xs'
                    : 'text-ink-muted hover:text-scania-navy'
                }`}
              >
                <UserPlus size={15} />
                <span>{isEn ? 'Register' : 'ثبت‌نام'}</span>
              </button>
            </div>

            {inlineError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-scania-red">
                ✕ {inlineError}
              </div>
            )}

            {/* ================= TAB 1: LOGIN ================= */}
            {mainTab === 'login' && loginSub === 'password' && (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <h1 className="text-xl font-black text-scania-navy">
                    {isEn ? 'Sign In to Your Account' : 'ورود به حساب کاربری'}
                  </h1>
                  <p className="mt-1 text-xs text-ink-muted">
                    {isEn ? 'Enter your mobile number and password.' : 'شماره موبایل و رمز عبور خود را وارد کنید.'}
                  </p>
                </div>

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
                    placeholder="0915 344 1442"
                    className={`${inputCls} text-right font-mono`}
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-bold text-ink-soft">
                      {isEn ? 'Password' : 'رمز عبور'}
                    </label>
                    <button
                      type="button"
                      onClick={() => switchLoginSub('forgot')}
                      className="text-[11px] font-extrabold text-scania-blue hover:underline"
                    >
                      {isEn ? 'Forgot password?' : 'فراموشی رمز عبور؟'}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      dir="ltr"
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={isEn ? 'Enter your password' : 'رمز عبور خود را وارد کنید'}
                      className={`${inputCls} pl-11 pr-4 text-right`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? 'مخفی کردن رمز' : 'نمایش رمز'}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted transition hover:text-scania-navy"
                    >
                      {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-scania-navy py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blue disabled:opacity-50"
                >
                  {loading ? 'در حال ورود...' : isEn ? 'Sign In' : 'ورود به حساب کاربری'}
                </button>

                {/* Divider: ──── یا ──── */}
                <div className="relative flex items-center py-1">
                  <div className="flex-1 border-t border-line" />
                  <span className="px-3 text-[11px] font-bold text-ink-muted">{isEn ? 'or' : 'یا'}</span>
                  <div className="flex-1 border-t border-line" />
                </div>

                {/* Secondary Outlined OTP Button */}
                <button
                  type="button"
                  onClick={() => switchLoginSub('otp')}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-scania-navy/35 bg-white py-3 text-xs font-extrabold text-scania-navy transition hover:border-scania-blue hover:bg-scania-ice/60 hover:text-scania-blue"
                >
                  <MessageSquare size={15} />
                  <span>{isEn ? 'Sign in with One-Time SMS Code' : 'ورود با کد پیامکی یک‌بارمصرف'}</span>
                </button>

                <div className="pt-2 text-center text-xs text-ink-soft">
                  {isEn ? "Don't have an account? " : 'حساب کاربری ندارید؟ '}
                  <button
                    type="button"
                    onClick={() => switchMainTab('register')}
                    className="font-black text-scania-blue hover:underline"
                  >
                    {isEn ? 'Register now' : 'ثبت‌نام کنید'}
                  </button>
                </div>
              </form>
            )}

            {/* ================= LOGIN SUB-MODE: SMS OTP ================= */}
            {mainTab === 'login' && loginSub === 'otp' && !otpSent && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  requestSmsCode('LOGIN');
                }}
                className="space-y-4"
              >
                <div>
                  <h1 className="text-xl font-black text-scania-navy">ورود با کد پیامکی یک‌بارمصرف</h1>
                  <p className="mt-1 text-xs text-ink-muted">
                    شماره موبایل خود را وارد کنید تا کد ۶ رقمی ورود برایتان پیامک شود.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink-soft">شماره موبایل</label>
                  <input
                    dir="ltr"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0915 344 1442"
                    className={`${inputCls} text-right font-mono`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-scania-navy py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blue disabled:opacity-50"
                >
                  {loading ? 'در حال ارسال کد...' : 'دریافت کد تأیید'}
                </button>

                <button
                  type="button"
                  onClick={() => switchLoginSub('password')}
                  className="w-full text-center text-xs font-extrabold text-scania-blue hover:underline"
                >
                  بازگشت به ورود با رمز عبور ←
                </button>
              </form>
            )}

            {mainTab === 'login' && loginSub === 'otp' && otpSent && (
              <form onSubmit={handleOtpLoginVerify} className="space-y-4">
                <div>
                  <h1 className="text-xl font-black text-scania-navy">کد تأیید را وارد کنید</h1>
                  <div className="mt-1 flex items-center justify-between text-xs text-ink-muted">
                    <span>
                      کد ۶ رقمی به <strong dir="ltr" className="font-mono text-scania-navy">{phone}</strong> ارسال شد.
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
                </div>

                {devCode && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs font-bold text-emerald-800">
                    کد آزمایشی: <span className="font-mono">{devCode}</span>
                  </div>
                )}

                <OtpDigitBoxes value={code} onChange={setCode} />

                <div className="flex items-center justify-between text-xs">
                  {resendSec > 0 ? (
                    <span className="font-bold text-ink-muted tabular-nums">
                      ارسال مجدد تا <strong dir="ltr" className="font-mono text-scania-navy">{formatTimer(resendSec)}</strong>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => requestSmsCode('LOGIN')}
                      className="font-extrabold text-scania-blue hover:underline"
                    >
                      ارسال مجدد کد تأیید ↻
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || code.length < 6}
                  className="w-full rounded-xl bg-scania-navy py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blue disabled:opacity-50"
                >
                  {loading ? 'در حال بررسی...' : 'تأیید و ورود به حساب کاربری'}
                </button>
              </form>
            )}

            {/* ================= LOGIN SUB-MODE: FORGOT PASSWORD (3-STEP WIZARD) ================= */}
            {mainTab === 'login' && loginSub === 'forgot' && (
              <div>
                <StepperBar step={wizardStep} labels={['شماره موبایل', 'کد بازیابی', 'رمز جدید']} />

                {wizardStep === 1 && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      requestSmsCode('RESET_PASSWORD');
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <h1 className="text-xl font-black text-scania-navy">بازیابی رمز عبور</h1>
                      <p className="mt-1 text-xs text-ink-muted">
                        شماره موبایل حساب خود را وارد کنید تا کد بازیابی پیامک شود.
                      </p>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-soft">شماره موبایل</label>
                      <input
                        dir="ltr"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0915 344 1442"
                        className={`${inputCls} text-right font-mono`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-scania-navy py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blue disabled:opacity-50"
                    >
                      {loading ? 'در حال ارسال کد...' : 'دریافت کد بازیابی'}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchLoginSub('password')}
                      className="w-full text-center text-xs font-extrabold text-scania-blue hover:underline"
                    >
                      بازگشت به ورود ←
                    </button>
                  </form>
                )}

                {wizardStep === 2 && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (code.length !== 6) {
                        setInlineError('لطفاً کد بازیابی ۶ رقمی را کامل وارد کنید.');
                        return;
                      }
                      setInlineError(null);
                      setWizardStep(3);
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <h1 className="text-xl font-black text-scania-navy">وارد کردن کد بازیابی</h1>
                      <div className="mt-1 flex items-center justify-between text-xs text-ink-muted">
                        <span>
                          کد به <strong dir="ltr" className="font-mono text-scania-navy">{phone}</strong> ارسال شد.
                        </span>
                        <button type="button" onClick={() => setWizardStep(1)} className="font-extrabold text-scania-blue hover:underline">
                          تغییر شماره
                        </button>
                      </div>
                    </div>
                    <OtpDigitBoxes value={code} onChange={setCode} />
                    <div className="text-xs">
                      {resendSec > 0 ? (
                        <span className="font-bold text-ink-muted">
                          ارسال مجدد تا <strong dir="ltr" className="font-mono">{formatTimer(resendSec)}</strong>
                        </span>
                      ) : (
                        <button type="button" onClick={() => requestSmsCode('RESET_PASSWORD')} className="font-extrabold text-scania-blue hover:underline">
                          ارسال مجدد کد ↻
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={code.length < 6}
                      className="w-full rounded-xl bg-scania-navy py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blue disabled:opacity-50"
                    >
                      ادامه و تعیین رمز جدید
                    </button>
                  </form>
                )}

                {wizardStep === 3 && (
                  <form onSubmit={handleResetPasswordComplete} className="space-y-4">
                    <div>
                      <h1 className="text-xl font-black text-scania-navy">تعیین رمز عبور جدید</h1>
                      <p className="mt-1 text-xs text-ink-muted">رمز عبور جدید خود را وارد نمایید (حداقل ۶ کاراکتر).</p>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-soft">رمز عبور جدید</label>
                      <div className="relative">
                        <input
                          dir="ltr"
                          type={showPass ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="حداقل ۶ کاراکتر"
                          className={`${inputCls} pl-11 pr-4 text-right`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((v) => !v)}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-scania-navy"
                        >
                          {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-soft">تکرار رمز عبور جدید</label>
                      <input
                        dir="ltr"
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="تکرار رمز عبور جدید"
                        className={`${inputCls} text-right`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-scania-navy py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blue disabled:opacity-50"
                    >
                      {loading ? 'در حال ذخیره...' : 'تغییر رمز عبور و ورود'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* ================= TAB 2: REGISTER (EXACT LUMINA 3-STEP WIZARD) ================= */}
            {mainTab === 'register' && (
              <div>
                <StepperBar step={wizardStep} labels={['شماره موبایل', 'کد تأیید', 'رمز عبور']} />

                {/* STEP 1: PHONE + OPTIONAL REFERRAL CODE */}
                {wizardStep === 1 && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      requestSmsCode('LOGIN');
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <h1 className="text-xl font-black text-scania-navy">ایجاد حساب کاربری</h1>
                      <p className="mt-1 text-xs text-ink-muted">
                        شماره موبایل خود را وارد کنید تا کد تأیید پیامک شود.
                      </p>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-soft">شماره موبایل</label>
                      <input
                        dir="ltr"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0915 344 1442"
                        className={`${inputCls} text-right font-mono`}
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-soft">
                        کد معرف <span className="font-normal text-ink-muted">· اختیاری</span>
                      </label>
                      <input
                        dir="ltr"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value)}
                        placeholder=""
                        className={`${inputCls} text-right font-mono`}
                      />
                      <span className="mt-1 block text-[10px] text-ink-muted">
                        اگر کسی شما را معرفی کرده، کدش را وارد کنید (مخصوص ثبت‌نام اولیه).
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-scania-navy py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blue disabled:opacity-50"
                    >
                      {loading ? 'در حال ارسال کد تأیید...' : 'دریافت کد تأیید'}
                    </button>

                    <div className="pt-1 text-center text-xs text-ink-soft">
                      قبلاً ثبت‌نام کرده‌اید؟{' '}
                      <button
                        type="button"
                        onClick={() => switchMainTab('login')}
                        className="font-black text-scania-blue hover:underline"
                      >
                        وارد شوید
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 2: 6-DIGIT VERIFICATION CODE */}
                {wizardStep === 2 && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (code.length !== 6) {
                        setInlineError('لطفاً کد تأیید ۶ رقمی پیامک‌شده را کامل وارد کنید.');
                        return;
                      }
                      setInlineError(null);
                      setWizardStep(3);
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <h1 className="text-xl font-black text-scania-navy">تأیید شماره موبایل</h1>
                      <div className="mt-1 flex items-center justify-between text-xs text-ink-muted">
                        <span>
                          کد ۶ رقمی به <strong dir="ltr" className="font-mono text-scania-navy">{phone}</strong> ارسال شد.
                        </span>
                        <button type="button" onClick={() => setWizardStep(1)} className="font-extrabold text-scania-blue hover:underline">
                          تغییر شماره
                        </button>
                      </div>
                    </div>

                    {devCode && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs font-bold text-emerald-800">
                        کد آزمایشی: <span className="font-mono">{devCode}</span>
                      </div>
                    )}

                    <OtpDigitBoxes value={code} onChange={setCode} />

                    <div className="text-xs">
                      {resendSec > 0 ? (
                        <span className="font-bold text-ink-muted">
                          ارسال مجدد کد تا <strong dir="ltr" className="font-mono">{formatTimer(resendSec)}</strong>
                        </span>
                      ) : (
                        <button type="button" onClick={() => requestSmsCode('LOGIN')} className="font-extrabold text-scania-blue hover:underline">
                          ارسال مجدد کد تأیید ↻
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={code.length < 6}
                      className="w-full rounded-xl bg-scania-navy py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blue disabled:opacity-50"
                    >
                      ادامه و تعیین رمز عبور
                    </button>
                  </form>
                )}

                {/* STEP 3: FULL NAME + PASSWORD */}
                {wizardStep === 3 && (
                  <form onSubmit={handleRegisterComplete} className="space-y-4">
                    <div>
                      <h1 className="text-xl font-black text-scania-navy">تکمیل مشخصات و رمز عبور</h1>
                      <p className="mt-1 text-xs text-ink-muted">
                        نام خود و یک رمز عبور مطمئن برای حساب کاربری‌تان انتخاب کنید.
                      </p>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-soft">نام و نام خانوادگی *</label>
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="مثلاً: رضا احمدی"
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-soft">رمز عبور (حداقل ۶ کاراکتر) *</label>
                      <div className="relative">
                        <input
                          dir="ltr"
                          type={showPass ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="رمز عبور دلخواه"
                          className={`${inputCls} pl-11 pr-4 text-right`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((v) => !v)}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-scania-navy"
                        >
                          {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-ink-soft">تکرار رمز عبور *</label>
                      <input
                        dir="ltr"
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="تکرار رمز عبور"
                        className={`${inputCls} text-right`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full rounded-xl bg-scania-navy py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blue disabled:opacity-50"
                    >
                      {loading ? 'در حال ثبت‌نام...' : 'تکمیل ثبت‌نام و ورود به حساب'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Bottom Legal Notice (Exact Lumina footer line) */}
          <p className="mt-6 text-center text-[10px] leading-5 text-ink-muted">
            {mainTab === 'register'
              ? 'ثبت‌نام شما به معنای پذیرش شرایط و قوانین حریم خصوصی فروشگاه اسکانیاچی است.'
              : 'ورود شما به معنای پذیرش شرایط و قوانین حریم خصوصی فروشگاه اسکانیاچی است.'}{' '}
            <Link href="/about-scaniachi" className="font-bold text-scania-blue hover:underline">
              درباره اسکانیاچی
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
