'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SITE_BRAND, type CurrencyCode } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';
import { API_BASE, FALLBACK_CATEGORIES } from '@/lib/api/client';
import { DesktopMegaMenu, MobileMegaDrawer } from '@/components/layout/MegaMenu';

interface SuggestItem {
  slug: string;
  titleFa: string;
  titleEn?: string | null;
  partNumber: string;
}

export function SiteHeader() {
  const router = useRouter();
  const {
    currency,
    setCurrency,
    locale,
    setLocale,
    isEn,
    fx,
    settings,
    categories: ctxCategories,
    user,
    cartCount,
  } = useStore();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestItem[]>([]);
  const [openSuggest, setOpenSuggest] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const cats = ctxCategories.length > 0 ? ctxCategories : FALLBACK_CATEGORIES;
  const phones = (settings.phones?.length ? settings.phones : SITE_BRAND.phones).filter((p) => p.number?.trim());
  const hdr = settings.header;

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
      // Offline fallback
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOpenSuggest(false);
    setMobileSearchOpen(false);
    router.push(`/category/all${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-md">
        {/* Ultra-Slim Single-Line Top Utility Strip (26px mobile / 30px desktop) */}
        <div className="bg-scania-navy text-[11px] text-blue-100">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1 sm:px-4 md:py-1.5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex items-center gap-1 truncate">
                <AppIcon name="phone" size={12} className="shrink-0 text-scania-sky" />
                <span className="hidden lg:inline">{isEn ? hdr.supportLabelEn : hdr.supportLabelFa}</span>
                {phones.slice(0, 2).map((p, idx) => (
                  <React.Fragment key={p.number}>
                    {idx > 0 && <span className="hidden md:inline text-blue-400">|</span>}
                    <a
                      href={`tel:${p.number}`}
                      className={`${idx > 0 ? 'hidden md:inline' : ''} font-mono font-bold text-white hover:underline`}
                      dir="ltr"
                    >
                      {p.number}
                    </a>
                  </React.Fragment>
                ))}
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-blue-100 sm:text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="hidden sm:inline">{isEn ? 'Live USD:' : 'نرخ دلار:'}</span>
                <span className="sm:hidden">{isEn ? 'USD:' : 'دلار:'}</span>
                <strong className="font-mono text-white tabular-nums">
                  {fx.USD.toLocaleString(isEn ? 'en-US' : 'fa-IR')}
                </strong>
                <span className="hidden sm:inline">{isEn ? 'IRT' : 'ت'}</span>
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="inline-flex rounded-full bg-white/10 p-0.5">
                {(['IRT', 'USD'] as CurrencyCode[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                      currency === cur ? 'bg-white text-scania-navy' : 'text-blue-100 hover:text-white'
                    }`}
                  >
                    {cur === 'IRT' ? (isEn ? 'Toman' : 'تومان') : 'USD'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setLocale(locale === 'fa' ? 'en' : 'fa')}
                className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2 py-0.5 text-[10px] font-bold text-white transition hover:bg-white/15"
              >
                <AppIcon name="globe" size={11} />
                {locale === 'fa' ? 'EN' : 'فارسی'}
              </button>
            </div>
          </div>
        </div>

        {/* Compact Single-Row Main Header (52px on Mobile, 58px on Desktop) */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-4 md:gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-card text-scania-navy transition active:scale-95 md:hidden"
              aria-label={isEn ? 'Open Menu' : 'باز کردن منو'}
            >
              <AppIcon name="menu" size={19} />
            </button>

            <Link href="/" className="flex shrink-0 items-center" aria-label={isEn ? hdr.brandNameEn : hdr.brandNameFa}>
              <img
                src={hdr.logoUrl || '/images/brand/logo-wordmark.jpg'}
                alt={isEn ? hdr.brandNameEn : hdr.brandNameFa}
                className="h-8 w-auto object-contain mix-blend-multiply sm:h-10"
              />
            </Link>
          </div>

          {/* Desktop Search Bar */}
          <form onSubmit={handleSearchSubmit} className="relative hidden max-w-xl flex-1 md:block">
            <span className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-scania-blue ${isEn ? 'left-3.5' : 'right-3.5'}`}>
              <AppIcon name="search" size={16} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => suggestions.length > 0 && setOpenSuggest(true)}
              onBlur={() => setTimeout(() => setOpenSuggest(false), 180)}
              placeholder={isEn ? hdr.searchPlaceholderEn : hdr.searchPlaceholderFa}
              className={`w-full rounded-full border border-line bg-surface-canvas py-2 text-xs text-ink outline-none transition focus:border-scania-blue focus:bg-white focus:ring-4 focus:ring-scania-blue/10 ${
                isEn ? 'pl-10 pr-4' : 'pl-4 pr-10'
              }`}
            />
            {openSuggest && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-card border border-line bg-white p-2 shadow-float">
                {suggestions.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/product/${s.slug}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-bold text-ink hover:bg-scania-ice"
                  >
                    <span className="truncate">{isEn && s.titleEn ? s.titleEn : s.titleFa}</span>
                    <span className="shrink-0 rounded bg-scania-ice px-2 py-0.5 font-mono text-[11px] text-scania-blue">
                      {s.partNumber}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </form>

          {/* Compact Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Mobile Expandable Search Button */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition md:hidden ${
                mobileSearchOpen
                  ? 'border-scania-blue bg-scania-blue text-white'
                  : 'border-line bg-surface-card text-scania-navy'
              }`}
              aria-label={isEn ? 'Search' : 'جستجو'}
            >
              <AppIcon name="search" size={17} />
            </button>

            <Link
              href="/account"
              className="hidden h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-card text-scania-navy transition hover:border-scania-blue hover:bg-scania-ice hover:text-scania-blue sm:inline-flex"
              aria-label={isEn ? 'Account & Wallet' : 'پنل کاربری'}
            >
              <AppIcon name="wallet" size={17} />
            </Link>

            <Link
              href="/cart"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-card text-scania-navy transition hover:border-scania-blue hover:bg-scania-ice hover:text-scania-blue"
              aria-label={isEn ? 'Shopping Cart' : 'سبد خرید'}
            >
              <AppIcon name="cart" size={18} />
              {cartCount > 0 && (
                <span className="absolute -left-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-scania-red px-1 text-[9px] font-black text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <Link
                href="/account"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-scania-navy px-3 text-[11px] font-extrabold text-white shadow-soft transition hover:bg-scania-blue sm:px-4 sm:text-xs"
                title={user.fullName}
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                <AppIcon name="user" size={14} className="shrink-0" />
                <span className="max-w-[95px] truncate sm:max-w-[150px]">{user.fullName}</span>
              </Link>
            ) : (
              <Link
                href="/auth"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-scania-blue px-3 text-[11px] font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover sm:px-4 sm:text-xs"
              >
                <AppIcon name="user" size={14} />
                <span className="hidden sm:inline">{isEn ? 'Login / Register' : 'ورود / عضویت'}</span>
                <span className="sm:hidden">{isEn ? 'Login' : 'ورود'}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Expandable Search Drawer (Only visible when user taps Search icon!) */}
        {mobileSearchOpen && (
          <div className="border-t border-line bg-white px-3 py-2.5 shadow-soft md:hidden">
            <form onSubmit={handleSearchSubmit} className="relative">
              <span className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-scania-blue ${isEn ? 'left-3.5' : 'right-3.5'}`}>
                <AppIcon name="search" size={16} />
              </span>
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search part name or OEM code...'
                    : 'نام قطعه، کد فنی (OEM) یا مدل اسکانیا...'
                }
                className={`w-full rounded-full border border-scania-blue bg-surface-canvas py-2 text-xs text-ink outline-none ${
                  isEn ? 'pl-11 pr-4' : 'pl-4 pr-11'
                }`}
              />
              {openSuggest && suggestions.length > 0 && (
                <div className="mt-2 rounded-xl border border-line bg-white p-1.5 shadow-soft">
                  {suggestions.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/product/${s.slug}`}
                      onClick={() => setMobileSearchOpen(false)}
                      className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-bold text-ink hover:bg-scania-ice"
                    >
                      <span className="truncate">{isEn && s.titleEn ? s.titleEn : s.titleFa}</span>
                      <span className="shrink-0 rounded bg-scania-ice px-1.5 py-0.5 font-mono text-[10px] text-scania-blue">
                        {s.partNumber}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}

        {/* Desktop Compact Mega Menu Bar (40px height, zero horizontal scroll!) */}
        <nav
          aria-label={isEn ? 'Main Navigation' : 'منوی اصلی و مگامنوی اسکانیاچی'}
          className="relative hidden border-t border-line bg-white md:block"
          onMouseLeave={() => setMegaOpen(false)}
        >
          <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-4">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((v) => !v)}
                className={`inline-flex h-10 items-center gap-1.5 border-b-2 px-3 text-xs font-black transition ${
                  megaOpen
                    ? 'border-scania-blue bg-scania-ice text-scania-blue'
                    : 'border-transparent text-scania-navy hover:text-scania-blue'
                }`}
              >
                <AppIcon name="grid" size={14} className="text-scania-blue" />
                {isEn ? 'Parts Categories ▾' : 'دسته‌بندی قطعات ▾'}
              </button>

              <Link href="/category/all" className="px-2.5 py-2 text-xs font-bold text-ink-soft transition hover:text-scania-blue">
                {isEn ? 'Shop All' : 'فروشگاه'}
              </Link>
              <Link href="/category/all?sort=discount" className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-extrabold text-scania-red hover:underline">
                <AppIcon name="flame" size={13} />
                {isEn ? 'Discounts' : 'تخفیف‌ها'}
              </Link>
              <Link href="/cooperation" className="px-2.5 py-2 text-xs font-bold text-ink-soft transition hover:text-scania-blue">
                {isEn ? 'Partner Program' : 'همکاری در فروش'}
              </Link>
              <Link href="/blog" className="px-2.5 py-2 text-xs font-bold text-ink-soft transition hover:text-scania-blue">
                {isEn ? 'Blog' : 'وبلاگ'}
              </Link>
              <Link href="/about-scaniachi" className="px-2.5 py-2 text-xs font-bold text-ink-soft transition hover:text-scania-blue">
                {isEn ? 'About Us' : 'درباره ما'}
              </Link>
              <Link href="/contact-scaniachi" className="px-2.5 py-2 text-xs font-bold text-ink-soft transition hover:text-scania-blue">
                {isEn ? 'Contact' : 'تماس با ما'}
              </Link>
            </div>

            <a
              href={`tel:${hdr.erbilPhone || '09153441442'}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-200 bg-scania-redSoft px-3.5 py-1 text-[11px] font-black text-scania-red transition hover:bg-scania-red hover:text-white"
            >
              <AppIcon name="phone" size={12} />
              <span>{isEn ? hdr.erbilTextEn || 'Direct Purchase from Erbil: 09153441442' : hdr.erbilTextFa || 'خرید مستقیم از اربیل ۰۹۱۵۳۴۴۱۴۴۲'}</span>
            </a>
          </div>

          <DesktopMegaMenu categories={cats} open={megaOpen} onClose={() => setMegaOpen(false)} />
        </nav>
      </header>

      {/* Slide-Over Mobile Mega Menu Drawer */}
      <MobileMegaDrawer categories={cats} open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Sleek Mobile Bottom App Tab Bar */}
      <nav
        aria-label={isEn ? 'Mobile Navigation' : 'ناوبری موبایل'}
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 py-1.5 text-center text-[10px] font-bold text-ink-muted shadow-float backdrop-blur md:hidden"
      >
        <Link href="/" className="flex flex-col items-center gap-0.5 text-scania-blue">
          <AppIcon name="home" size={18} />
          <span>{isEn ? 'Home' : 'خانه'}</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center gap-0.5 hover:text-scania-blue"
        >
          <AppIcon name="grid" size={18} />
          <span>{isEn ? 'Categories' : 'دسته‌ها'}</span>
        </button>
        <Link href="/request-part" className="flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="plus" size={18} />
          <span>{isEn ? 'Inquiry' : 'استعلام'}</span>
        </Link>
        <Link href="/cart" className="relative flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="cart" size={18} />
          <span>{isEn ? `Cart (${cartCount})` : `سبد (${cartCount})`}</span>
        </Link>
        <Link href="/account" className="flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="user" size={18} />
          <span className="max-w-[60px] truncate">{user ? user.fullName.split(' ')[0] : isEn ? 'Account' : 'حساب'}</span>
        </Link>
      </nav>
    </>
  );
}
