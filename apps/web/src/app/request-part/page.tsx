'use client';

import React, { useEffect, useState } from 'react';
import { API_BASE, FALLBACK_PRODUCTS } from '@/lib/api/client';
import type { ProductDto } from '@/lib/api/types';
import { AppIcon } from '@/components/icons';
import { ProductCard } from '@/components/store/ProductCard';
import { useStore } from '@/context/store-context';

export default function RequestPartPage() {
  const { isEn, showToast } = useStore();
  const [restocked, setRestocked] = useState<ProductDto[]>(FALLBACK_PRODUCTS.slice(0, 4));
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    partName: '',
    partNumber: '',
    truckModel: '',
    description: '',
    imageUrl: '',
  });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/catalog/products?inStock=true&limit=4`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items?.length) setRestocked(d.items);
      })
      .catch(() => {});
  }, []);

  async function handlePhotoUpload(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/uploads/missing-part`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, imageUrl: data.url }));
        showToast(isEn ? 'Photo attached!' : 'تصویر قطعه پیوست شد.');
      }
    } finally {
      setUploading(false);
    }
  }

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
      setForm({ customerName: '', phone: '', partName: '', partNumber: '', truckModel: '', description: '', imageUrl: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت درخواست انجام نشد. می‌توانید مستقیماً تماس بگیرید.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-10">
      {/* Newly Restocked / Available Parts Section */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-scania-navy sm:text-xl">
              {isEn ? 'Recently Restocked & Available Parts' : 'قطعات ناموجودی که به‌تازگی موجود شده‌اند'}
            </h2>
            <p className="text-xs text-ink-muted">
              {isEn
                ? 'Check below before submitting a new missing-part request:'
                : 'پیش از ثبت درخواست جدید، می‌توانید قطعات تازه‌رسیده به انبار اسکانیاچی را بررسی کنید:'}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {restocked.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Missing Part Inquiry Form */}
      <div className="mx-auto max-w-3xl rounded-hero border border-line bg-white p-6 shadow-soft sm:p-8">
        <div className="mb-6 flex items-center gap-3 border-b border-line pb-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-scania-ice text-scania-blue">
            <AppIcon name="search" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-scania-navy">
              {isEn ? 'Missing Scania Part Inquiry' : 'ثبت درخواست قطعه‌ی ناموجود اسکانیا'}
            </h1>
            <p className="text-xs text-ink-muted">
              {isEn
                ? 'Enter part name, OEM code, truck model or attach a photo for our sourcing team.'
                : 'مشخصات قطعه، شماره‌ی فنی یا تصویر آن را ثبت کنید تا تیم تأمین اسکانیاچی به شما اطلاع دهد.'}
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
            <label className="mb-1 block text-xs font-bold text-ink-soft">
              {isEn ? 'Full Name *' : 'نام و نام خانوادگی *'}
            </label>
            <input
              required
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              placeholder={isEn ? 'e.g. Ali Mohammadi' : 'مثلاً: علی محمدی'}
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink-soft">
              {isEn ? 'Mobile Number *' : 'شماره موبایل *'}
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
              {isEn ? 'Part Name *' : 'نام قطعه *'}
            </label>
            <input
              required
              value={form.partName}
              onChange={(e) => setForm({ ...form, partName: e.target.value })}
              placeholder={isEn ? 'e.g. Coordinator COO7' : 'مثلاً: برد کوآردیناتور COO7'}
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink-soft">
              {isEn ? 'OEM Part Number (Optional)' : 'شماره‌ی فنی (Part Number - اختیاری)'}
            </label>
            <input
              dir="ltr"
              value={form.partNumber}
              onChange={(e) => setForm({ ...form, partNumber: e.target.value })}
              placeholder="2254810"
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink-soft">
              {isEn ? 'Scania Series / Model' : 'مدل و سری کشنده اسکانیا'}
            </label>
            <input
              value={form.truckModel}
              onChange={(e) => setForm({ ...form, truckModel: e.target.value })}
              placeholder="R450 / S500 / G410"
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-ink-soft">
              {isEn ? 'Attach Part Photo (Optional)' : 'تصویر قطعه یا پلاک فنی (اختیاری)'}
            </label>
            <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-scania-blue bg-scania-ice/50 px-3 py-2.5 text-xs font-bold text-scania-blue hover:bg-scania-ice">
              {uploading ? (isEn ? 'Uploading...' : 'در حال آپلود...') : form.imageUrl ? '✓ تصویر پیوست شد' : (isEn ? 'Upload Photo' : 'انتخاب و آپلود عکس')}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handlePhotoUpload(f);
                }}
              />
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold text-ink-soft">
              {isEn ? 'Additional Details / VIN' : 'توضیحات تکمیلی / شماره‌ی شاسی'}
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder={isEn ? 'Year, engine type or extra notes...' : 'شماره‌ی شاسی، سال ساخت یا توضیحات فنی بیشتر...'}
              className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
            >
              {submitting ? (isEn ? 'Submitting...' : 'در حال ثبت...') : (isEn ? 'Submit Part Inquiry' : 'ثبت درخواست قطعه‌ی ناموجود')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
