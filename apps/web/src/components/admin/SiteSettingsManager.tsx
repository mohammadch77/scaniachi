'use client';

import React, { useState } from 'react';
import { API_BASE } from '@/lib/api/client';
import { DEFAULT_SITE_SETTINGS, type SiteSettingsMap } from '@/lib/site-settings';

interface Props {
  initialSettings: SiteSettingsMap;
  cardCls: string;
  onSaved: () => void;
  showToast: (msg: string) => void;
}

export function SiteSettingsManager({ initialSettings, cardCls, onSaved, showToast }: Props) {
  const [s, setS] = useState<SiteSettingsMap>(() => ({ ...DEFAULT_SITE_SETTINGS, ...initialSettings }));
  const [savingKey, setSavingKey] = useState<string | null>(null);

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
      showToast('تنظیمات با موفقیت ذخیره و در سایت اعمال شد.');
      onSaved();
    } finally {
      setSavingKey(null);
    }
  }

  async function uploadHeroImage(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${API_BASE}/uploads/media`, {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });
    const d = await res.json();
    if (res.ok && d.url) {
      setS((prev) => ({ ...prev, heroBanner: { ...prev.heroBanner, imageUrl: d.url } }));
      showToast('تصویر بنر آپلود شد؛ دکمه‌ی ذخیره بنر را بزنید.');
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Phone Numbers */}
      <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-black">📞 شماره‌های تماس هدر، فوتر و صفحه‌ی تماس با ما</h2>
          <button
            type="button"
            onClick={() => saveKey('phones', s.phones)}
            disabled={savingKey === 'phones'}
            className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
          >
            {savingKey === 'phones' ? 'در حال ذخیره...' : 'ذخیره شماره‌ها'}
          </button>
        </div>
        <div className="space-y-2">
          {s.phones.map((p, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <input
                value={p.labelFa}
                onChange={(e) => {
                  const next = [...s.phones];
                  next[idx] = { ...next[idx], labelFa: e.target.value };
                  setS({ ...s, phones: next });
                }}
                placeholder="عنوان فارسی (مثلاً: جوادزاده)"
                className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
              />
              <input
                dir="ltr"
                value={p.labelEn}
                onChange={(e) => {
                  const next = [...s.phones];
                  next[idx] = { ...next[idx], labelEn: e.target.value };
                  setS({ ...s, phones: next });
                }}
                placeholder="English Label"
                className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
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
                className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink"
              />
              <button
                type="button"
                onClick={() => setS({ ...s, phones: s.phones.filter((_, i) => i !== idx) })}
                className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-scania-red"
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
            + افزودن شماره جدید
          </button>
        </div>
      </div>

      {/* 2. Hero Banner */}
      <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-black">🖼️ بنر بزرگ صفحه‌ی اصلی (متن، عکس و لینک دکمه‌ها)</h2>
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
          <input value={s.heroBanner.titleFa} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, titleFa: e.target.value } })} placeholder="تیتر اصلی بنر (فارسی)" className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          <input dir="ltr" value={s.heroBanner.titleEn} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, titleEn: e.target.value } })} placeholder="Hero Title (English)" className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          <textarea rows={2} value={s.heroBanner.subtitleFa} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, subtitleFa: e.target.value } })} placeholder="توضیح بنر (فارسی)" className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          <textarea dir="ltr" rows={2} value={s.heroBanner.subtitleEn} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, subtitleEn: e.target.value } })} placeholder="Hero Subtitle (English)" className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          <input value={s.heroBanner.primaryBtnTextFa} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, primaryBtnTextFa: e.target.value } })} placeholder="متن دکمه اول" className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          <input dir="ltr" value={s.heroBanner.primaryBtnUrl} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, primaryBtnUrl: e.target.value } })} placeholder="لینک دکمه اول (/category/all)" className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink" />
          <input value={s.heroBanner.secondaryBtnTextFa} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, secondaryBtnTextFa: e.target.value } })} placeholder="متن دکمه دوم" className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          <input dir="ltr" value={s.heroBanner.secondaryBtnUrl} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, secondaryBtnUrl: e.target.value } })} placeholder="لینک دکمه دوم (/request-part)" className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink" />
          <div className="flex items-center gap-2 sm:col-span-2">
            <input dir="ltr" value={s.heroBanner.imageUrl} onChange={(e) => setS({ ...s, heroBanner: { ...s.heroBanner, imageUrl: e.target.value } })} placeholder="آدرس تصویر بنر" className="flex-1 rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink" />
            <label className="cursor-pointer rounded-xl bg-scania-ice px-3 py-2 text-xs font-bold text-scania-blue">
              آپلود تصویر جدید
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadHeroImage(e.target.files[0])} />
            </label>
          </div>
        </div>
      </div>

      {/* 3. Discount & Cooperation Side Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-black">🔥 کارت تخفیف‌ها (بدون کد تخفیف)</h2>
            <button type="button" onClick={() => saveKey('discountCard', s.discountCard)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره</button>
          </div>
          <div className="space-y-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input type="checkbox" checked={s.discountCard.enabled !== false} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, enabled: e.target.checked } })} />
              نمایش کارت تخفیف در صفحه اصلی
            </label>
            <input value={s.discountCard.titleFa} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, titleFa: e.target.value } })} placeholder="تیتر تخفیف" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
            <input value={s.discountCard.subtitleFa} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, subtitleFa: e.target.value } })} placeholder="توضیح تخفیف" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
            <div className="grid grid-cols-2 gap-2">
              <input value={s.discountCard.btnTextFa} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, btnTextFa: e.target.value } })} placeholder="متن دکمه" className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
              <input dir="ltr" value={s.discountCard.btnUrl} onChange={(e) => setS({ ...s, discountCard: { ...s.discountCard, btnUrl: e.target.value } })} placeholder="/category/all?sort=discount" className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink" />
            </div>
          </div>
        </div>

        <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-black">🤝 کارت همکاری در فروش</h2>
            <button type="button" onClick={() => saveKey('cooperationCard', s.cooperationCard)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره</button>
          </div>
          <div className="space-y-2.5">
            <input value={s.cooperationCard.titleFa} onChange={(e) => setS({ ...s, cooperationCard: { ...s.cooperationCard, titleFa: e.target.value } })} placeholder="تیتر همکاری" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
            <input value={s.cooperationCard.subtitleFa} onChange={(e) => setS({ ...s, cooperationCard: { ...s.cooperationCard, subtitleFa: e.target.value } })} placeholder="توضیح همکاری" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
            <div className="grid grid-cols-2 gap-2">
              <input value={s.cooperationCard.btnTextFa} onChange={(e) => setS({ ...s, cooperationCard: { ...s.cooperationCard, btnTextFa: e.target.value } })} placeholder="متن دکمه" className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
              <input dir="ltr" value={s.cooperationCard.btnUrl} onChange={(e) => setS({ ...s, cooperationCard: { ...s.cooperationCard, btnUrl: e.target.value } })} placeholder="/cooperation" className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink" />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Telegram & Instagram Banners */}
      <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-black">📣 بنرهای تلگرام و اینستاگرام</h2>
          <button type="button" onClick={() => saveKey('socialBanners', s.socialBanners)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره شبکه‌های اجتماعی</button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-line p-3">
            <strong className="text-xs">تلگرام</strong>
            <input value={s.socialBanners.telegram.titleFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, telegram: { ...s.socialBanners.telegram, titleFa: e.target.value } } })} placeholder="تیتر تلگرام" className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-ink" />
            <input value={s.socialBanners.telegram.subtitleFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, telegram: { ...s.socialBanners.telegram, subtitleFa: e.target.value } } })} placeholder="زیرتیتر تلگرام" className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-ink" />
            <input dir="ltr" value={s.socialBanners.telegram.url} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, telegram: { ...s.socialBanners.telegram, url: e.target.value } } })} placeholder="https://t.me/scaniachi" className="w-full rounded-lg border border-line bg-white px-3 py-1.5 font-mono text-xs text-ink" />
          </div>
          <div className="space-y-2 rounded-xl border border-line p-3">
            <strong className="text-xs">اینستاگرام</strong>
            <input value={s.socialBanners.instagram.titleFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, instagram: { ...s.socialBanners.instagram, titleFa: e.target.value } } })} placeholder="تیتر اینستاگرام" className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-ink" />
            <input value={s.socialBanners.instagram.subtitleFa} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, instagram: { ...s.socialBanners.instagram, subtitleFa: e.target.value } } })} placeholder="زیرتیتر اینستاگرام" className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-xs text-ink" />
            <input dir="ltr" value={s.socialBanners.instagram.url} onChange={(e) => setS({ ...s, socialBanners: { ...s.socialBanners, instagram: { ...s.socialBanners.instagram, url: e.target.value } } })} placeholder="https://instagram.com/scania.chi" className="w-full rounded-lg border border-line bg-white px-3 py-1.5 font-mono text-xs text-ink" />
          </div>
        </div>
      </div>

      {/* 5. Cooperation Page + About + Contact Pages */}
      <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-black">📄 محتوای صفحه‌ی همکاری در فروش، قوانین و پنل همکاران</h2>
          <button type="button" onClick={() => saveKey('cooperationPage', s.cooperationPage)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره صفحه‌ی همکاری</button>
        </div>
        <div className="space-y-2.5">
          <input value={s.cooperationPage.titleFa} onChange={(e) => setS({ ...s, cooperationPage: { ...s.cooperationPage, titleFa: e.target.value } })} placeholder="عنوان صفحه‌ی همکاری" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          <textarea rows={2} value={s.cooperationPage.introFa} onChange={(e) => setS({ ...s, cooperationPage: { ...s.cooperationPage, introFa: e.target.value } })} placeholder="متن معرفی همکاری" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          <textarea rows={4} value={s.cooperationPage.rulesFa.join('\n')} onChange={(e) => setS({ ...s, cooperationPage: { ...s.cooperationPage, rulesFa: e.target.value.split('\n').filter(Boolean) } })} placeholder="هر قانون در یک خط..." className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          <textarea rows={2} value={s.cooperationPage.panelWelcomeFa} onChange={(e) => setS({ ...s, cooperationPage: { ...s.cooperationPage, panelWelcomeFa: e.target.value } })} placeholder="متن خوشامدگویی پنل همکاری در فروش داخل پروفایل کاربر" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-black">🏢 صفحه‌ی درباره‌ی ما</h2>
            <button type="button" onClick={() => saveKey('aboutPage', s.aboutPage)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره</button>
          </div>
          <div className="space-y-2.5">
            <input value={s.aboutPage.titleFa} onChange={(e) => setS({ ...s, aboutPage: { ...s.aboutPage, titleFa: e.target.value } })} className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
            <textarea rows={5} value={s.aboutPage.bodyFa} onChange={(e) => setS({ ...s, aboutPage: { ...s.aboutPage, bodyFa: e.target.value } })} className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          </div>
        </div>

        <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-black">☎️ صفحه‌ی تماس با ما</h2>
            <button type="button" onClick={() => saveKey('contactPage', s.contactPage)} className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white">ذخیره</button>
          </div>
          <div className="space-y-2.5">
            <input value={s.contactPage.titleFa} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, titleFa: e.target.value } })} className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
            <textarea rows={3} value={s.contactPage.bodyFa} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, bodyFa: e.target.value } })} className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
            <input value={s.contactPage.addressFa} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, addressFa: e.target.value } })} placeholder="نشانی" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
            <input value={s.contactPage.workHoursFa} onChange={(e) => setS({ ...s, contactPage: { ...s.contactPage, workHoursFa: e.target.value } })} placeholder="ساعات کاری" className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
          </div>
        </div>
      </div>
    </div>
  );
}
