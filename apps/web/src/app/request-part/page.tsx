'use client';

import React, { useState } from 'react';
import { API_BASE } from '@/lib/api/client';
import { AppIcon } from '@/components/icons';

export default function RequestPartPage() {
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    partName: '',
    partNumber: '',
    truckModel: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/missing-parts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message);
      setDone(data.message);
      setForm({ customerName: '', phone: '', partName: '', partNumber: '', truckModel: '', description: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت درخواست انجام نشد. می‌توانید مستقیماً تماس بگیرید.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-hero border border-line bg-white p-6 shadow-soft sm:p-8">
        <div className="mb-6 flex items-center gap-3 border-b border-line pb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-scania-ice text-scania-blue">
            <AppIcon name="search" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-scania-navy">ثبت درخواست قطعه‌ی ناموجود اسکانیا</h1>
            <p className="text-xs text-ink-muted">
              مشخصات قطعه یا شماره‌ی فنی را بنویسید تا از انبار مرکزی بررسی و با شما تماس بگیریم.
            </p>
          </div>
        </div>

        {done && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800">
            ✓ {done}
          </div>
        )}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-scania-redSoft p-4 text-xs font-bold text-scania-red">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-ink-soft">نام و نام خانوادگی *</label>
            <input
              required
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              placeholder="مثلاً: علی محمدی"
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink-soft">شماره موبایل *</label>
            <input
              required
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="09153441442"
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink-soft">نام قطعه *</label>
            <input
              required
              value={form.partName}
              onChange={(e) => setForm({ ...form, partName: e.target.value })}
              placeholder="مثلاً: برد گیربکس اپتیکروز"
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink-soft">شماره فنی (Part Number)</label>
            <input
              dir="ltr"
              value={form.partNumber}
              onChange={(e) => setForm({ ...form, partNumber: e.target.value })}
              placeholder="1859661"
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold text-ink-soft">مدل و سال ساخت اسکانیا</label>
            <input
              value={form.truckModel}
              onChange={(e) => setForm({ ...form, truckModel: e.target.value })}
              placeholder="مثلاً: اسکانیا R450 مدل ۲۰۱۸"
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold text-ink-soft">توضیحات تکمیلی</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="شماره شاسی یا توضیحات بیشتر جهت تطابق دقیق قطعه..."
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-scania-blue py-3 text-sm font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-60"
            >
              {submitting ? 'در حال ثبت...' : 'ارسال درخواست تأمین قطعه'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
