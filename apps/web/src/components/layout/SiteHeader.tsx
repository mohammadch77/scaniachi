'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SITE_BRAND, type CurrencyCode } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';
import { API_BASE, FALLBACK_CATEGORIES } from '@/lib/api/client';

interface SuggestItem {
  slug: string;
  titleFa: string;
  partNumber: string;
}

export function SiteHeader() {
  const router = useRouter();
  const { currency, setCurrency, locale, setLocale, isEn, fx, settings, categories: ctxCategories, cartCount } = useStore();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestItem[]>([]);
  const [openSuggest, setOpenSuggest] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cats = ctxCategories.length > 0 ? ctxCategories : FALLBACK_CATEGORIES;
  const phones = settings.phones?.length ? settings.phones : SITE_BRAND.phones;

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
      // Ignore network errors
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
        {/* Top Utility Strip (Phones + Live Hourly USD + IRT/USD + EN/FA) */}
        <div className="bg-scania-navy text-xs text-blue-100">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <span className="inline-flex items-center gap-1.5">
                <AppIcon name="phone" size={13} className="text-scania-sky" />
                <span className="hidden sm:inline">{isEn ? 'Support:' : 'مشاوره فوری:'}</span>
                {phones.map((p, idx) => (
                  <React.Fragment key={p.number}>
                    {idx > 0 && <span className="hidden sm:inline text-blue-300">|</span>}
                    <a
                      href={`tel:${p.number}`}
                      className={`${idx > 0 ? 'hidden sm:inline' : ''} font-mono font-bold text-white hover:underline`}
                      dir="ltr"
                    >
                      {p.number}
                    </a>
                  </React.Fragment>
                ))}
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-blue-100">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {isEn ? 'Live USD Rate:' : 'نرخ لحظه‌ای دلار:'}{' '}
                <strong className="font-mono text-white tabular-nums">
                  {fx.USD.toLocaleString(isEn ? 'en-US' : 'fa-IR')}
                </strong>{' '}
                {isEn ? 'IRT' : 'ت'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-full bg-white/10 p-0.5">
                {(['IRT', 'USD'] as CurrencyCode[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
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
                className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-0.5 text-[11px] font-bold text-white transition hover:bg-white/10"
              >
                <AppIcon name="globe" size={12} />
                {locale === 'fa' ? 'EN' : 'فارسی'}
              </button>
            </div>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-card text-scania-navy md:hidden"
              aria-label={isEn ? 'Menu' : 'منو'}
            >
              <AppIcon name="grid" size={18} />
            </button>
            <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={isEn ? SITE_BRAND.nameEn : SITE_BRAND.nameFa}>
              <img
                src="/images/brand/logo-wordmark.jpg"
                alt={isEn ? SITE_BRAND.nameEn : SITE_BRAND.nameFa}
                className="h-10 w-auto object-contain mix-blend-multiply sm:h-12"
              />
            </Link>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative order-3 w-full md:order-2 md:max-w-xl md:flex-1">
            <span className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-scania-blue ${isEn ? 'left-4' : 'right-4'}`}>
              <AppIcon name="search" size={18} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => suggestions.length > 0 && setOpenSuggest(true)}
              onBlur={() => setTimeout(() => setOpenSuggest(false), 180)}
              placeholder={
                isEn
                  ? 'Search by part name, OEM code (e.g. 1859661) or Scania model...'
                  : 'جستجو با نام قطعه، شماره فنی (مثلاً 1859661) یا مدل اسکانیا...'
              }
              className={`w-full rounded-full border border-line bg-surface-canvas py-2.5 text-sm text-ink outline-none transition focus:border-scania-blue focus:bg-white focus:ring-4 focus:ring-scania-blue/10 ${
                isEn ? 'pl-11 pr-4' : 'pl-4 pr-11'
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
              aria-label={isEn ? 'Account & Wallet' : 'پنل کاربری'}
            >
              <AppIcon name="wallet" size={18} />
            </Link>
            <Link
              href="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-card text-scania-navy transition hover:border-scania-blue hover:bg-scania-ice hover:text-scania-blue"
              aria-label={isEn ? 'Shopping Cart' : 'سبد خرید'}
            >
              <AppIcon name="cart" size={19} />
              {cartCount > 0 && (
                <span className="absolute -left-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-scania-red px-1 text-[10px] font-black text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-full bg-scania-blue px-4 py-2.5 text-xs font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover"
            >
              <AppIcon name="user" size={15} />
              <span>{isEn ? 'Login / Register' : 'ورود / عضویت'}</span>
            </Link>
          </div>
        </div>

        {/* Desktop Mega Menu Bar (Zero horizontal scroll!) */}
        <nav
          aria-label={isEn ? 'Main Navigation' : 'منوی اصلی و مگامنوی اسکانیاچی'}
          className="relative hidden border-t border-line bg-white md:block"
          onMouseLeave={() => setMegaOpen(false)}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-black transition ${
                  megaOpen
                    ? 'border-scania-blue bg-scania-ice text-scania-blue'
                    : 'border-transparent text-scania-navy hover:text-scania-blue'
                }`}
              >
                <AppIcon name="grid" size={14} />
                {isEn ? 'Parts Categories ▾' : 'دسته‌بندی قطعات ▾'}
              </button>

              <Link href="/category/all" className="px-3 py-2.5 text-xs font-bold text-ink-soft hover:text-scania-blue">
                {isEn ? 'Shop All' : 'فروشگاه (همه قطعات)'}
              </Link>
              <Link href="/category/all?sort=discount" className="inline-flex items-center gap-1 px-3 py-2.5 text-xs font-extrabold text-scania-red">
                <AppIcon name="flame" size={14} />
                {isEn ? 'Discounts' : 'تخفیف‌ها'}
              </Link>
              <Link href="/cooperation" className="px-3 py-2.5 text-xs font-bold text-ink-soft hover:text-scania-blue">
                {isEn ? 'Partner Program' : 'همکاری در فروش'}
              </Link>
              <Link href="/blog" className="px-3 py-2.5 text-xs font-bold text-ink-soft hover:text-scania-blue">
                {isEn ? 'Blog' : 'وبلاگ تخصصی'}
              </Link>
              <Link href="/about-scaniachi" className="px-3 py-2.5 text-xs font-bold text-ink-soft hover:text-scania-blue">
                {isEn ? 'About Us' : 'درباره ما'}
              </Link>
              <Link href="/contact-scaniachi" className="px-3 py-2.5 text-xs font-bold text-ink-soft hover:text-scania-blue">
                {isEn ? 'Contact' : 'تماس با ما'}
              </Link>
            </div>

            <Link
              href="/request-part"
              className="shrink-0 rounded-full border border-blue-200 bg-scania-ice px-3.5 py-1.5 text-xs font-extrabold text-scania-blue transition hover:bg-scania-blue hover:text-white"
            >
              {isEn ? '+ Missing Part Inquiry' : '+ استعلام قطعه‌ی ناموجود'}
            </Link>
          </div>

          {/* Mega Menu Dropdown Panel */}
          {megaOpen && (
            <div className="absolute left-0 right-0 top-full z-50 border-t border-line bg-white shadow-float">
              <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 p-6 lg:grid-cols-4">
                {cats.map((c) => (
                  <div key={c.slug} className="rounded-panel border border-line bg-surface-canvas p-3.5 transition hover:border-scania-blue">
                    <Link
                      href={`/category/${c.slug}`}
                      onClick={() => setMegaOpen(false)}
                      className="mb-2 flex items-center justify-between text-xs font-black text-scania-navy hover:text-scania-blue"
                    >
                      <span>{c.nameFa}</span>
                      <span className="rounded-full bg-scania-ice px-2 py-0.5 text-[10px] text-scania-blue">
                        {c._count?.products ?? 0}
                      </span>
                    </Link>
                    {c.products && c.products.length > 0 ? (
                      <ul className="space-y-1.5 border-t border-line pt-2">
                        {c.products.map((p) => (
                          <li key={p.id}>
                            <Link
                              href={`/product/${p.slug}`}
                              onClick={() => setMegaOpen(false)}
                              className="block truncate text-[11px] font-medium text-ink-soft hover:text-scania-blue"
                            >
                              • {p.titleFa}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[11px] text-ink-muted line-clamp-2">{c.descriptionFa}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </nav>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-line bg-white p-4 shadow-float md:hidden">
            <div className="mb-3 grid grid-cols-2 gap-2 text-xs font-bold">
              <Link href="/category/all" onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-scania-ice p-2.5 text-scania-blue">
                {isEn ? 'All Parts' : 'همه‌ی قطعات'}
              </Link>
              <Link href="/category/all?sort=discount" onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-red-50 p-2.5 text-scania-red">
                {isEn ? 'Discounts' : 'تخفیف‌ها'}
              </Link>
              <Link href="/cooperation" onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-surface-canvas p-2.5 text-scania-navy">
                {isEn ? 'Partner Program' : 'همکاری در فروش'}
              </Link>
              <Link href="/blog" onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-surface-canvas p-2.5 text-scania-navy">
                {isEn ? 'Blog' : 'وبلاگ تخصصی'}
              </Link>
              <Link href="/about-scaniachi" onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-surface-canvas p-2.5 text-scania-navy">
                {isEn ? 'About Us' : 'درباره ما'}
              </Link>
              <Link href="/contact-scaniachi" onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-surface-canvas p-2.5 text-scania-navy">
                {isEn ? 'Contact Us' : 'تماس با ما'}
              </Link>
            </div>
            <div className="border-t border-line pt-2.5">
              <span className="mb-2 block text-[11px] font-black text-ink-muted">
                {isEn ? 'Categories:' : 'دسته‌بندی قطعات:'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {cats.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full border border-line bg-white px-3 py-1 text-[11px] font-bold text-ink-soft"
                  >
                    {c.nameFa}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Sticky Bottom Tab Bar */}
      <nav
        aria-label={isEn ? 'Mobile Navigation' : 'ناوبری موبایل'}
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 py-2 text-center text-[10px] font-bold text-ink-muted backdrop-blur md:hidden"
      >
        <Link href="/" className="flex flex-col items-center gap-0.5 text-scania-blue">
          <AppIcon name="home" size={19} />
          <span>{isEn ? 'Home' : 'خانه'}</span>
        </Link>
        <Link href="/category/all" className="flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="grid" size={19} />
          <span>{isEn ? 'Shop' : 'فروشگاه'}</span>
        </Link>
        <Link href="/request-part" className="flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="plus" size={19} />
          <span>{isEn ? 'Inquiry' : 'استعلام'}</span>
        </Link>
        <Link href="/cart" className="relative flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="cart" size={19} />
          <span>{isEn ? `Cart (${cartCount})` : `سبد (${cartCount})`}</span>
        </Link>
        <Link href="/auth" className="flex flex-col items-center gap-0.5 hover:text-scania-blue">
          <AppIcon name="user" size={19} />
          <span>{isEn ? 'Account' : 'حساب'}</span>
        </Link>
      </nav>
    </>
  );
}
