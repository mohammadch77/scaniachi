import React from 'react';
import Link from 'next/link';
import { SITE_BRAND } from '@scaniachi/shared';
import { fetchBootstrap } from '@/lib/api/client';
import { AppIcon, type IconName } from '@/components/icons';
import { HomeProductsSection } from '@/components/store/HomeProductsSection';

function categoryIcon(key?: string | null): IconName {
  if (key === 'cpu' || key === 'sliders' || key === 'compass' || key === 'cog' || key === 'wrench' || key === 'truck') {
    return key;
  }
  return 'package';
}

export default async function HomePage() {
  const { categories, featuredProducts } = await fetchBootstrap();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* HERO GRID — Pashik Clean Studio + Scania Deep Blue Power */}
      <section className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-hero bg-gradient-to-l from-scania-deep via-scania-navy to-scania-blue p-7 text-white shadow-card lg:col-span-2 lg:p-9">
          <div className="relative z-10 max-w-lg">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-bold">
              <AppIcon name="truck" size={14} />
              واردکننده‌ی مستقیم قطعات اصلی و استوک اروپایی اسکانیا
            </span>
            <h1 className="mb-3 text-2xl font-black leading-snug sm:text-3xl">
              قطعات اصلی اسکانیا با تست فنی، ویدیوی واقعی و ارسال فوری
            </h1>
            <p className="mb-6 text-sm leading-7 text-blue-100">
              تخصصی‌ترین مرجع برد ECU، کلیدهای اتاق و داشبورد، فلت فرمان و لوازم استوک اروپایی اسکانیا سری R، S، G و P با قیمت ارزی به‌روز و ارسال سریع به سراسر ایران و عراق.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/category/all"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-black text-scania-navy shadow-soft transition hover:bg-scania-ice"
              >
                مشاهده‌ی قطعات موجود
                <AppIcon name="arrowLeft" size={15} />
              </Link>
              <Link
                href="/request-part"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                استعلام قطعه‌ی ناموجود
              </Link>
            </div>
          </div>

          <div className="pointer-events-none absolute left-6 top-1/2 hidden h-52 w-52 -translate-y-1/2 items-center justify-center rounded-3xl bg-white p-3 shadow-float md:flex">
            <img
              src="/images/brand/logo-emblem.jpg"
              alt="نشان رسمی اسکانیاچی"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-1 flex-col justify-between rounded-panel border border-blue-200 border-t-4 border-t-scania-red bg-gradient-to-b from-white to-scania-ice p-5 shadow-soft">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-scania-red px-2.5 py-0.5 text-[11px] font-black text-white">
                <AppIcon name="flame" size={12} />
                جشنواره‌ی فروش ویژه
              </span>
              <h2 className="mt-2.5 text-base font-black text-scania-navy">
                تخفیف ویژه‌ی بردها، ECU و کلیدهای داشبورد
              </h2>
              <p className="mt-1 text-xs text-ink-soft">
                با کد تخفیف <span className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-scania-blue">SCANIACHI10</span> تا ۳ میلیون تومان تخفیف بگیرید.
              </p>
            </div>
            <Link
              href="/category/all?sort=discount"
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-scania-blue py-2.5 text-xs font-extrabold text-white transition hover:bg-scania-blueHover"
            >
              مشاهده‌ی تخفیف‌ها
              <AppIcon name="arrowLeft" size={14} />
            </Link>
          </div>

          <div className="flex flex-1 flex-col justify-between rounded-panel border border-line bg-white p-5 shadow-soft">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                <AppIcon name="wrench" size={12} />
                ویژه‌ی تعمیرگاه‌ها و همکاران
              </span>
              <h2 className="mt-2 text-sm font-black text-scania-navy">
                قیمت همکاری و خرید اعتباری قطعات اسکانیا
              </h2>
              <p className="mt-1 text-xs leading-6 text-ink-muted">
                تعمیرگاه‌ها و فروشندگان تأییدشده پس از ورود، قیمت عمده و اعتبار کیف پول اختصاصی دریافت می‌کنند.
              </p>
            </div>
            <Link
              href="/request-part"
              className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-line-strong py-2 text-xs font-bold text-scania-navy transition hover:border-scania-blue hover:bg-scania-ice hover:text-scania-blue"
            >
              درخواست همکاری و استعلام عمده
            </Link>
          </div>
        </div>
      </section>

      {/* PASHIK-STYLE 2-COL COMMUNITY BANNERS */}
      <section className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-2">
        <a
          href={SITE_BRAND.telegramUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between gap-4 rounded-panel border border-blue-200 bg-gradient-to-l from-scania-ice to-white px-5 py-4 shadow-soft transition hover:border-scania-blue"
        >
          <div>
            <strong className="block text-sm font-black text-scania-navy">
              کانال و ربات تلگرام اسکانیاچی
            </strong>
            <span className="text-xs text-ink-soft">
              اعلان موجودی جدید و استعلام فوری قطعات (<span dir="ltr" className="inline-block font-mono">{SITE_BRAND.telegramHandle}</span>)
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-scania-blue px-4 py-2 text-xs font-extrabold text-white">
            <AppIcon name="send" size={13} />
            عضویت
          </span>
        </a>

        <a
          href={SITE_BRAND.instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between gap-4 rounded-panel border border-line bg-white px-5 py-4 shadow-soft transition hover:border-scania-navy"
        >
          <div>
            <strong className="block text-sm font-black text-scania-navy">
              صفحه‌ی اینستاگرام اسکانیاچی (<span dir="ltr" className="inline-block font-mono">{SITE_BRAND.instagramHandle}</span>)
            </strong>
            <span className="text-xs text-ink-soft">
              ویدیوهای واقعی تست قطعات، مشترکات اسکانیا و گزارش اجناس ارسالی روزانه
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-scania-navy px-4 py-2 text-xs font-extrabold text-white">
            مشاهده
            <AppIcon name="arrowLeft" size={13} />
          </span>
        </a>
      </section>

      {/* HESAM-STYLE 3×2 CATEGORY BENTO GRID IN BLUE & WHITE */}
      <section className="mb-12">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-black text-scania-navy">
            دسته‌بندی‌های <span className="text-scania-blue">تخصصی قطعات اسکانیا</span>
          </h2>
          <Link
            href="/category/all"
            className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-4 py-1.5 text-xs font-bold text-scania-navy hover:border-scania-blue hover:text-scania-blue"
          >
            همه‌ی دسته‌ها
            <AppIcon name="arrowLeft" size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group flex items-center justify-between gap-4 rounded-panel border border-line bg-gradient-to-l from-white to-scania-ice p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-scania-blue hover:bg-white hover:shadow-card"
            >
              <div>
                <h3 className="mb-1 text-base font-black text-scania-navy group-hover:text-scania-blue">
                  {cat.nameFa}
                </h3>
                <p className="mb-3 line-clamp-1 text-xs text-ink-muted">{cat.descriptionFa}</p>
                <span className="inline-flex items-center gap-1 rounded-full bg-scania-navy px-3 py-1 text-[11px] font-bold text-white transition group-hover:bg-scania-blue">
                  مشاهده
                  <AppIcon name="arrowLeft" size={12} />
                </span>
              </div>
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-line bg-white text-scania-blue shadow-soft">
                <AppIcon name={categoryIcon(cat.iconKey)} size={28} />
              </div>
            </Link>
          ))}
        </div>
      </section>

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

      {/* PASHIK-STYLE 4-COLUMN TRUST STRIP */}
      <section className="grid grid-cols-1 gap-4 rounded-panel border border-line bg-white p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: 'shield' as IconName, title: 'تضمین اصالت اروپایی', desc: 'استوک اصلی تست‌شده با مهلت تست فنی' },
          { icon: 'truck' as IconName, title: 'ارسال فوری ایران و عراق', desc: 'باربری مطمئن، تیپاکس و تحویل حضوری' },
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
