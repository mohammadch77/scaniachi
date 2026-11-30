'use client';

import React, { useState } from 'react';
import { toFinglishSlug } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { API_BASE, FALLBACK_CATEGORIES } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

export default function AdminDashboardPage() {
  const { fx, showToast } = useStore();
  const [dark, setDark] = useState(false);
  const [usdRate, setUsdRate] = useState(String(fx.USD));
  const [iqdRate, setIqdRate] = useState(String(fx.IQD));
  const [locked, setLocked] = useState(false);

  const [newProd, setNewProd] = useState({
    categoryId: FALLBACK_CATEGORIES[0].id,
    titleFa: '',
    partNumber: '',
    priceToman: '',
    stockQty: '1',
    descriptionFa: '',
  });

  const slugPreview = newProd.titleFa ? toFinglishSlug(newProd.titleFa, newProd.partNumber) : 'felt-farman-scania-1859661';

  async function updateRate(currency: 'USD' | 'IQD', rate: string) {
    try {
      const res = await fetch(`${API_BASE}/admin/fx/rates`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currency, rateToman: Number(rate), lockManual: locked }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      if (data.rejected) {
        showToast(`⚠️ ${data.note}`);
      } else {
        showToast(`نرخ ${currency} به‌روز و ${data.repricedProducts ?? 0} قطعه مجدداً قیمت‌گذاری شد.`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'برای اعمال تغییرات با حساب ادمین وارد شوید.');
    }
  }

  return (
    <div className={`min-h-[82vh] py-7 transition-colors ${dark ? 'bg-slate-950 text-slate-100' : 'bg-surface-canvas text-ink'}`}>
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className={`text-2xl font-black ${dark ? 'text-white' : 'text-scania-navy'}`}>
              پنل مدیریت اختصاصی اسکانیاچی (CMS · نرخ ارز · گزارش فروش)
            </h1>
            <p className="text-xs text-ink-muted">کنترل کامل محصولات، نرخ دلار/دینار، سفارش‌ها، تلگرام و خروجی اکسل</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`${API_BASE}/admin/orders/export/csv`}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              خروجی Excel / CSV فروش
            </a>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="rounded-full bg-scania-navy px-4 py-2 text-xs font-extrabold text-white"
            >
              {dark ? '☀️ حالت روشن' : '🌙 حالت تیره'}
            </button>
          </div>
        </div>

        {/* FX Control Card */}
        <section className={`mb-6 rounded-hero border p-5 shadow-soft ${dark ? 'border-slate-800 bg-slate-900' : 'border-blue-200 bg-scania-ice'}`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-sm font-black ${dark ? 'text-white' : 'text-scania-navy'}`}>
              💱 کنترل نرخ ارز خودکار (دلار و دینار عراق) + محافظ جهش ۱۵٪
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
              <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
              قفل دستی نرخ (جلوگیری از تغییر خودکار)
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex gap-2">
              <input
                type="number"
                value={usdRate}
                onChange={(e) => setUsdRate(e.target.value)}
                className="flex-1 rounded-xl border border-line bg-white px-3 py-2 font-mono text-sm text-ink"
              />
              <button
                type="button"
                onClick={() => updateRate('USD', usdRate)}
                className="rounded-xl bg-scania-blue px-4 py-2 text-xs font-extrabold text-white"
              >
                ثبت نرخ دلار (USD)
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                value={iqdRate}
                onChange={(e) => setIqdRate(e.target.value)}
                className="flex-1 rounded-xl border border-line bg-white px-3 py-2 font-mono text-sm text-ink"
              />
              <button
                type="button"
                onClick={() => updateRate('IQD', iqdRate)}
                className="rounded-xl bg-scania-navy px-4 py-2 text-xs font-extrabold text-white"
              >
                ثبت نرخ دینار (IQD)
              </button>
            </div>
          </div>
        </section>

        {/* Quick Add Product with Auto-Finglish SEO Slug */}
        <section className={`rounded-hero border p-6 shadow-soft ${dark ? 'border-slate-800 bg-slate-900' : 'border-line bg-white'}`}>
          <div className="mb-4 flex items-center gap-2">
            <AppIcon name="package" size={20} className="text-scania-blue" />
            <h2 className={`text-base font-black ${dark ? 'text-white' : 'text-scania-navy'}`}>
              افزودن سریع قطعه با تولید خودکار لینک فینگلیش سئوشده
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              placeholder="عنوان فارسی قطعه (مثلاً: فلت فرمان استوک اسکانیا)"
              value={newProd.titleFa}
              onChange={(e) => setNewProd({ ...newProd, titleFa: e.target.value })}
              className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs text-ink"
            />
            <input
              dir="ltr"
              placeholder="OEM Part Number (e.g. 1859661)"
              value={newProd.partNumber}
              onChange={(e) => setNewProd({ ...newProd, partNumber: e.target.value })}
              className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-left font-mono text-xs text-ink"
            />
          </div>

          <div className="mt-3 rounded-xl border border-dashed border-blue-300 bg-scania-ice/60 px-4 py-2.5 text-xs text-scania-navy">
            پیش‌نمایش لینک سئوشده (Finglish URL):{' '}
            <strong className="font-mono text-scania-blue" dir="ltr">
              /product/{slugPreview}
            </strong>
          </div>
        </section>
      </div>
    </div>
  );
}
