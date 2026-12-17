'use client';

import React from 'react';
import Link from 'next/link';
import { AppIcon, type IconName } from '@/components/icons';
import { useStore } from '@/context/store-context';

export function HomeBottomSections() {
  const { isEn } = useStore();

  const trustItems: Array<{ icon: IconName; title: string; desc: string }> = isEn
    ? [
        { icon: 'shield', title: 'Genuine EU Authenticity', desc: 'Factory-sealed & tested European parts' },
        { icon: 'truck', title: 'Fast Nationwide Dispatch', desc: 'Express courier, freight & local pickup' },
        { icon: 'video', title: 'Real Photos & Test Video', desc: 'Inspect the exact part before ordering' },
        { icon: 'phone', title: 'Scania Technical Support', desc: 'VIN & OEM part number verification' },
      ]
    : [
        { icon: 'shield', title: 'تضمین اصالت اروپایی', desc: 'استوک اصلی تست‌شده با مهلت تست فنی' },
        { icon: 'truck', title: 'ارسال فوری به سراسر کشور', desc: 'باربری مطمئن، تیپاکس و تحویل حضوری' },
        { icon: 'video', title: 'تصویر و ویدیوی واقعی', desc: 'مشاهده‌ی دقیق قطعه پیش از خرید' },
        { icon: 'phone', title: 'مشاوره‌ی تخصصی اسکانیا', desc: 'تطبیق شماره‌ی فنی با شاسی کامیون شما' },
      ];

  return (
    <>
      <section className="mb-10 flex flex-col items-center justify-between gap-4 rounded-hero border border-blue-200 bg-scania-ice p-6 md:flex-row md:p-8">
        <div>
          <h2 className="mb-1 text-lg font-black text-scania-navy">
            {isEn
              ? "Couldn't find your Scania part by OEM number?"
              : 'قطعه‌ی مورد نظرتان را با شماره‌ی فنی پیدا نکردید؟'}
          </h2>
          <p className="text-xs leading-6 text-ink-soft sm:text-sm">
            {isEn
              ? 'Submit the part name, OEM Part Number, or truck model so our sourcing team checks our central warehouse and contacts you.'
              : 'نام قطعه، شماره‌ی فنی (Part Number) یا مدل اسکانیا را ثبت کنید تا تیم تأمین اسکانیاچی از انبار اصلی بررسی کرده و به شما اطلاع دهد.'}
          </p>
        </div>
        <Link
          href="/request-part"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-scania-blue px-6 py-3 text-xs font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover"
        >
          <AppIcon name="plus" size={16} />
          {isEn ? 'Submit Missing Part Inquiry' : 'ثبت درخواست قطعه‌ی ناموجود'}
        </Link>
      </section>

      <section className="grid grid-cols-1 gap-4 rounded-panel border border-line bg-white p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
        {trustItems.map((item) => (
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
    </>
  );
}
