'use client';

import React from 'react';
import Link from 'next/link';
import { AppIcon, type IconName } from '@/components/icons';
import { useStore } from '@/context/store-context';

function safeIcon(name?: string): IconName {
  if (name === 'shield' || name === 'truck' || name === 'video' || name === 'phone' || name === 'verified' || name === 'clock') {
    return name;
  }
  return 'shield';
}

export function HomeBottomSections() {
  const { isEn, settings } = useStore();
  const hs = settings.homeSections;
  const trustItems = isEn ? hs.trustItemsEn : hs.trustItemsFa;

  return (
    <>
      <section className="mb-10 flex flex-col items-center justify-between gap-4 rounded-hero border border-blue-200 bg-scania-ice p-6 md:flex-row md:p-8">
        <div>
          <h2 className="mb-1 text-lg font-black text-scania-navy">
            {isEn ? hs.missingCtaTitleEn : hs.missingCtaTitleFa}
          </h2>
          <p className="text-xs leading-6 text-ink-soft sm:text-sm">
            {isEn ? hs.missingCtaSubtitleEn : hs.missingCtaSubtitleFa}
          </p>
        </div>
        <Link
          href="/request-part"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-scania-blue px-6 py-3 text-xs font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover"
        >
          <AppIcon name="plus" size={16} />
          {isEn ? hs.missingCtaBtnEn : hs.missingCtaBtnFa}
        </Link>
      </section>

      <section className="grid grid-cols-1 gap-4 rounded-panel border border-line bg-white p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
        {trustItems.map((item, idx) => (
          <div key={`${item.title}-${idx}`} className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-scania-ice text-scania-blue">
              <AppIcon name={safeIcon(item.icon)} size={22} />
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
