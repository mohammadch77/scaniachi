'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatMoney } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { BrandedProductImage } from '@/components/store/BrandedProductImage';
import { ProductCard } from '@/components/store/ProductCard';
import { useStore } from '@/context/store-context';
import type { ProductDto } from '@/lib/api/types';

export function ProductDetailClient({
  product,
  related = [],
}: {
  product: ProductDto;
  related?: ProductDto[];
}) {
  const { currency, locale, isEn, fx, settings, addToCart, showToast } = useStore();
  const images = (product.media || []).filter((m) => m.type === 'IMAGE');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [detailTab, setDetailTab] = useState<'specs' | 'desc' | 'faqs' | 'reviews'>('specs');
  const [qty, setQty] = useState(1);

  const title = isEn && product.titleEn ? product.titleEn : product.titleFa;
  const shortDesc = isEn && product.shortDescEn ? product.shortDescEn : product.shortDescFa;
  const description = isEn && product.descriptionEn ? product.descriptionEn : product.descriptionFa;
  const warranty = isEn
    ? product.warrantyEn || '48-Hour Technical Test Warranty'
    : product.warrantyFa || '۴۸ ساعت مهلت تست فنی';
  const catName = product.category
    ? isEn && product.category.nameEn
      ? product.category.nameEn
      : product.category.nameFa
    : '';
  const specs = isEn && product.specsEnJson ? product.specsEnJson : product.specsJson;
  const faqs = isEn && product.faqsEnJson?.length ? product.faqsEnJson : product.faqsJson;
  const tags = isEn && product.tagsEn?.length ? product.tagsEn : product.tags;
  const primaryPhone = (settings.phones?.[0]?.number || '09153441442').replace(/^0/, '');

  const discountPct =
    product.compareAtPriceToman && product.compareAtPriceToman > product.priceToman
      ? Math.round(((product.compareAtPriceToman - product.priceToman) / product.compareAtPriceToman) * 100)
      : 0;

  function copyPartNumber() {
    navigator.clipboard?.writeText(product.partNumber);
    showToast(isEn ? `Part Number ${product.partNumber} copied!` : `شماره‌ی فنی ${product.partNumber} کپی شد!`);
  }

  return (
    <>
      <nav className="mb-4 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
        <Link href="/" className="hover:text-scania-blue">{isEn ? 'Home' : 'خانه'}</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link href={`/category/${product.category.slug}`} className="hover:text-scania-blue">
              {catName}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="font-bold text-scania-navy">{title}</span>
      </nav>

      <div className="mb-10 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Gallery & Video Viewer */}
        <div className="rounded-hero border border-line bg-white p-4 shadow-soft lg:col-span-5">
          <div className="relative mb-3">
            <div className={`absolute top-3 z-10 flex gap-1.5 ${isEn ? 'left-3' : 'right-3'}`}>
              <span className="rounded-full border border-blue-200 bg-scania-ice px-2.5 py-0.5 text-[11px] font-extrabold text-scania-blue">
                {isEn ? 'Genuine EU Used' : 'استوک اروپایی اصلی'}
              </span>
              {discountPct > 0 && (
                <span className="rounded-full bg-scania-red px-2.5 py-0.5 text-[11px] font-black text-white">
                  {isEn ? `-${discountPct}% OFF` : `٪${discountPct.toLocaleString('fa-IR')} تخفیف`}
                </span>
              )}
            </div>

            {showVideo ? (
              <div className="flex h-72 flex-col items-center justify-center gap-2 rounded-xl border border-blue-200 bg-gradient-to-b from-white to-scania-ice p-4 text-center sm:h-80">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-scania-blue text-white shadow-card">
                  <AppIcon name="play" size={28} />
                </div>
                <strong className="text-sm font-black text-scania-navy">
                  {isEn ? 'Real Part Technical Inspection Video' : 'ویدیوی واقعی تست سلامت قطعه'}
                </strong>
                <span className="text-xs text-ink-muted">
                  {isEn
                    ? 'Self-hosted inspection stream directly from ScaniaChi servers'
                    : 'آماده پخش از سرور داخلی (بدون فیلتر و بدون وابستگی خارجی)'}
                </span>
              </div>
            ) : (
              <BrandedProductImage
                src={images[selectedIdx]?.url}
                alt={isEn ? `${title} - OEM ${product.partNumber}` : images[selectedIdx]?.altFa || `${product.titleFa} - کد فنی ${product.partNumber}`}
                partNumber={product.partNumber}
                size="detail"
              />
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {images.length > 0 ? (
              images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setShowVideo(false);
                    setSelectedIdx(idx);
                  }}
                  className={`flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border bg-scania-ice/50 p-1 transition ${
                    !showVideo && selectedIdx === idx
                      ? 'border-2 border-scania-blue ring-2 ring-blue-100'
                      : 'border-line hover:border-scania-blue'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={`${title} #${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </button>
              ))
            ) : (
              <button
                type="button"
                onClick={() => setShowVideo(false)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold ${
                  !showVideo ? 'border-scania-blue bg-scania-ice text-scania-blue' : 'border-line bg-white'
                }`}
              >
                <AppIcon name="package" size={15} />
                {isEn ? 'Main Photo' : 'تصویر اصلی'}
              </button>
            )}
            {product.hasVideo && (
              <button
                type="button"
                onClick={() => setShowVideo(true)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  showVideo
                    ? 'border-scania-blue bg-scania-ice text-scania-blue'
                    : 'border-line bg-white text-ink-soft hover:border-scania-blue'
                }`}
              >
                <AppIcon name="video" size={15} />
                {isEn ? 'Test Video' : 'ویدیوی تست'}
              </button>
            )}
          </div>
        </div>

        {/* Technical Details & Buy Box */}
        <div className="flex flex-col justify-between rounded-hero border border-line bg-white p-5 shadow-soft sm:p-6 lg:col-span-7">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-extrabold text-emerald-700">
                <AppIcon name="check" size={13} />
                {product.stockQty > 0
                  ? isEn
                    ? `In Stock (${product.stockQty} available)`
                    : `موجود در انبار (${product.stockQty} عدد)`
                  : isEn
                    ? 'Out of Stock'
                    : 'ناموجود'}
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

            <h1 className="mb-3 text-lg font-black leading-snug text-scania-navy sm:text-2xl">{title}</h1>
            {shortDesc && <p className="mb-4 text-xs leading-7 text-ink-soft sm:text-sm">{shortDesc}</p>}

            {/* Scania Ice Blue Authenticity Banner */}
            <div
              className={`mb-2.5 flex items-center gap-2.5 rounded-xl border border-blue-200 bg-scania-ice px-4 py-3 text-xs font-extrabold text-scania-navy ${
                isEn ? 'border-l-4 border-l-scania-blue' : 'border-r-4 border-r-scania-blue'
              }`}
            >
              <AppIcon name="shield" size={18} className="shrink-0 text-scania-blue" />
              <span>
                {isEn
                  ? 'Genuine European Used Authenticity Guarantee — Bench-Tested by ScaniaChi Engineers with Fast Dispatch'
                  : 'تضمین اصالت استوک اروپایی، سلامت تست‌شده توسط کارشناس اسکانیاچی و ارسال سریع به سراسر کشور'}
              </span>
            </div>

            {/* Matching Red Erbil Direct Purchase Box */}
            {settings.header?.showErbilBanner !== false && (
              <a
                href={`tel:${settings.header?.erbilPhone || '09153441442'}`}
                className={`mb-4 flex items-center justify-between gap-2.5 rounded-xl border border-red-200 bg-scania-redSoft px-4 py-3 text-xs font-black text-scania-red transition hover:border-scania-red hover:bg-red-100/70 ${
                  isEn ? 'border-l-4 border-l-scania-red' : 'border-r-4 border-r-scania-red'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-scania-red text-white">
                    <AppIcon name="check" size={13} strokeWidth={3} />
                  </span>
                  <span>
                    {isEn
                      ? settings.header?.erbilTextEn || 'Direct Purchase from Erbil: 09153441442'
                      : settings.header?.erbilTextFa || 'خرید مستقیم از اربیل ۰۹۱۵۳۴۴۱۴۴۲'}
                  </span>
                </span>
                <AppIcon name="phone" size={15} className="shrink-0 text-scania-red" />
              </a>
            )}

            <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <span className="block text-[11px] text-ink-muted">
                  {isEn ? 'Compatible Scania Models' : 'مدل‌های سازگار اسکانیا'}
                </span>
                <strong className="font-mono text-xs text-scania-navy">{product.compatibleModels.join(' · ')}</strong>
              </div>
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <span className="block text-[11px] text-ink-muted">
                  {isEn ? 'Warranty & Test Period' : 'ضمانت و مهلت تست'}
                </span>
                <strong className="text-xs text-scania-navy">{warranty}</strong>
              </div>
            </div>
          </div>

          <div className="rounded-panel border border-blue-200 bg-surface-canvas p-4">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="block text-xs text-ink-muted">
                  {isEn ? 'Live Price (Synced with USD Rate):' : 'قیمت به‌روز (متصل به نرخ لحظه‌ای دلار):'}
                </span>
                {product.compareAtPriceToman && (
                  <span className="block text-xs text-ink-muted line-through tabular-nums">
                    {formatMoney(product.compareAtPriceToman, currency, fx, locale)}
                  </span>
                )}
                <strong className="text-xl font-black text-scania-navy tabular-nums sm:text-2xl">
                  {formatMoney(product.priceToman, currency, fx, locale)}
                </strong>
              </div>
              <div className="font-mono text-xs font-bold text-scania-blue">
                ≈ {formatMoney(product.priceToman, 'USD', fx, 'en')} USD
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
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
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-scania-blue px-5 py-3 text-xs font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50 sm:text-sm"
              >
                <AppIcon name="cart" size={18} />
                {isEn ? 'Add to Cart' : 'افزودن به سبد خرید'}
              </button>

              <a
                href={`https://wa.me/98${primaryPhone}?text=${encodeURIComponent(
                  isEn
                    ? `Hello, inquiry for ${title} (Part No: ${product.partNumber})`
                    : `سلام، استعلام قطعه ${product.titleFa} با کد فنی ${product.partNumber}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-emerald-700"
              >
                <AppIcon name="whatsapp" size={16} />
                {isEn ? 'WhatsApp' : 'استعلام واتساپ'}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Specs / Description / FAQs / Reviews Tabs */}
      <section className="mb-12 rounded-hero border border-line bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-5 flex flex-wrap gap-2 border-b border-line pb-3">
          {[
            { id: 'specs', label: isEn ? 'Technical Specs' : 'مشخصات فنی قطعه' },
            { id: 'desc', label: isEn ? 'Full Description' : 'توضیحات تکمیلی' },
            { id: 'faqs', label: isEn ? `FAQs (${faqs?.length ?? 0})` : `سوالات متداول (${faqs?.length ?? 0})` },
            { id: 'reviews', label: isEn ? `Reviews (${product.reviews?.length ?? 0})` : `دیدگاه مشتریان (${product.reviews?.length ?? 0})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDetailTab(t.id as typeof detailTab)}
              className={`rounded-full px-3.5 py-2 text-xs font-extrabold transition ${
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
            <table className={`w-full text-xs ${isEn ? 'text-left' : 'text-right'}`}>
              <tbody>
                <tr className="border-b border-line bg-surface-canvas">
                  <th className="w-1/3 p-3 font-extrabold text-scania-navy">
                    {isEn ? 'OEM Part Number' : 'شماره فنی (OEM Part Number)'}
                  </th>
                  <td className="p-3 font-mono font-bold text-scania-blue">{product.partNumber}</td>
                </tr>
                <tr className="border-b border-line">
                  <th className="p-3 font-extrabold text-scania-navy">
                    {isEn ? 'Compatible Models' : 'مدل‌های سازگار'}
                  </th>
                  <td className="p-3 font-mono">{product.compatibleModels.join(' · ')}</td>
                </tr>
                {specs &&
                  Object.entries(specs).map(([k, v], idx) => (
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
          <div className="space-y-4">
            <p className="text-sm leading-8 text-ink-soft">{description}</p>
            {tags && tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <span className="text-xs font-extrabold text-scania-navy">{isEn ? 'Tags:' : 'برچسب‌ها:'}</span>
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-blue-200 bg-scania-ice px-3 py-1 text-[11px] font-bold text-scania-blue"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {detailTab === 'faqs' && (
          <div className="space-y-3">
            {faqs && faqs.length > 0 ? (
              faqs.map((faq, idx) => (
                <div key={idx} className="rounded-xl border border-line bg-surface-canvas p-4">
                  <h3 className="text-xs font-black text-scania-navy">
                    {isEn ? `Q: ${faq.question}` : `پرسش: ${faq.question}`}
                  </h3>
                  <p className="mt-1.5 text-xs leading-6 text-ink-soft">{faq.answer}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-ink-muted">
                {isEn ? 'No FAQs have been added for this part yet.' : 'سوال متداولی برای این قطعه ثبت نشده است.'}
              </p>
            )}
          </div>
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
              <p className="text-xs text-ink-muted">
                {isEn ? 'No customer reviews for this part yet.' : 'هنوز دیدگاهی برای این قطعه ثبت نشده است.'}
              </p>
            )}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-black text-scania-navy">
            {isEn ? 'Related Scania Parts' : 'قطعات مرتبط اسکانیا'}
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Checkout Bar */}
      <div className="fixed bottom-12 left-0 right-0 z-30 flex items-center justify-between border-t border-line bg-white px-4 py-2 shadow-float md:hidden">
        <div>
          <span className="block text-[10px] text-ink-muted">{isEn ? 'Price' : 'قیمت نهایی'}</span>
          <strong className="text-sm font-black text-scania-navy tabular-nums">
            {formatMoney(product.priceToman, currency, fx, locale)}
          </strong>
        </div>
        <button
          type="button"
          disabled={product.stockQty === 0}
          onClick={() => addToCart(product, qty)}
          className="rounded-full bg-scania-blue px-5 py-2 text-xs font-extrabold text-white disabled:opacity-50"
        >
          {isEn ? 'Add to Cart' : 'افزودن به سبد خرید'}
        </button>
      </div>
    </>
  );
}
