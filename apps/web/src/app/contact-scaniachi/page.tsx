import React from 'react';
import type { Metadata } from 'next';
import { SITE_BRAND } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { SITE_URL } from '@/lib/seo/structured-data';

export const metadata: Metadata = {
  title: 'تماس با اسکانیاچی — استعلام و مشاوره فنی',
  description: 'شماره‌های تماس مستقیم، واتساپ، تلگرام و اینستاگرام فروشگاه قطعات استوک اسکانیاچی.',
  alternates: { canonical: `${SITE_URL}/contact-scaniachi` },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-hero border border-line bg-white p-7 shadow-soft">
        <h1 className="mb-4 text-2xl font-black text-scania-navy">تماس مستقیم با اسکانیاچی</h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {SITE_BRAND.phones.map((p) => (
            <a key={p.number} href={`tel:${p.number}`} className="flex items-center gap-3 rounded-panel border border-line bg-surface-canvas p-4 hover:border-scania-blue">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-scania-blue text-white"><AppIcon name="phone" size={20} /></div>
              <div>
                <span className="block text-xs text-ink-muted">{p.labelFa}</span>
                <strong className="font-mono text-base text-scania-navy" dir="ltr">{p.number}</strong>
              </div>
            </a>
          ))}
          <a href={SITE_BRAND.telegramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-panel border border-line bg-surface-canvas p-4 hover:border-scania-blue">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-scania-navy text-white"><AppIcon name="send" size={20} /></div>
            <div>
              <span className="block text-xs text-ink-muted">کانال و ربات تلگرام</span>
              <strong className="font-mono text-sm text-scania-navy">{SITE_BRAND.telegramHandle}</strong>
            </div>
          </a>
          <a href={SITE_BRAND.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-panel border border-line bg-surface-canvas p-4 hover:border-scania-blue">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-scania-navy text-white"><AppIcon name="sparkles" size={20} /></div>
            <div>
              <span className="block text-xs text-ink-muted">صفحه‌ی اینستاگرام</span>
              <strong className="font-mono text-sm text-scania-navy">{SITE_BRAND.instagramHandle}</strong>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
