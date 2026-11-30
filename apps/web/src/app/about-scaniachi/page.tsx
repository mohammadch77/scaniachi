import React from 'react';
import type { Metadata } from 'next';
import { SITE_BRAND } from '@scaniachi/shared';
import { SITE_URL } from '@/lib/seo/structured-data';

export const metadata: Metadata = {
  title: 'درباره‌ی اسکانیاچی — واردکننده قطعات استوک اصلی اسکانیا',
  description: 'آشنایی با مجموعه‌ی اسکانیاچی، مرجع تخصصی واردات برد ECU و لوازم استوک اروپایی اسکانیا.',
  alternates: { canonical: `${SITE_URL}/about-scaniachi` },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-hero border border-line bg-white p-7 shadow-soft">
        <h1 className="mb-4 text-2xl font-black text-scania-navy">درباره‌ی مجموعه‌ی قطعات خودرو اسکانیاچی</h1>
        <p className="mb-4 text-sm leading-8 text-ink-soft">
          مجموعه‌ی <strong>{SITE_BRAND.nameFa}</strong> به‌عنوان واردکننده‌ی مستقیم و تخصصی قطعات استوک اصلی اروپایی اسکانیا، تمرکز خود را بر تأمین بردهای الکترونیکی (ECU S6/S8، کوآردیناتور COO7)، کلیدهای اتاق و داشبورد، فلت فرمان، سنسورها و قطعات کلیدی سری‌های R، S، G و P قرار داده است.
        </p>
        <p className="text-sm leading-8 text-ink-soft">
          تمامی قطعات پیش از عرضه روی دستگاه‌های تست تخصصی بررسی شده و همراه با تصویر و ویدیوی واقعی قطعه و مهلت تست فنی به سراسر ایران و عراق ارسال می‌شوند.
        </p>
      </div>
    </div>
  );
}
