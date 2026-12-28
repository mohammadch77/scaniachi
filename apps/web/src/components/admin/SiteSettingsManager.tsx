'use client';

import React, { useEffect, useState } from 'react';
import { API_BASE } from '@/lib/api/client';
import { mergeSiteSettings, type SiteSettingsMap } from '@/lib/site-settings';

interface Props {
  initialSettings: SiteSettingsMap;
  cardCls: string;
  onSaved: () => void;
  showToast: (msg: string) => void;
}

type SettingsSubTab = 'header' | 'hero' | 'promos' | 'pages' | 'footer';

export function SiteSettingsManager({ initialSettings, cardCls, onSaved, showToast }: Props) {
  const [s, setS] = useState<SiteSettingsMap>(() => mergeSiteSettings(initialSettings));
  const [subTab, setSubTab] = useState<SettingsSubTab>('header');
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  useEffect(() => {
    setS(mergeSiteSettings(initialSettings));
  }, [initialSettings]);

  async function saveKey(key: keyof SiteSettingsMap, value: unknown) {
    setSavingKey(key);
    try {
      const res = await fetch(`${API_BASE}/admin/settings/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ value }),
      });
      if (!res.ok) {
        showToast('خطا در ذخیره تنظیمات');
        return;
      }
      showToast('تنظیمات با موفقیت ذخیره و بلافاصله در سایت اعمال شد.');
      onSaved();
    } finally {
      setSavingKey(null);
    }
  }

  async function uploadImageFor(field: 'headerLogo' | 'footerLogo' | 'heroBg' | 'heroEmblem', file: File) {
    setUploadingField(field);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/uploads/media`, {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const d = await res.json();
      if (!res.ok || !d.url) {
        showToast(d.message || 'آپلود تصویر ناموفق بود');
        return;
      }
      if (field === 'headerLogo') {
        setS((prev) => ({ ...prev, header: { ...prev.header, logoUrl: d.url } }));
      } else if (field === 'footerLogo') {
        setS((prev) => ({ ...prev, footer: { ...prev.footer, logoUrl: d.url } }));
      } else if (field === 'heroBg') {
        setS((prev) => ({ ...prev, heroBanner: { ...prev.heroBanner, bgImageUrl: d.url } }));
      } else if (field === 'heroEmblem') {
        setS((prev) => ({ ...prev, heroBanner: { ...prev.heroBanner, imageUrl: d.url } }));
      }
      showToast('تصویر آپلود شد؛ اکنون دکمه‌ی ذخیره همین بخش را بزنید.');
    } finally {
      setUploadingField(null);
    }
  }

  const inputCls = 'w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-scania-blue';
  const labelCls = 'mb-1 block text-[11px] font-bold text-ink-soft';

  const subTabs: Array<{ id: SettingsSubTab; label: string }> = [
    { id: 'header', label: 'هدر و شماره‌های تماس' },
    { id: 'hero', label: 'بنر اصلی و چیدمان خانه' },
    { id: 'promos', label: 'تخفیف، تلگرام، اینستاگرام و شناورها' },
    { id: 'pages', label: 'صفحات درباره ما و تماس با ما' },
    { id: 'footer', label: 'فوتر سایت و کپی‌رایت' },
  ];

  return (
    <div className="space-y-5">
      {/* Granular CMS Sub-Tabs */}
      <div className={`flex flex-wrap gap-2 rounded-2xl border p-2.5 shadow-soft ${cardCls}`}>
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              subTab === t.id
                ? 'bg-scania-blue text-white shadow-soft'
                : 'bg-surface-canvas text-scania-navy hover:bg-scania-ice hover:text-scania-blue'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: HEADER & PHONES ================= */}
      {subTab === 'header' && (
        <div className="space-y-5">
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black">شماره‌های تماس هدر، فوتر و صفحه‌ی تماس با ما</h2>
                <p className="text-[11px] text-ink-muted">می‌توانید شماره‌ها را ویرایش، حذف یا شماره‌ی جدید اضافه کنید.</p>
              </div>
              <button
                type="button"
                onClick={() => saveKey('phones', s.phones.filter((p) => p.number.trim()))}
                disabled={savingKey === 'phones'}
                className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
              >
                {savingKey === 'phones' ? 'در حال ذخیره...' : 'ذخیره شماره‌ها'}
              </button>
            </div>
            <div className="space-y-2.5">
              {s.phones.map((p, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <input
                    value={p.labelFa}
                    onChange={(e) => {
                      const next = [...s.phones];
                      next[idx] = { ...next[idx], labelFa: e.target.value };
                      setS({ ...s, phones: next });
                    }}
                    placeholder="نام / عنوان فارسی (مثلاً: جوادزاده)"
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    value={p.labelEn}
                    onChange={(e) => {
                      const next = [...s.phones];
                      next[idx] = { ...next[idx], labelEn: e.target.value };
                      setS({ ...s, phones: next });
                    }}
                    placeholder="English Label (e.g. Javadzadeh)"
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    value={p.number}
                    onChange={(e) => {
                      const next = [...s.phones];
                      next[idx] = { ...next[idx], number: e.target.value };
                      setS({ ...s, phones: next });
                    }}
                    placeholder="09153441442"
                    className={`${inputCls} font-mono`}
                  />
                  <button
                    type="button"
                    onClick={() => setS({ ...s, phones: s.phones.filter((_, i) => i !== idx) })}
                    className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-scania-red hover:bg-red-100"
                  >
                    حذف شماره
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setS({ ...s, phones: [...s.phones, { labelFa: '', labelEn: '', number: '' }] })}
                className="rounded-full border border-blue-200 bg-scania-ice px-3.5 py-1.5 text-xs font-bold text-scania-blue"
              >
                + افزودن شماره‌ی تماس جدید
              </button>
            </div>
          </div>

          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black">تنظیمات ریزبه‌ریز هدر و نوار جستجو</h2>
                <p className="text-[11px] text-ink-muted">لوگوی هدر، نام برند، متن جستجو و دکمه‌ی استعلام در هدر</p>
              </div>
              <button
                type="button"
                onClick={() => saveKey('header', s.header)}
                disabled={savingKey === 'header'}
                className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
              >
                {savingKey === 'header' ? 'در حال ذخیره...' : 'ذخیره تنظیمات هدر'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelCls}>لوگوی هدر سایت (آدرس یا آپلود فایل)</label>
                <div className="flex flex-wrap items-center gap-2">
                  {s.header.logoUrl && (
                    <img src={s.header.logoUrl} alt="Header Logo" className="h-10 rounded-lg border border-line bg-white p-1 object-contain" />
                  )}
                  <input
                    dir="ltr"
                    value={s.header.logoUrl}
                    onChange={(e) => setS({ ...s, header: { ...s.header, logoUrl: e.target.value } })}
                    className={`${inputCls} flex-1 font-mono`}
                  />
                  <label className="cursor-pointer rounded-xl bg-scania-ice px-3.5 py-2 text-xs font-bold text-scania-blue">
                    {uploadingField === 'headerLogo' ? 'در حال آپلود...' : 'آپلود لوگو'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImageFor('headerLogo', e.target.files[0])} />
                  </label>
                </div>
              </div>

              <div>
                <label className={labelCls}>نام برند (فارسی)</label>
                <input value={s.header.brandNameFa} onChange={(e) => setS({ ...s, header: { ...s.header, brandNameFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Brand Name (English)</label>
                <input dir="ltr" value={s.header.brandNameEn} onChange={(e) => setS({ ...s, header: { ...s.header, brandNameEn: e.target.value } })} className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>برچسب شماره تماس در نوار بالا (فارسی)</label>
                <input value={s.header.supportLabelFa} onChange={(e) => setS({ ...s, header: { ...s.header, supportLabelFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Top Bar Support Label (English)</label>
                <input dir="ltr" value={s.header.supportLabelEn} onChange={(e) => setS({ ...s, header: { ...s.header, supportLabelEn: e.target.value } })} className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>متن راهنمای کادر جستجو (فارسی)</label>
                <input value={s.header.searchPlaceholderFa} onChange={(e) => setS({ ...s, header: { ...s.header, searchPlaceholderFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Search Placeholder (English)</label>
                <input dir="ltr" value={s.header.searchPlaceholderEn} onChange={(e) => setS({ ...s, header: { ...s.header, searchPlaceholderEn: e.target.value } })} className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>متن دکمه‌ی استعلام در منو (فارسی)</label>
                <input value={s.header.missingPartBtnFa} onChange={(e) => setS({ ...s, header: { ...s.header, missingPartBtnFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Missing Part CTA Button (English)</label>
                <input dir="ltr" value={s.header.missingPartBtnEn} onChange={(e) => setS({ ...s, header: { ...s.header, missingPartBtnEn: e.target.value } })} className={inputCls} />
              </div>

              <div className="sm:col-span-2 mt-2 rounded-xl border border-red-200 bg-red-50/60 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-xs font-black text-scania-red">کادر قرمز «خرید مستقیم از اربیل» (هدر و صفحه محصولات)</strong>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-ink">
                    <input
                      type="checkbox"
                      checked={s.header.showErbilBanner !== false}
                      onChange={(e) => setS({ ...s, header: { ...s.header, showErbilBanner: e.target.checked } })}
                    />
                    نمایش کادر خرید مستقیم از اربیل
                  </label>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    value={s.header.erbilTextFa || ''}
                    onChange={(e) => setS({ ...s, header: { ...s.header, erbilTextFa: e.target.value } })}
                    placeholder="خرید مستقیم از اربیل ۰۹۱۵۳۴۴۱۴۴۲"
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    value={s.header.erbilTextEn || ''}
                    onChange={(e) => setS({ ...s, header: { ...s.header, erbilTextEn: e.target.value } })}
                    placeholder="Direct Erbil Purchase 09153441442"
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    value={s.header.erbilPhone || ''}
                    onChange={(e) => setS({ ...s, header: { ...s.header, erbilPhone: e.target.value } })}
                    placeholder="09153441442"
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Google Search Console & SEO Verification Card */}
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black">تأیید مالکیت گوگل سرچ کنسول (Google Search Console) و سئو</h2>
                <p className="text-[11px] text-ink-muted">
                  کد HTML Tag دریافتی از Google Search Console را اینجا قرار دهید؛ نقشه‌ی سایت زنده در{' '}
                  <span dir="ltr" className="font-mono text-scania-blue">https://scaniachi.ir/sitemap.xml</span>{' '}
                  به‌صورت خودکار برای گوگل فعال است.
                </p>
              </div>
              <button
                type="button"
                onClick={() => saveKey('seoConfig', s.seoConfig)}
                disabled={savingKey === 'seoConfig'}
                className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
              >
                {savingKey === 'seoConfig' ? 'در حال ذخیره...' : 'ذخیره کد سرچ کنسول'}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>کد تأیید گوگل سرچ کنسول (مقدار content داخل متاتگ google-site-verification)</label>
                <input
                  dir="ltr"
                  value={s.seoConfig?.googleSiteVerification || ''}
                  onChange={(e) =>
                    setS({ ...s, seoConfig: { ...s.seoConfig, googleSiteVerification: e.target.value } })
                  }
                  placeholder="مثلاً: aBcDeFgHiJkLmNoPqRsTuVwXyZ123456"
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className={labelCls}>کد تأیید Bing Webmaster (اختیاری)</label>
                <input
                  dir="ltr"
                  value={s.seoConfig?.bingSiteVerification || ''}
                  onChange={(e) =>
                    setS({ ...s, seoConfig: { ...s.seoConfig, bingSiteVerification: e.target.value } })
                  }
                  placeholder="اختیاری"
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: HERO BANNER & HOMEPAGE ================= */}
      {subTab === 'hero' && (
        <div className="space-y-5">
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black">بنر اصلی صفحه‌ی اول (متن، دکمه‌ها، لینک‌ها و پس‌زمینه‌ی اسکانیا)</h2>
                <p className="text-[11px] text-ink-muted">می‌توانید عکس پس‌زمینه‌ی سایه‌مانند کامیون اسکانیا و میزان شفافیت آن را تغییر دهید.</p>
              </div>
              <button
                type="button"
                onClick={() => saveKey('heroBanner', s.heroBanner)}
                disabled={savingKey === 'heroBanner'}
                className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
              >
                {savingKey === 'heroBanner' ? 'در حال ذخیره...' : 'ذخیره بنر اصلی'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>برچسب بالای تیتر (فارسی)</label>
                <input value={s.heroBanner.badgeFa} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, badgeFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Top Badge (English)</label>
                <input dir="ltr" value={s.heroBanner.badgeEn} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, badgeEn: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>تیتر اصلی بنر (فارسی)</label>
                <input value={s.heroBanner.titleFa} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, titleFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Hero Title (English)</label>
                <input dir="ltr" value={s.heroBanner.titleEn} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, titleEn: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>متن توضیح بنر (فارسی)</label>
                <textarea rows={2} value={s.heroBanner.subtitleFa} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, subtitleFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Hero Subtitle (English)</label>
                <textarea dir="ltr" rows={2} value={s.heroBanner.subtitleEn} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, subtitleEn: e.target.value } })} className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>متن دکمه‌ی اول (فارسی)</label>
                <input value={s.heroBanner.primaryBtnTextFa} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, primaryBtnTextFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Primary Button (English) & URL</label>
                <div className="grid grid-cols-2 gap-2">
                  <input dir="ltr" value={s.heroBanner.primaryBtnTextEn} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, primaryBtnTextEn: e.target.value } })} className={inputCls} />
                  <input dir="ltr" value={s.heroBanner.primaryBtnUrl} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, primaryBtnUrl: e.target.value } })} className={`${inputCls} font-mono`} />
                </div>
              </div>

              <div>
                <label className={labelCls}>متن دکمه‌ی دوم (فارسی)</label>
                <input value={s.heroBanner.secondaryBtnTextFa} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, secondaryBtnTextFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Secondary Button (English) & URL</label>
                <div className="grid grid-cols-2 gap-2">
                  <input dir="ltr" value={s.heroBanner.secondaryBtnTextEn} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, secondaryBtnTextEn: e.target.value } })} className={inputCls} />
                  <input dir="ltr" value={s.heroBanner.secondaryBtnUrl} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, secondaryBtnUrl: e.target.value } })} className={`${inputCls} font-mono`} />
                </div>
              </div>

              {/* Shadowy Scania Truck Background Controls */}
              <div className="rounded-xl border border-blue-200 bg-scania-ice/50 p-3.5 sm:col-span-2 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-xs font-black text-scania-navy">تصویر پس‌زمینه‌ی سایه‌مانند کامیون اسکانیا</strong>
                  <span className="font-mono text-[11px] font-bold text-scania-blue">
                    شفافیت پس‌زمینه: {Math.round((s.heroBanner.bgOpacity ?? 0.55) * 100)}%
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    dir="ltr"
                    value={s.heroBanner.bgImageUrl || ''}
                    onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, bgImageUrl: e.target.value } })}
                    placeholder="/images/brand/hero-scania-truck.jpg"
                    className={`${inputCls} flex-1 font-mono`}
                  />
                  <label className="cursor-pointer rounded-xl bg-scania-blue px-3.5 py-2 text-xs font-bold text-white">
                    {uploadingField === 'heroBg' ? 'در حال آپلود...' : 'آپلود عکس پس‌زمینه'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImageFor('heroBg', e.target.files[0])} />
                  </label>
                </div>
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={Math.round((s.heroBanner.bgOpacity ?? 0.55) * 100)}
                  onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, bgOpacity: Number(e.target.value) / 100 } })}
                  className="w-full accent-scania-blue"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={s.heroBanner.showEmblem !== false}
                    onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, showEmblem: e.target.checked } })}
                  />
                  نمایش لوگوی مربعی کنار بنر در دسکتاپ
                </label>
                <input
                  dir="ltr"
                  value={s.heroBanner.imageUrl}
                  onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, imageUrl: e.target.value } })}
                  placeholder="/images/brand/logo-emblem.jpg"
                  className={`${inputCls} flex-1 font-mono`}
                />
                <label className="cursor-pointer rounded-xl bg-scania-ice px-3 py-2 text-xs font-bold text-scania-blue">
                  {uploadingField === 'heroEmblem' ? 'آپلود...' : 'آپلود لوگو بنر'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImageFor('heroEmblem', e.target.files[0])} />
                </label>
              </div>
            </div>
          </div>

          {/* Homepage Section Headings & Trust Cards */}
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-black">عناوین بخش‌های صفحه‌ی اصلی، کادر استعلام و ۴ کارت مزایا</h2>
              <button
                type="button"
                onClick={() => saveKey('homeSections', s.homeSections)}
                disabled={savingKey === 'homeSections'}
                className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
              >
                {savingKey === 'homeSections' ? 'در حال ذخیره...' : 'ذخیره متن‌های صفحه اصلی'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelCls}>حداکثر تعداد محصولات نمایشی در صفحه‌ی اصلی (برای جلوگیری از اسکرول طولانی)</label>
                <select
                  value={s.homeSections.homeProductsLimit ?? 8}
                  onChange={(e) =>
                    setS({ ...s, homeSections: { ...s.homeSections, homeProductsLimit: Number(e.target.value) } })
                  }
                  className={inputCls}
                >
                  <option value={4}>۴ محصول (۱ ردیف در دسکتاپ)</option>
                  <option value={8}>۸ محصول (۲ ردیف در دسکتاپ — پیشنهادی)</option>
                  <option value={12}>۱۲ محصول (۳ ردیف در دسکتاپ)</option>
                  <option value={16}>۱۶ محصول (۴ ردیف در دسکتاپ)</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>تیتر بخش محصولات (بخش اول + بخش آبی)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input value={s.homeSections.latestTitleFa} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, latestTitleFa: e.target.value } })} className={inputCls} />
                  <input value={s.homeSections.latestHighlightFa} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, latestHighlightFa: e.target.value } })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Products Heading (EN + Highlight)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input dir="ltr" value={s.homeSections.latestTitleEn} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, latestTitleEn: e.target.value } })} className={inputCls} />
                  <input dir="ltr" value={s.homeSections.latestHighlightEn} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, latestHighlightEn: e.target.value } })} className={inputCls} />
                </div>
              </div>

              <div>
                <label className={labelCls}>تیتر دسته‌بندی‌ها (بخش اول + بخش آبی)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input value={s.homeSections.categoriesTitleFa} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, categoriesTitleFa: e.target.value } })} className={inputCls} />
                  <input value={s.homeSections.categoriesHighlightFa} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, categoriesHighlightFa: e.target.value } })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Categories Heading (EN + Highlight)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input dir="ltr" value={s.homeSections.categoriesTitleEn} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, categoriesTitleEn: e.target.value } })} className={inputCls} />
                  <input dir="ltr" value={s.homeSections.categoriesHighlightEn} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, categoriesHighlightEn: e.target.value } })} className={inputCls} />
                </div>
              </div>

              <div>
                <label className={labelCls}>تیتر کادر استعلام قطعه ناموجود (فارسی)</label>
                <input value={s.homeSections.missingCtaTitleFa} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, missingCtaTitleFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>متن دکمه استعلام قطعه ناموجود (فارسی)</label>
                <input value={s.homeSections.missingCtaBtnFa} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, missingCtaBtnFa: e.target.value } })} className={inputCls} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>توضیح کادر استعلام قطعه ناموجود (فارسی)</label>
                <textarea rows={2} value={s.homeSections.missingCtaSubtitleFa} onChange={(e) => setS({ ...s, homeSections: { ...s.homeSections, missingCtaSubtitleFa: e.target.value } })} className={inputCls} />
              </div>
            </div>

            <div className="mt-4 border-t border-line pt-4">
              <strong className="mb-2.5 block text-xs font-black text-scania-navy">۴ کارت اعتماد و مزایای پایین صفحه‌ی اصلی (فارسی)</strong>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {s.homeSections.trustItemsFa.map((item, idx) => (
                  <div key={idx} className="space-y-1.5 rounded-xl border border-line bg-surface-canvas p-3">
                    <input
                      value={item.title}
                      onChange={(e) => {
                        const next = [...s.homeSections.trustItemsFa];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setS({ ...s, homeSections: { ...s.homeSections, trustItemsFa: next } });
                      }}
                      placeholder="تیتر مزیت"
                      className={inputCls}
                    />
                    <input
                      value={item.desc}
                      onChange={(e) => {
                        const next = [...s.homeSections.trustItemsFa];
                        next[idx] = { ...next[idx], desc: e.target.value };
                        setS({ ...s, homeSections: { ...s.homeSections, trustItemsFa: next } });
                      }}
                      placeholder="توضیح کوتاه"
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: PROMOS, SOCIALS & FLOATING DOCK ================= */}
      {subTab === 'promos' && (
        <div className="space-y-5">
          {/* Floating Contact Dock */}
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black">دکمه‌های شناور سمت چپ صفحه (واتساپ، اینستاگرام، تماس)</h2>
                <p className="text-[11px] text-ink-muted">کنترل نمایش یا مخفی‌کردن هر دکمه و تنظیم شماره واتساپ، تماس و لینک اینستاگرام</p>
              </div>
              <button
                type="button"
                onClick={() => saveKey('floatingContact', s.floatingContact)}
                disabled={savingKey === 'floatingContact'}
                className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
              >
                {savingKey === 'floatingContact' ? 'در حال ذخیره...' : 'ذخیره دکمه‌های شناور'}
              </button>
            </div>
            <div className="mb-3 flex flex-wrap gap-4 text-xs font-bold">
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={s.floatingContact.enabled !== false} onChange={(e) => setS({ ...s, floatingContact: { ...s.floatingContact, enabled: e.target.checked } })} />
                فعال بودن کل دکمه‌های شناور
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={s.floatingContact.showWhatsapp !== false} onChange={(e) => setS({ ...s, floatingContact: { ...s.floatingContact, showWhatsapp: e.target.checked } })} />
                نمایش واتساپ
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={s.floatingContact.showInstagram !== false} onChange={(e) => setS({ ...s, floatingContact: { ...s.floatingContact, showInstagram: e.target.checked } })} />
                نمایش اینستاگرام
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={s.floatingContact.showPhone !== false} onChange={(e) => setS({ ...s, floatingContact: { ...s.floatingContact, showPhone: e.target.checked } })} />
                نمایش تماس مستقیم
              </label>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className={labelCls}>شماره واتساپ</label>
                <input dir="ltr" value={s.floatingContact.whatsappNumber} onChange={(e) => setS({ ...s, floatingContact: { ...s.floatingContact, whatsappNumber: e.target.value } })} className={`${inputCls} font-mono`} />
              </div>
              <div>
                <label className={labelCls}>لینک صفحه‌ی اینستاگرام</label>
                <input dir="ltr" value={s.floatingContact.instagramUrl} onChange={(e) => setS({ ...s, floatingContact: { ...s.floatingContact, instagramUrl: e.target.value } })} className={`${inputCls} font-mono`} />
              </div>
              <div>
                <label className={labelCls}>شماره تماس مستقیم</label>
                <input dir="ltr" value={s.floatingContact.phoneNumber} onChange={(e) => setS({ ...s, floatingContact: { ...s.floatingContact, phoneNumber: e.target.value } })} className={`${inputCls} font-mono`} />
              </div>
            </div>
          </div>

          {/* Telegram & Instagram Banners */}
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black">بنرها و لینک‌های کانال تلگرام و اینستاگرام (صفحه اصلی، تماس با ما و فوتر)</h2>
              <button type="button" onClick={() => saveKey('socialBanners', s.socialBanners)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره شبکه‌های اجتماعی</button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-line p-3.5">
                <strong className="text-xs font-black text-scania-blue">کانال و ربات تلگرام</strong>
                <input value={s.socialBanners.telegram.titleFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, telegram: { ...s.socialBanners.telegram, titleFa: e.target.value } } })} placeholder="تیتر فارسی" className={inputCls} />
                <input value={s.socialBanners.telegram.subtitleFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, telegram: { ...s.socialBanners.telegram, subtitleFa: e.target.value } } })} placeholder="زیرتیتر فارسی" className={inputCls} />
                <div className="grid grid-cols-2 gap-2">
                  <input value={s.socialBanners.telegram.btnTextFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, telegram: { ...s.socialBanners.telegram, btnTextFa: e.target.value } } })} placeholder="متن دکمه" className={inputCls} />
                  <input dir="ltr" value={s.socialBanners.telegram.handle || ''} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, telegram: { ...s.socialBanners.telegram, handle: e.target.value } } })} placeholder="t.me/scaniachi" className={`${inputCls} font-mono`} />
                </div>
                <input dir="ltr" value={s.socialBanners.telegram.url} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, telegram: { ...s.socialBanners.telegram, url: e.target.value } } })} placeholder="https://t.me/scaniachi" className={`${inputCls} font-mono`} />
              </div>

              <div className="space-y-2 rounded-xl border border-line p-3.5">
                <strong className="text-xs font-black text-pink-600">صفحه‌ی اینستاگرام</strong>
                <input value={s.socialBanners.instagram.titleFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, instagram: { ...s.socialBanners.instagram, titleFa: e.target.value } } })} placeholder="تیتر فارسی" className={inputCls} />
                <input value={s.socialBanners.instagram.subtitleFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, instagram: { ...s.socialBanners.instagram, subtitleFa: e.target.value } } })} placeholder="زیرتیتر فارسی" className={inputCls} />
                <div className="grid grid-cols-2 gap-2">
                  <input value={s.socialBanners.instagram.btnTextFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, instagram: { ...s.socialBanners.instagram, btnTextFa: e.target.value } } })} placeholder="متن دکمه" className={inputCls} />
                  <input dir="ltr" value={s.socialBanners.instagram.handle || ''} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, instagram: { ...s.socialBanners.instagram, handle: e.target.value } } })} placeholder="@scania.chi" className={`${inputCls} font-mono`} />
                </div>
                <input dir="ltr" value={s.socialBanners.instagram.url} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, instagram: { ...s.socialBanners.instagram, url: e.target.value } } })} placeholder="https://instagram.com/scania.chi" className={`${inputCls} font-mono`} />
              </div>
            </div>
          </div>

          {/* Discount Card (Cooperation has its own dedicated standalone module!) */}
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black">کارت تخفیف‌های ویژه در صفحه‌ی اصلی</h2>
              <button type="button" onClick={() => saveKey('discountCard', s.discountCard)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره</button>
            </div>
            <div className="space-y-2.5">
              <label className="inline-flex items-center gap-2 text-xs font-bold">
                <input type="checkbox" checked={s.discountCard.enabled !== false} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, enabled: e.target.checked } })} />
                نمایش کارت تخفیف در صفحه اصلی
              </label>
              <input value={s.discountCard.badgeFa} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, badgeFa: e.target.value } })} placeholder="برچسب تخفیف" className={inputCls} />
              <input value={s.discountCard.titleFa} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, titleFa: e.target.value } })} placeholder="تیتر تخفیف" className={inputCls} />
              <textarea rows={2} value={s.discountCard.subtitleFa} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, subtitleFa: e.target.value } })} placeholder="توضیح تخفیف" className={inputCls} />
              <div className="grid grid-cols-2 gap-2">
                <input value={s.discountCard.btnTextFa} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, btnTextFa: e.target.value } })} placeholder="متن دکمه" className={inputCls} />
                <input dir="ltr" value={s.discountCard.btnUrl} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, btnUrl: e.target.value } })} placeholder="/category/all?sort=discount" className={`${inputCls} font-mono`} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: ABOUT & CONTACT PAGES ================= */}
      {subTab === 'pages' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black">صفحه‌ی درباره‌ی مجموعه‌ی اسکانیاچی</h2>
              <button type="button" onClick={() => saveKey('aboutPage', s.aboutPage)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره درباره ما</button>
            </div>
            <div className="space-y-2.5">
              <div>
                <label className={labelCls}>تیتر صفحه (فارسی)</label>
                <input value={s.aboutPage.titleFa} onChange={(e) => setS({ ...s, aboutPage: { ...s.aboutPage, titleFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>زیرتیتر (فارسی)</label>
                <input value={s.aboutPage.subtitleFa} onChange={(e) => setS({ ...s, aboutPage: { ...s.aboutPage, subtitleFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>متن کامل معرفی اسکانیاچی (فارسی)</label>
                <textarea rows={6} value={s.aboutPage.bodyFa} onChange={(e) => setS({ ...s, aboutPage: { ...s.aboutPage, bodyFa: e.target.value } })} className={`${inputCls} leading-6`} />
              </div>
              <div>
                <label className={labelCls}>۳ کارت ویژگی پایین صفحه (هر مورد در یک خط)</label>
                <textarea rows={3} value={(s.aboutPage.highlightsFa || []).join('\n')} onChange={(e) => setS({ ...s, aboutPage: { ...s.aboutPage, highlightsFa: e.target.value.split('\n').filter(Boolean) } })} className={inputCls} />
              </div>
              <div className="border-t border-line pt-3">
                <label className={labelCls}>English Title & Body (برای نسخه‌ی انگلیسی سایت)</label>
                <input dir="ltr" value={s.aboutPage.titleEn} onChange={(e) => setS({ ...s, aboutPage: { ...s.aboutPage, titleEn: e.target.value } })} className={`${inputCls} mb-2`} />
                <textarea dir="ltr" rows={4} value={s.aboutPage.bodyEn} onChange={(e) => setS({ ...s, aboutPage: { ...s.aboutPage, bodyEn: e.target.value } })} className={inputCls} />
              </div>
            </div>
          </div>

          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black">صفحه‌ی تماس با ما و نشانی دفتر</h2>
              <button type="button" onClick={() => saveKey('contactPage', s.contactPage)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره تماس با ما</button>
            </div>
            <div className="space-y-2.5">
              <div>
                <label className={labelCls}>تیتر صفحه‌ی تماس با ما (فارسی)</label>
                <input value={s.contactPage.titleFa} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, titleFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>توضیح بالای صفحه (فارسی)</label>
                <textarea rows={3} value={s.contactPage.bodyFa} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, bodyFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>نشانی دقیق دفتر / انبار (فارسی)</label>
                <input value={s.contactPage.addressFa} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, addressFa: e.target.value } })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>ساعات پاسخ‌گویی (فارسی)</label>
                <input value={s.contactPage.workHoursFa} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, workHoursFa: e.target.value } })} className={inputCls} />
              </div>

              <div className="rounded-xl border border-blue-200 bg-scania-ice/60 p-3.5 space-y-2.5">
                <div>
                  <strong className="block text-xs font-black text-scania-navy">لوکیشن و لینک مسیریابی نقشه نشان (فوتر و صفحه‌ی تماس با ما)</strong>
                  <span className="text-[11px] text-ink-muted">
                    لینک اشتراک‌گذاری (Share) مکان مغازه را از اپلیکیشن نشان کپی و اینجا قرار دهید؛ دکمه‌ی «نشانی ما در نشان» در فوتر و صفحه‌ی تماس با ما به این لینک متصل می‌شود.
                  </span>
                </div>
                <div>
                  <label className={labelCls}>لینک اشتراک‌گذاری نشان (Neshan Share URL)</label>
                  <input
                    dir="ltr"
                    value={s.contactPage.neshanUrl || ''}
                    onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, neshanUrl: e.target.value } })}
                    placeholder="https://nshn.ir/..."
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>عنوان دکمه نشان (فارسی)</label>
                    <input
                      value={s.contactPage.neshanLabelFa || ''}
                      onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, neshanLabelFa: e.target.value } })}
                      placeholder="نشانی ما در نشان"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Neshan Button Label (EN)</label>
                    <input
                      dir="ltr"
                      value={s.contactPage.neshanLabelEn || ''}
                      onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, neshanLabelEn: e.target.value } })}
                      placeholder="Find Us on Neshan Map"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-line pt-3 space-y-2">
                <label className={labelCls}>English Contact Details (برای نسخه‌ی انگلیسی سایت)</label>
                <input dir="ltr" value={s.contactPage.titleEn} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, titleEn: e.target.value } })} placeholder="Contact Title (EN)" className={inputCls} />
                <input dir="ltr" value={s.contactPage.addressEn} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, addressEn: e.target.value } })} placeholder="Address (EN)" className={inputCls} />
                <input dir="ltr" value={s.contactPage.workHoursEn} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, workHoursEn: e.target.value } })} placeholder="Work Hours (EN)" className={inputCls} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 5: FOOTER CMS ================= */}
      {subTab === 'footer' && (
        <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-black">تنظیمات کامل فوتر (پایین صفحه) سایت</h2>
              <p className="text-[11px] text-ink-muted">لوگوی فوتر، متن معرفی، عناوین ستون‌ها، کپی‌رایت و نام طراح</p>
            </div>
            <button
              type="button"
              onClick={() => saveKey('footer', s.footer)}
              disabled={savingKey === 'footer'}
              className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
            >
              {savingKey === 'footer' ? 'در حال ذخیره...' : 'ذخیره تنظیمات فوتر'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelCls}>لوگوی فوتر</label>
              <div className="flex flex-wrap items-center gap-2">
                {s.footer.logoUrl && (
                  <img src={s.footer.logoUrl} alt="Footer Logo" className="h-10 rounded-lg border border-line bg-white p-1 object-contain" />
                )}
                <input dir="ltr" value={s.footer.logoUrl} onChange={(e) => setS({ ...s, footer: { ...s.footer, logoUrl: e.target.value } })} className={`${inputCls} flex-1 font-mono`} />
                <label className="cursor-pointer rounded-xl bg-scania-ice px-3.5 py-2 text-xs font-bold text-scania-blue">
                  {uploadingField === 'footerLogo' ? 'آپلود...' : 'آپلود لوگو فوتر'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImageFor('footerLogo', e.target.files[0])} />
                </label>
              </div>
            </div>

            <div>
              <label className={labelCls}>متن معرفی در فوتر (فارسی)</label>
              <textarea rows={3} value={s.footer.aboutTextFa} onChange={(e) => setS({ ...s, footer: { ...s.footer, aboutTextFa: e.target.value } })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Footer About Text (English)</label>
              <textarea dir="ltr" rows={3} value={s.footer.aboutTextEn} onChange={(e) => setS({ ...s, footer: { ...s.footer, aboutTextEn: e.target.value } })} className={inputCls} />
            </div>

            <div>
              <label className={labelCls}>عنوان ستون ۱ (دسته‌بندی‌ها)</label>
              <input value={s.footer.categoriesColTitleFa} onChange={(e) => setS({ ...s, footer: { ...s.footer, categoriesColTitleFa: e.target.value } })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Column 1 Title (EN)</label>
              <input dir="ltr" value={s.footer.categoriesColTitleEn} onChange={(e) => setS({ ...s, footer: { ...s.footer, categoriesColTitleEn: e.target.value } })} className={inputCls} />
            </div>

            <div>
              <label className={labelCls}>عنوان ستون ۲ (صفحات و خدمات)</label>
              <input value={s.footer.linksColTitleFa} onChange={(e) => setS({ ...s, footer: { ...s.footer, linksColTitleFa: e.target.value } })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Column 2 Title (EN)</label>
              <input dir="ltr" value={s.footer.linksColTitleEn} onChange={(e) => setS({ ...s, footer: { ...s.footer, linksColTitleEn: e.target.value } })} className={inputCls} />
            </div>

            <div>
              <label className={labelCls}>عنوان ستون ۳ (راه‌های ارتباط)</label>
              <input value={s.footer.contactColTitleFa} onChange={(e) => setS({ ...s, footer: { ...s.footer, contactColTitleFa: e.target.value } })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Column 3 Title (EN)</label>
              <input dir="ltr" value={s.footer.contactColTitleEn} onChange={(e) => setS({ ...s, footer: { ...s.footer, contactColTitleEn: e.target.value } })} className={inputCls} />
            </div>

            <div>
              <label className={labelCls}>متن کپی‌رایت (فارسی)</label>
              <input value={s.footer.copyrightFa} onChange={(e) => setS({ ...s, footer: { ...s.footer, copyrightFa: e.target.value } })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Copyright Text (English)</label>
              <input dir="ltr" value={s.footer.copyrightEn} onChange={(e) => setS({ ...s, footer: { ...s.footer, copyrightEn: e.target.value } })} className={inputCls} />
            </div>

            <div className="rounded-xl border border-blue-200 bg-scania-ice/60 px-4 py-3 text-xs text-scania-navy sm:col-span-2">
              <strong className="font-black">کپی‌رایت طراح سایت (قفل‌شده): </strong>
              طراحی و توسعه‌ی اختصاصی توسط{' '}
              <a
                href="https://www.scenestudio.ir"
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-scania-blue underline"
              >
                سن استدیو
              </a>{' '}
              — این بخش قفل شده و غیرقابل تغییر است.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
