'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppIcon } from '@/components/icons';
import { API_BASE } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

export default function CooperationPage() {
  const { isEn, settings, showToast } = useStore();
  const cp = settings.cooperationPage;
  const rules = isEn ? cp.rulesEn : cp.rulesFa;

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    companyName: '',
    city: '',
    activityType: 'تعمیرگاه تخصصی اسکانیا',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/cms/cooperation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.message || 'خطا در ثبت درخواست');
      }
      setSubmitted(true);
      showToast(isEn ? 'Cooperation application submitted!' : 'درخواست همکاری شما با موفقیت ثبت شد.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ارسال فرم');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 rounded-hero bg-gradient-to-l from-scania-deep via-scania-navy to-scania-blue p-7 text-white shadow-card sm:p-9">
        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold">
          <AppIcon name="user" size={14} />
          {isEn ? 'ScaniaChi Partner Network' : 'شبکه‌ی همکاران و تعمیرگاه‌های اسکانیاچی'}
        </span>
        <h1 className="mb-3 text-2xl font-black sm:text-3xl">
          {isEn ? cp.titleEn : cp.titleFa}
        </h1>
        <p className="max-w-3xl text-xs leading-7 text-blue-100 sm:text-sm">
          {isEn ? cp.introEn : cp.introFa}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Rules & Benefits (Avina-style) */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-hero border border-line bg-white p-6 shadow-soft">
            <h2 className="mb-4 flex items-center gap-2 text-base font-black text-scania-navy">
              <AppIcon name="shield" size={18} className="text-scania-blue" />
              {isEn ? 'Cooperation Rules & Terms' : 'قوانین و شرایط همکاری در فروش'}
            </h2>
            <ul className="space-y-3">
              {rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs leading-6 text-ink-soft">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-scania-ice text-[10px] font-black text-scania-blue">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-panel border border-blue-200 bg-scania-ice p-5 text-xs">
            <strong className="mb-1 block text-sm font-black text-scania-navy">
              {isEn ? 'Already Registered?' : 'قبلاً ثبت‌نام کرده‌اید؟'}
            </strong>
            <p className="mb-3 leading-6 text-ink-soft">
              {isEn
                ? 'Log in to your account to track your partner approval status inside the Cooperation Panel.'
                : 'وارد حساب کاربری خود شوید تا وضعیت تأیید و پنل اختصاصی همکاری در فروش را مشاهده کنید.'}
            </p>
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 rounded-full bg-scania-navy px-4 py-2 font-extrabold text-white hover:bg-scania-blue"
            >
              {isEn ? 'Open Account Panel' : 'ورود به پنل کاربری'}
              <AppIcon name="arrowLeft" size={14} />
            </Link>
          </div>
        </div>

        {/* Application Form */}
        <div className="rounded-hero border border-line bg-white p-6 shadow-soft lg:col-span-7">
          <h2 className="mb-5 text-lg font-black text-scania-navy">
            {isEn ? cp.formTitleEn : cp.formTitleFa}
          </h2>

          {submitted ? (
            <div className="rounded-panel border border-emerald-200 bg-emerald-50 p-6 text-center">
              <strong className="mb-2 block text-base font-black text-emerald-800">
                {isEn ? 'Application Received!' : 'درخواست همکاری شما با موفقیت ثبت شد'}
              </strong>
              <p className="text-xs leading-7 text-emerald-700">
                {isEn
                  ? 'Our management team will review your application and activate your partner panel shortly.'
                  : 'مدیریت اسکانیاچی درخواست شما را بررسی کرده و پس از تأیید، پنل همکاری در فروش در حساب کاربری شما فعال خواهد شد.'}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink-soft">
                    {isEn ? 'Full Name *' : 'نام و نام خانوادگی *'}
                  </label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink-soft">
                    {isEn ? 'Mobile Number *' : 'شماره تماس *'}
                  </label>
                  <input
                    dir="ltr"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="09123456789"
                    className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink-soft">
                    {isEn ? 'Workshop / Store Name' : 'نام تعمیرگاه یا فروشگاه'}
                  </label>
                  <input
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink-soft">
                    {isEn ? 'City / Province' : 'شهر / استان'}
                  </label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-ink-soft">
                  {isEn ? 'Activity Type' : 'نوع فعالیت'}
                </label>
                <select
                  value={form.activityType}
                  onChange={(e) => setForm({ ...form, activityType: e.target.value })}
                  className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
                >
                  <option value="تعمیرگاه تخصصی اسکانیا">تعمیرگاه تخصصی اسکانیا</option>
                  <option value="فروشگاه قطعات یدکی سنگین">فروشگاه قطعات یدکی سنگین</option>
                  <option value="برق‌کار و دیاگ‌کار کشنده">برق‌کار و دیاگ‌کار کشنده</option>
                  <option value="بازاریاب و همکار فروش">بازاریاب و همکار فروش</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-ink-soft">
                  {isEn ? 'Experience & Notes' : 'توضیحات و سوابق همکاری'}
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder={isEn ? 'Describe your workshop or sales channel...' : 'توضیح کوتاهی درباره زمینه‌ی فعالیت و مشتریان خود بنویسید...'}
                  className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
              >
                {submitting ? (isEn ? 'Submitting...' : 'در حال ارسال...') : (isEn ? 'Submit Cooperation Request' : 'ثبت درخواست همکاری در فروش')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
