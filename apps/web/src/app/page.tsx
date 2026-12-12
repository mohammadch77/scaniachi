import React from 'react';
import Link from 'next/link';
import { fetchBootstrap } from '@/lib/api/client';
import { AppIcon, type IconName } from '@/components/icons';
import { HomeHeroAndBanners } from '@/components/store/HomeHeroAndBanners';
import { HomeProductsSection } from '@/components/store/HomeProductsSection';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { categories, featuredProducts } = await fetchBootstrap();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <HomeHeroAndBanners categories={categories} />

      {/* TABBED PRODUCTS SHOWCASE */}
      <HomeProductsSection products={featuredProducts} />

      {/* MISSING PART REQUEST CTA */}
      <section className="mb-10 flex flex-col items-center justify-between gap-4 rounded-hero border border-blue-200 bg-scania-ice p-6 md:flex-row md:p-8">
        <div>
          <h2 className="mb-1 text-lg font-black text-scania-navy">
            قطعه‌ی مورد نظرتان را با شماره‌ی فنی پیدا نکردید؟
          </h2>
          <p className="text-xs leading-6 text-ink-soft sm:text-sm">
            نام قطعه، شماره‌ی فنی (Part Number) یا مدل اسکانیا را ثبت کنید تا تیم تأمین اسکانیاچی از انبار اصلی بررسی کرده و به شما اطلاع دهد.
          </p>
        </div>
        <Link
          href="/request-part"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-scania-blue px-6 py-3 text-xs font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover"
        >
          <AppIcon name="plus" size={16} />
          ثبت درخواست قطعه‌ی ناموجود
        </Link>
      </section>

      {/* 4-COLUMN TRUST STRIP */}
      <section className="grid grid-cols-1 gap-4 rounded-panel border border-line bg-white p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: 'shield' as IconName, title: 'تضمین اصالت اروپایی', desc: 'استوک اصلی تست‌شده با مهلت تست فنی' },
          { icon: 'truck' as IconName, title: 'ارسال فوری به سراسر کشور', desc: 'باربری مطمئن، تیپاکس و تحویل حضوری' },
          { icon: 'video' as IconName, title: 'تصویر و ویدیوی واقعی', desc: 'مشاهده‌ی دقیق قطعه پیش از خرید' },
          { icon: 'phone' as IconName, title: 'مشاوره‌ی تخصصی اسکانیا', desc: 'تطبیق شماره‌ی فنی با شاسی کامیون شما' },
        ].map((item) => (
          <div key={item.title} className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-scania-ice text-scania-blue">
              <AppIcon name={item.icon} size={22} />
            </div>
            <div>
              <strong className="block text-sm font-black text-scania-navy">{item.title}</strong>
              <span className="text-xs text-ink-muted">{item.desc}</span>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
