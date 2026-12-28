'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatMoney, SITE_BRAND } from '@scaniachi/shared';
import { AppIcon, type IconName } from '@/components/icons';
import { useStore } from '@/context/store-context';
import type { CategoryDto } from '@/lib/api/types';

function pickCategoryIcon(key?: string | null): IconName {
  if (
    key === 'cpu' ||
    key === 'sliders' ||
    key === 'compass' ||
    key === 'cog' ||
    key === 'wrench' ||
    key === 'truck' ||
    key === 'shield' ||
    key === 'sparkles'
  ) {
    return key;
  }
  return 'package';
}

export function DesktopMegaMenu({
  categories,
  open,
  onClose,
}: {
  categories: CategoryDto[];
  open: boolean;
  onClose: () => void;
}) {
  const { isEn, currency, locale, fx } = useStore();
  const [activeSlug, setActiveSlug] = useState<string>(categories[0]?.slug || '');

  if (!open) return null;

  const activeCat = categories.find((c) => c.slug === activeSlug) || categories[0];

  return (
    <>
      {/* Subtle dark backdrop under Mega Menu */}
      <div
        className="fixed inset-0 top-[116px] z-30 bg-scania-deep/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="absolute left-0 right-0 top-full z-50 border-t border-blue-100 bg-white shadow-float">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="grid grid-cols-12 overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
            {/* Category Sidebar Rail (Scrollable cleanly for 16+ categories) */}
            <div className="col-span-4 max-h-[460px] overflow-y-auto border-l border-line bg-surface-canvas p-2.5 lg:col-span-3">
              <div className="mb-2 px-2.5 text-[10px] font-black uppercase tracking-wide text-ink-muted">
                {isEn ? 'Scania Part Groups' : 'گروه‌های تخصصی قطعات اسکانیا'}
              </div>
              <ul className="space-y-1">
                {categories.map((cat) => {
                  const isActive = activeCat?.slug === cat.slug;
                  return (
                    <li key={cat.slug}>
                      <Link
                        href={`/category/${cat.slug}`}
                        onMouseEnter={() => setActiveSlug(cat.slug)}
                        onClick={onClose}
                        className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
                          isActive
                            ? 'bg-white text-scania-blue shadow-soft ring-1 ring-blue-200'
                            : 'text-ink-soft hover:bg-white/70 hover:text-scania-navy'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${
                              isActive ? 'bg-scania-blue text-white' : 'bg-scania-ice text-scania-blue'
                            }`}
                          >
                            <AppIcon name={pickCategoryIcon(cat.iconKey)} size={15} />
                          </span>
                          <span className="truncate">{isEn && cat.nameEn ? cat.nameEn : cat.nameFa}</span>
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isActive ? 'bg-scania-ice text-scania-blue' : 'bg-white text-ink-muted'
                          }`}
                        >
                          {cat._count?.products ?? cat.products?.length ?? 0}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Active Category Visual Spotlight */}
            <div className="col-span-8 flex flex-col justify-between p-5 lg:col-span-9">
              {activeCat && (
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                    <div>
                      <h3 className="text-base font-black text-scania-navy">
                        {isEn && activeCat.nameEn ? activeCat.nameEn : activeCat.nameFa}
                      </h3>
                      {(activeCat.descriptionFa || activeCat.descriptionEn) && (
                        <p className="mt-0.5 text-xs text-ink-muted line-clamp-1">
                          {isEn && activeCat.descriptionEn ? activeCat.descriptionEn : activeCat.descriptionFa}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/category/${activeCat.slug}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white transition hover:bg-scania-blueHover"
                    >
                      {isEn ? 'View All in Category' : 'مشاهده‌ی همه‌ی این دسته'}
                      <AppIcon name="arrowLeft" size={13} className={isEn ? 'rotate-180' : ''} />
                    </Link>
                  </div>

                  {activeCat.products && activeCat.products.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                      {activeCat.products.slice(0, 6).map((p) => {
                        const img = p.media?.[0]?.url;
                        return (
                          <Link
                            key={p.id}
                            href={`/product/${p.slug}`}
                            onClick={onClose}
                            className="group flex items-center gap-3 rounded-xl border border-line bg-surface-card p-2.5 transition hover:border-scania-blue hover:bg-white hover:shadow-soft"
                          >
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-blue-100 bg-gradient-to-b from-white to-scania-ice p-1">
                              {img ? (
                                <img
                                  src={img}
                                  alt={p.media?.[0]?.altFa || p.titleFa}
                                  className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-105"
                                />
                              ) : (
                                <AppIcon name={pickCategoryIcon(activeCat.iconKey)} size={22} className="text-scania-blue" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <strong className="line-clamp-2 text-[11px] font-extrabold leading-5 text-scania-navy group-hover:text-scania-blue">
                                {isEn && p.titleEn ? p.titleEn : p.titleFa}
                              </strong>
                              <div className="mt-1 flex flex-col gap-0.5">
                                <span dir="ltr" className="w-fit font-mono text-[10px] font-bold text-ink-muted">
                                  {p.partNumber}
                                </span>
                                {p.priceToman ? (
                                  <span className="text-[11px] font-black text-scania-blue tabular-nums">
                                    {formatMoney(p.priceToman, currency, fx, locale)}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-blue-200 bg-scania-ice/40 p-8 text-center">
                      <AppIcon name={pickCategoryIcon(activeCat.iconKey)} size={32} className="mb-2 text-scania-blue" />
                      <p className="mb-3 text-xs font-bold text-scania-navy">
                        {isEn
                          ? 'Looking for a specific part in this category?'
                          : 'قطعه‌ی مورد نظرتان در این دسته را پیدا نکردید؟'}
                      </p>
                      <Link
                        href="/request-part"
                        onClick={onClose}
                        className="rounded-full bg-scania-navy px-4 py-2 text-xs font-extrabold text-white hover:bg-scania-blue"
                      >
                        {isEn ? 'Submit Instant Inquiry' : 'استعلام فوری از انبار اسکانیاچی'}
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Quick Action Bar inside Mega Menu */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[11px]">
                <div className="flex flex-wrap items-center gap-4 font-bold text-ink-soft">
                  <Link href="/category/all?sort=discount" onClick={onClose} className="inline-flex items-center gap-1 text-scania-red hover:underline">
                    <AppIcon name="flame" size={13} />
                    {isEn ? 'Special Discounts' : 'جشنواره‌ی تخفیف‌ها'}
                  </Link>
                  <Link href="/request-part" onClick={onClose} className="inline-flex items-center gap-1 text-scania-blue hover:underline">
                    <AppIcon name="plus" size={13} />
                    {isEn ? 'Missing Part Inquiry' : 'استعلام قطعه‌ی ناموجود'}
                  </Link>
                  <Link href="/cooperation" onClick={onClose} className="inline-flex items-center gap-1 text-emerald-700 hover:underline">
                    <AppIcon name="user" size={13} />
                    {isEn ? 'Partner Program' : 'همکاری در فروش'}
                  </Link>
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-scania-navy">
                  <AppIcon name="shield" size={13} className="text-scania-blue" />
                  {isEn ? 'Genuine European Tested Parts' : 'تضمین اصالت اروپایی و مهلت تست فنی'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function MobileMegaDrawer({
  categories,
  open,
  onClose,
}: {
  categories: CategoryDto[];
  open: boolean;
  onClose: () => void;
}) {
  const { isEn, currency, setCurrency, locale, setLocale, fx, settings, user } = useStore();
  const [expandedSlug, setExpandedSlug] = useState<string | null>(categories[0]?.slug || null);
  const phones = settings.phones?.length ? settings.phones : SITE_BRAND.phones;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex md:hidden">
      {/* Blurred Backdrop */}
      <div className="fixed inset-0 bg-scania-deep/50 backdrop-blur-xs" onClick={onClose} aria-hidden="true" />

      {/* Slide-Over Panel */}
      <div className="relative z-10 flex h-full w-[86%] max-w-sm flex-col bg-white shadow-float">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-line bg-scania-navy px-4 py-3 text-white">
          <div className="rounded-lg bg-white px-2 py-1">
            <img src={settings.header.logoUrl || '/images/brand/logo-wordmark.jpg'} alt="ScaniaChi" className="h-7 w-auto object-contain" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close menu' : 'بستن منو'}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-sm font-black text-white"
          >
            ✕
          </button>
        </div>

        {/* Live USD + Currency + EN Switcher Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-scania-ice/70 px-4 py-2.5 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-bold text-scania-navy">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {isEn ? 'USD:' : 'دلار:'}{' '}
            <strong className="font-mono">{fx.USD.toLocaleString(isEn ? 'en-US' : 'fa-IR')}</strong>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrency(currency === 'IRT' ? 'USD' : 'IRT')}
              className="rounded-full border border-blue-200 bg-white px-2.5 py-0.5 font-extrabold text-scania-blue"
            >
              {currency === 'IRT' ? (isEn ? 'Toman' : 'تومان') : 'USD'}
            </button>
            <button
              type="button"
              onClick={() => setLocale(locale === 'fa' ? 'en' : 'fa')}
              className="rounded-full bg-scania-navy px-2.5 py-0.5 font-extrabold text-white"
            >
              {locale === 'fa' ? 'EN' : 'فارسی'}
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {/* Quick 2x2 Action Tiles */}
          <div className="grid grid-cols-2 gap-2 text-xs font-extrabold">
            <Link href="/category/all" onClick={onClose} className="flex items-center gap-2 rounded-xl border border-blue-200 bg-scania-ice p-2.5 text-scania-blue">
              <AppIcon name="grid" size={15} />
              {isEn ? 'Shop All' : 'همه‌ی قطعات'}
            </Link>
            <Link href="/category/all?sort=discount" onClick={onClose} className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-scania-red">
              <AppIcon name="flame" size={15} />
              {isEn ? 'Discounts' : 'تخفیف‌ها'}
            </Link>
            <Link href="/request-part" onClick={onClose} className="flex items-center gap-2 rounded-xl border border-line bg-surface-canvas p-2.5 text-scania-navy">
              <AppIcon name="plus" size={15} />
              {isEn ? 'Inquiry' : 'قطعه‌ی ناموجود'}
            </Link>
            <Link href="/cooperation" onClick={onClose} className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-emerald-700">
              <AppIcon name="user" size={15} />
              {isEn ? 'Cooperation' : 'همکاری فروش'}
            </Link>
          </div>

          {/* Accordion Mega Menu Categories */}
          <div>
            <div className="mb-2 text-[11px] font-black text-ink-muted">
              {isEn ? 'Browse by Category' : 'دسته‌بندی تخصصی قطعات'}
            </div>
            <div className="space-y-1.5">
              {categories.map((cat) => {
                const isOpen = expandedSlug === cat.slug;
                return (
                  <div key={cat.slug} className="overflow-hidden rounded-xl border border-line bg-white">
                    <button
                      type="button"
                      onClick={() => setExpandedSlug(isOpen ? null : cat.slug)}
                      className={`flex w-full items-center justify-between px-3 py-2.5 text-xs font-extrabold transition ${
                        isOpen ? 'bg-scania-ice text-scania-blue' : 'text-scania-navy'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <AppIcon name={pickCategoryIcon(cat.iconKey)} size={15} className="text-scania-blue" />
                        <span>{isEn && cat.nameEn ? cat.nameEn : cat.nameFa}</span>
                      </span>
                      <span className="text-[10px]">{isOpen ? '▲' : '▼'}</span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-line bg-surface-canvas p-2.5 space-y-2">
                        {cat.products && cat.products.length > 0 && (
                          <div className="space-y-1.5">
                            {cat.products.slice(0, 4).map((p) => (
                              <Link
                                key={p.id}
                                href={`/product/${p.slug}`}
                                onClick={onClose}
                                className="flex items-center gap-2.5 rounded-lg bg-white p-2 text-[11px] font-bold text-ink shadow-xs"
                              >
                                {p.media?.[0]?.url ? (
                                  <img
                                    src={p.media[0].url}
                                    alt={p.titleFa}
                                    className="h-9 w-9 shrink-0 rounded-md border border-blue-100 bg-scania-ice object-contain p-0.5"
                                  />
                                ) : (
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-scania-ice text-scania-blue">
                                    <AppIcon name={pickCategoryIcon(cat.iconKey)} size={15} />
                                  </span>
                                )}
                                <span className="line-clamp-2 flex-1 leading-4">
                                  {isEn && p.titleEn ? p.titleEn : p.titleFa}
                                </span>
                              </Link>
                            ))}
                          </div>
                        )}
                        <Link
                          href={`/category/${cat.slug}`}
                          onClick={onClose}
                          className="block rounded-lg bg-scania-blue py-1.5 text-center text-[11px] font-extrabold text-white"
                        >
                          {isEn ? 'View All in Category' : 'مشاهده‌ی همه‌ی قطعات این دسته'}
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Static Pages */}
          <div className="space-y-1 border-t border-line pt-3 text-xs font-bold text-ink-soft">
            <Link href="/blog" onClick={onClose} className="block rounded-lg px-2 py-2 hover:bg-scania-ice">
              • {isEn ? 'Technical Blog' : 'وبلاگ و راهنمای فنی'}
            </Link>
            <Link href="/about-scaniachi" onClick={onClose} className="block rounded-lg px-2 py-2 hover:bg-scania-ice">
              • {isEn ? 'About ScaniaChi' : 'درباره‌ی اسکانیاچی'}
            </Link>
            <Link href="/contact-scaniachi" onClick={onClose} className="block rounded-lg px-2 py-2 hover:bg-scania-ice">
              • {isEn ? 'Contact & Support' : 'تماس با ما و مشاوره'}
            </Link>
            <Link href="/account" onClick={onClose} className="block rounded-lg px-2 py-2 hover:bg-scania-ice">
              • {isEn ? 'Account & Cooperation Panel' : 'پنل کاربری و همکاری در فروش'}
            </Link>
          </div>
        </div>

        {/* Drawer Bottom Contact Bar */}
        <div className="border-t border-line bg-surface-canvas px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <a
              href={`tel:${phones[0]?.number || '09153441442'}`}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-scania-blue py-2 text-xs font-extrabold text-white"
            >
              <AppIcon name="phone" size={14} />
              <span dir="ltr" className="font-mono">{phones[0]?.number || '09153441442'}</span>
            </a>
            <Link
              href={user ? '/account' : '/auth'}
              onClick={onClose}
              className="max-w-[140px] truncate rounded-full border border-scania-navy bg-white px-4 py-2 text-xs font-extrabold text-scania-navy"
            >
              {user ? user.fullName : isEn ? 'Sign In' : 'ورود'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
