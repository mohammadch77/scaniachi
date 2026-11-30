'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SITE_BRAND, type CurrencyCode } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';
import { API_BASE, FALLBACK_CATEGORIES } from '@/lib/api/client';
import { OtpAuthModal } from '@/components/auth/OtpAuthModal';

interface SuggestItem {
  slug: string;
  titleFa: string;
  partNumber: string;
}

export function SiteHeader() {
  const router = useRouter();
  const { currency, setCurrency, locale, setLocale, fx, cartCount, setAuthModalOpen } = useStore();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestItem[]>([]);
  const [openSuggest, setOpenSuggest] = useState(false);

  async function handleSearchChange(val: string) {
    setQuery(val);
    if (val.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/catalog/search/suggest?q=${encodeURIComponent(val.trim())}`);
      if (res.ok) {
        const data = (await res.json()) as { items: SuggestItem[] };
        setSuggestions(data.items);
        setOpenSuggest(true);
      }
    } catch {
      // Offline fallback: user can submit directly
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOpenSuggest(false);
    router.push(`/category/all${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-md">
        {/* Top Utility Strip */}
        <div className="bg-scania-navy text-xs text-blue-100">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <AppIcon name="phone" size={13} className="text-scania-sky" />
                <span>مشاوره فوری:</span>
                <a href="tel:09153441442" className="font-mono font-bold text-white hover:underline" dir="ltr">
                  09153441442
                </a>
                <span className="hidden sm:inline text-blue-300">|</span>
                <a href="tel:09153528042" className="hidden sm:inline font-mono font-bold text-white hover:underline" dir="ltr">
                  09153528042
                </a>
              </span>
              <span className="hidden lg:inline text-blue-200">
                نرخ لحظه‌ای: دلار <strong className="text-white tabular-nums">{fx.USD.toLocaleString('fa-IR')}</strong> ت · دینار{' '}
                <strong className="text-white tabular-nums">{fx.IQD.toLocaleString('fa-IR')}</strong> ت
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-full bg-white/10 p-0.5">
                {(['IRT', 'USD', 'IQD'] as CurrencyCode[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                      currency === cur ? 'bg-white text-scania-navy' : 'text-blue-100 hover:text-white'
                    }`}
                  >
                    {cur === 'IRT' ? 'تومان' : cur === 'USD' ? 'USD' : 'دینار'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setLocale(locale === 'fa' ? 'ar' : 'fa')}
                className="inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-white/10"
              >
                <AppIcon name="globe" size={12} />
                {locale === 'fa' ? 'العربية' : 'فارسی'}
              </button>
            </div>
          </div>
        </div>

        {/* Main Single-Row Utility Header (Pashik Style in Scania Blue & White) */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 shrink-0" aria-label={SITE_BRAND.nameFa}>
            <img
              src="/images/brand/logo-wordmark.jpg"
              alt="فروشگاه قطعات استوک اسکانیاچی"
              className="h-11 w-auto object-contain mix-blend-multiply sm:h-12"
            />
          </Link>

          <form onSubmit={handleSearchSubmit} className="relative order-3 w-full md:order-2 md:max-w-xl md:flex-1">
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-scania-blue">
              <AppIcon name="search" size={18} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => suggestions.length > 0 && setOpenSuggest(true)}
              onBlur={() => setTimeout(() => setOpenSuggest(false), 180)}
              placeholder={
                locale === 'ar'
                  ? 'ابحث بالاسم أو رقم القطعة OEM (مثل 1859661) أو طراز سكانيا...'
                  : 'جستجو با نام قطعه، شماره فنی (مثلاً 1859661) یا مدل اسکانیا...'
              }
              className="w-full rounded-full border border-line bg-surface-canvas py-2.5 pl-4 pr-11 text-sm text-ink outline-none transition focus:border-scania-blue focus:bg-white focus:ring-4 focus:ring-scania-blue/10"
            />
            {openSuggest && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-card border border-line bg-white p-2 shadow-float">
                {suggestions.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/product/${s.slug}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-bold text-ink hover:bg-scania-ice"
                  >
                    <span>{s.titleFa}</span>
                    <span className="rounded bg-scania-ice px-2 py-0.5 font-mono text-[11px] text-scania-blue">
                      {s.partNumber}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </form>

          <div className="order-2 flex items-center gap-2 md:order-3">
            <Link
              href="/account"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-card text-scania-navy transition hover:border-scania-blue hover:bg-scania-ice hover:text-scania-blue"
              aria-label="پنل کاربری و کیف پول"
            >
              <AppIcon name="wallet" size={18} />
            </Link>
            <Link
              href="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-card text-scania-navy transition hover:border-scania-blue hover:bg-scania-ice hover:text-scania-blue"
              aria-label="سبد خرید"
            >
              <AppIcon name="cart" size={19} />
              {cartCount > 0 && (
                <span className="absolute -left-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-scania-red px-1 text-[10px] font-black text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-scania-blue px-4 py-2.5 text-xs font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover"
            >
              <AppIcon name="user" size={15} />
              <span>{locale === 'ar' ? 'دخول / تسجيل' : 'ورود / عضویت'}</span>
            </button>
          </div>
        </div>

        {/* Desktop Category Bar (Finglish SEO Links) */}
        <nav aria-label="دسته‌بندی قطعات اسکانیا" className="hidden border-t border-line bg-white md:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4">
            <div className="flex items-center gap-1 overflow-x-auto">
              <Link
                href="/category/all"
                className="whitespace-nowrap border-b-2 border-transparent px-3 py-2.5 text-xs font-bold text-ink-soft transition hover:border-scania-blue hover:text-scania-blue"
              >
                همه‌ی قطعات
              </Link>
              {FALLBACK_CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className="whitespace-nowrap border-b-2 border-transparent px-3 py-2.5 text-xs font-bold text-ink-soft transition hover:border-scania-blue hover:text-scania-blue"
                >
                  {locale === 'ar' && c.nameAr ? c.nameAr : c.nameFa}
                </Link>
              ))}
              <Link
                href="/category/all?sort=discount"
                className="inline-flex items-center gap-1 whitespace-nowrap px-3 py-2.5 text-xs font-extrabold text-scania-red"
              >
                <AppIcon name="flame" size={14} />
                جشنواره‌ی تخفیف
              </Link>
            </div>
            <Link
              href="/request-part"
              className="shrink-0 rounded-full border border-blue-200 bg-scania-ice px-3.5 py-1.5 text-xs font-extrabold text-scania-blue transition hover:bg-scania-blue hover:text-white"
            >
              + ثبت درخواست قطعه‌ی ناموجود
            </Link>
          </div>
        </nav>
      </header>

      {/* Mobile Sticky Bottom Tab Bar (Pashik + Hesam UX) */}
      <nav
        aria-label="ناوبری موبایل"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 py-2 text-center text-[10px] font-bold text-ink-muted backdrop-blur md:hidden"
      >
        <Link href="/" className="flex flex-col items-center gap-0.5 text-scania-blue">
          <AppIcon name="home" size={19} />
          <span>خانه</span>
        </Link>
        <Link href="/category/all" className="flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="grid" size={19} />
          <span>دسته‌ها</span>
        </Link>
        <Link href="/request-part" className="flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="plus" size={19} />
          <span>درخواست</span>
        </Link>
        <Link href="/cart" className="relative flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="cart" size={19} />
          <span>سبد ({cartCount})</span>
        </Link>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="flex flex-col items-center gap-0.5 hover:text-scania-blue"
        >
          <AppIcon name="user" size={19} />
          <span>حساب</span>
        </button>
      </nav>

      <OtpAuthModal />
    </>
  );
}
