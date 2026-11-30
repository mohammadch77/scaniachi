import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { API_BASE } from '@/lib/api/client';
import { SITE_URL } from '@/lib/seo/structured-data';

export const metadata: Metadata = {
  title: 'مقالات فنی و راهنمای قطعات اسکانیا',
  description: 'آموزش‌های تخصصی تشخیص سلامت برد ECU، فلت فرمان، سنسورها و مشترکات قطعات استوک اسکانیا سری R، S و G.',
  alternates: { canonical: `${SITE_URL}/blog` },
};

const FALLBACK_POSTS = [
  { slug: 'rahnamaye-kharid-board-ecu-scania-s8', titleFa: 'راهنمای تخصصی تشخیص سلامت برد ECU موتور اسکانیا S8 استوک اروپایی', excerptFa: 'چگونه پیش از خرید برد موتور اسکانیا S8 از پلمپ بودن، سلامت پین‌ها و تست SDP3 مطمئن شویم؟' },
  { slug: 'alamat-kharabi-felt-farman-scania-r-s', titleFa: 'علائم خرابی فلت فرمان (ساعت فرمان) اسکانیا سری R و S و زمان تعویض', excerptFa: 'از کار افتادن دکمه‌های روی فرمان، بوق و خطای ایربگ از مهم‌ترین نشانه‌های پارگی فلت فرمان اسکانیاست.' },
  { slug: 'moshtarakat-ghataat-scania-r420-r450', titleFa: 'مشترکات قطعات برقی و سنسورهای اسکانیا R420، R440 و R450', excerptFa: 'کدام سنسورها، کلیدهای داشبورد و بردها بین نسل‌های مختلف اسکانیا مشترک هستند؟' },
];

export default async function BlogIndexPage() {
  let posts = FALLBACK_POSTS;
  try {
    const res = await fetch(`${API_BASE}/cms/blog`, { next: { revalidate: 60 } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) posts = data;
    }
  } catch {
    // fallback
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-black text-scania-navy">مجله و راهنمای فنی قطعات اسکانیا</h1>
      <p className="mb-7 text-xs text-ink-muted">مقالات تخصصی جهت انتخاب دقیق قطعات استوک اروپایی بر اساس شماره‌ی فنی OEM</p>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {posts.map((p) => (
          <article key={p.slug} className="flex flex-col justify-between rounded-panel border border-line bg-white p-5 shadow-soft transition hover:border-scania-blue hover:shadow-card">
            <div>
              <span className="mb-2 inline-block rounded-full bg-scania-ice px-2.5 py-0.5 text-[10px] font-extrabold text-scania-blue">
                راهنمای فنی اسکانیا
              </span>
              <Link href={`/blog/${p.slug}`}>
                <h2 className="mb-2 text-base font-black leading-7 text-scania-navy hover:text-scania-blue">{p.titleFa}</h2>
              </Link>
              <p className="text-xs leading-6 text-ink-soft">{p.excerptFa}</p>
            </div>
            <Link href={`/blog/${p.slug}`} className="mt-4 inline-block text-xs font-extrabold text-scania-blue hover:underline">
              مطالعه‌ی مقاله ←
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
