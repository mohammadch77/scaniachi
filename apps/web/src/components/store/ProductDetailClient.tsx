'use client';

import React, { useState } from 'react';
import { formatMoney } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';
import type { ProductDto } from '@/lib/api/types';

export function ProductDetailClient({ product }: { product: ProductDto }) {
  const { currency, locale, fx, addToCart, showToast } = useStore();
  const [mediaTab, setMediaTab] = useState<'photo1' | 'photo2' | 'video'>('photo1');
  const [detailTab, setDetailTab] = useState<'specs' | 'desc' | 'reviews'>('specs');
  const [qty, setQty] = useState(1);

  const title = locale === 'ar' && product.titleAr ? product.titleAr : product.titleFa;
  const discountPct =
    product.compareAtPriceToman && product.compareAtPriceToman > product.priceToman
      ? Math.round(((product.compareAtPriceToman - product.priceToman) / product.compareAtPriceToman) * 100)
      : 0;

  function copyPartNumber() {
    navigator.clipboard?.writeText(product.partNumber);
    showToast(`شماره‌ی فنی ${product.partNumber} کپی شد!`);
  }

  return (
    <>
      <div className="mb-10 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Gallery & Video Viewer */}
        <div className="rounded-hero border border-line bg-white p-4 shadow-soft lg:col-span-5">
          <div className="relative mb-3 flex h-80 flex-col items-center justify-center rounded-panel border border-line bg-surface-canvas p-4 text-center">
            <div className="absolute right-3 top-3 flex gap-1.5">
              <span className="rounded-full border border-blue-200 bg-scania-ice px-2.5 py-0.5 text-[11px] font-extrabold text-scania-blue">
                استوک اروپایی اصلی
              </span>
              {discountPct > 0 && (
                <span className="rounded-full bg-scania-red px-2.5 py-0.5 text-[11px] font-black text-white">
                  ٪{discountPct.toLocaleString('fa-IR')} تخفیف
                </span>
              )}
            </div>

            {mediaTab === 'video' ? (
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-scania-blue text-white shadow-card">
                  <AppIcon name="play" size={28} />
                </div>
                <strong className="text-sm font-black text-scania-navy">ویدیوی واقعی تست سلامت قطعه</strong>
                <span className="text-xs text-ink-muted">آماده پخش از سرور داخلی (بدون فیلتر و بدون وابستگی خارجی)</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-line bg-white text-scania-blue shadow-soft">
                  <AppIcon name="cpu" size={44} />
                </div>
                <strong className="text-sm font-bold text-scania-navy">
                  {mediaTab === 'photo1' ? 'نمای اصلی قطعه با لیبل OEM اسکانیا' : 'نمای نزدیک سوکت، پین‌ها و شماره‌ی فنی'}
                </strong>
                <span className="rounded-lg bg-scania-navy px-3 py-1 font-mono text-xs font-bold text-white">
                  SCANIA OEM: {product.partNumber}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'photo1', label: 'تصویر اصلی', icon: 'package' as const },
              { id: 'photo2', label: 'لیبل و سوکت‌ها', icon: 'verified' as const },
              { id: 'video', label: 'ویدیوی تست', icon: 'video' as const },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMediaTab(m.id as typeof mediaTab)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                  mediaTab === m.id
                    ? 'border-scania-blue bg-scania-ice text-scania-blue'
                    : 'border-line bg-white text-ink-soft hover:border-scania-blue'
                }`}
              >
                <AppIcon name={m.icon} size={15} />
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Technical Details & Buy Box */}
        <div className="flex flex-col justify-between rounded-hero border border-line bg-white p-6 shadow-soft lg:col-span-7">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-extrabold text-emerald-700">
                <AppIcon name="check" size={13} />
                {product.stockQty > 0 ? `موجود در انبار (${product.stockQty} عدد)` : 'ناموجود'}
              </span>
              <button
                type="button"
                onClick={copyPartNumber}
                className="inline-flex items-center gap-1.5 rounded-full bg-scania-navy px-3 py-0.5 font-mono text-xs font-bold text-white transition hover:bg-scania-blue"
              >
                <AppIcon name="copy" size={12} />
                Part No: {product.partNumber}
              </button>
            </div>

            <h1 className="mb-3 text-xl font-black leading-snug text-scania-navy sm:text-2xl">{title}</h1>
            {product.shortDescFa && <p className="mb-4 text-sm leading-7 text-ink-soft">{product.shortDescFa}</p>}

            {/* Scania Ice Blue Authenticity Banner */}
            <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-blue-200 border-r-4 border-r-scania-blue bg-scania-ice px-4 py-3 text-xs font-extrabold text-scania-navy">
              <AppIcon name="shield" size={18} className="shrink-0 text-scania-blue" />
              <span>تضمین اصالت استوک اروپایی، سلامت تست‌شده توسط کارشناس اسکانیاچی و ارسال سریع به ایران و عراق</span>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <span className="block text-[11px] text-ink-muted">مدل‌های سازگار اسکانیا</span>
                <strong className="font-mono text-xs text-scania-navy">{product.compatibleModels.join(' · ')}</strong>
              </div>
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <span className="block text-[11px] text-ink-muted">ضمانت و مهلت تست</span>
                <strong className="text-xs text-scania-navy">{product.warrantyFa || '۴۸ ساعت مهلت تست فنی'}</strong>
              </div>
            </div>
          </div>

          <div className="rounded-panel border border-blue-200 bg-surface-canvas p-4">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="block text-xs text-ink-muted">قیمت به‌روز (متصل به نرخ ارز):</span>
                {product.compareAtPriceToman && (
                  <span className="block text-xs text-ink-muted line-through tabular-nums">
                    {formatMoney(product.compareAtPriceToman, currency, fx, locale)}
                  </span>
                )}
                <strong className="text-2xl font-black text-scania-navy tabular-nums">
                  {formatMoney(product.priceToman, currency, fx, locale)}
                </strong>
              </div>
              <div className="text-left font-mono text-xs text-ink-soft">
                <div>≈ {formatMoney(product.priceToman, 'USD', fx, 'fa')}</div>
                <div>≈ {formatMoney(product.priceToman, 'IQD', fx, 'fa')}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-line-strong bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-8 w-8 rounded-full font-black text-scania-navy hover:bg-scania-ice"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-black tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stockQty || 10, q + 1))}
                  className="h-8 w-8 rounded-full font-black text-scania-navy hover:bg-scania-ice"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={product.stockQty === 0}
                onClick={() => addToCart(product, qty)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-scania-blue px-6 py-3 text-sm font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
              >
                <AppIcon name="cart" size={18} />
                افزودن به سبد خرید
              </button>

              <a
                href={`https://wa.me/989153441442?text=${encodeURIComponent(`سلام، استعلام قطعه ${product.titleFa} با کد فنی ${product.partNumber}`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-emerald-700"
              >
                <AppIcon name="whatsapp" size={16} />
                استعلام واتساپ
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Specs / Description / Reviews Tabs */}
      <section className="mb-12 rounded-hero border border-line bg-white p-6 shadow-soft">
        <div className="mb-5 flex flex-wrap gap-2 border-b border-line pb-3">
          {[
            { id: 'specs', label: 'مشخصات فنی قطعه' },
            { id: 'desc', label: 'توضیحات تکمیلی' },
            { id: 'reviews', label: `دیدگاه مشتریان (${product.reviews?.length ?? 0})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDetailTab(t.id as typeof detailTab)}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                detailTab === t.id
                  ? 'bg-scania-blue text-white'
                  : 'bg-surface-canvas text-ink-soft hover:bg-scania-ice hover:text-scania-blue'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {detailTab === 'specs' && (
          <div className="overflow-hidden rounded-xl border border-line">
            <table className="w-full text-right text-xs">
              <tbody>
                <tr className="border-b border-line bg-surface-canvas">
                  <th className="w-1/3 p-3 font-extrabold text-scania-navy">شماره فنی (OEM Part Number)</th>
                  <td className="p-3 font-mono font-bold text-scania-blue">{product.partNumber}</td>
                </tr>
                <tr className="border-b border-line">
                  <th className="p-3 font-extrabold text-scania-navy">مدل‌های سازگار</th>
                  <td className="p-3 font-mono">{product.compatibleModels.join(' · ')}</td>
                </tr>
                {product.specsJson &&
                  Object.entries(product.specsJson).map(([k, v], idx) => (
                    <tr key={k} className={`border-b border-line last:border-none ${idx % 2 === 0 ? 'bg-surface-canvas' : ''}`}>
                      <th className="p-3 font-extrabold text-scania-navy">{k}</th>
                      <td className="p-3 text-ink-soft">{v}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {detailTab === 'desc' && (
          <p className="text-sm leading-8 text-ink-soft">{product.descriptionFa}</p>
        )}

        {detailTab === 'reviews' && (
          <div className="space-y-3 text-sm text-ink-soft">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((r) => (
                <div key={r.id} className="rounded-xl border border-line bg-surface-card p-4">
                  <strong className="text-scania-navy">{r.user.fullName}</strong>
                  <p className="mt-1 text-xs leading-6">{r.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-ink-muted">هنوز دیدگاهی برای این قطعه ثبت نشده است.</p>
            )}
          </div>
        )}
      </section>

      {/* Mobile Sticky Checkout Bar (Pashik Style) */}
      <div className="fixed bottom-14 left-0 right-0 z-30 flex items-center justify-between border-t border-line bg-white px-4 py-2.5 shadow-float md:hidden">
        <div>
          <span className="block text-[10px] text-ink-muted">قیمت نهایی</span>
          <strong className="text-sm font-black text-scania-navy tabular-nums">
            {formatMoney(product.priceToman, currency, fx, locale)}
          </strong>
        </div>
        <button
          type="button"
          onClick={() => addToCart(product, qty)}
          className="rounded-full bg-scania-blue px-5 py-2.5 text-xs font-extrabold text-white"
        >
          افزودن به سبد خرید
        </button>
      </div>
    </>
  );
}
