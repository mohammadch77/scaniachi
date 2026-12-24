'use client';

import React from 'react';
import Link from 'next/link';
import { AppIcon, type IconName } from '@/components/icons';
import { useStore } from '@/context/store-context';
import type { BlogPostSummaryDto } from '@/lib/api/types';

function safeIcon(name?: string): IconName {
  if (name === 'shield' || name === 'truck' || name === 'video' || name === 'phone' || name === 'verified' || name === 'clock') {
    return name;
  }
  return 'shield';
}

export function HomeBottomSections({ blogPosts = [] }: { blogPosts?: BlogPostSummaryDto[] }) {
  const { isEn, settings } = useStore();
  const hs = settings.homeSections;
  const trustItems = isEn ? hs.trustItemsEn : hs.trustItemsFa;
  const latestFour = blogPosts.slice(0, 4);

  return (
    <>
      {/* 1. Missing Part Inquiry CTA Box */}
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

      {/* 2. Latest 4 Blog Articles Directly Below Missing Part Box */}
      {latestFour.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:mb-5">
            <h2 className="text-lg font-black text-scania-navy sm:text-xl">
              {isEn ? (
                <>
                  {hs.blogSectionTitleEn || 'Latest'}{' '}
                  <span className="text-scania-blue">{hs.blogSectionHighlightEn || 'Scania Technical Articles'}</span>
                </>
              ) : (
                <>
                  {hs.blogSectionTitleFa || 'آخرین مقالات و'}{' '}
                  <span className="text-scania-blue">{hs.blogSectionHighlightFa || 'راهنمای فنی اسکانیا'}</span>
                </>
              )}
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-1.5 text-xs font-bold text-scania-navy transition hover:border-scania-blue hover:text-scania-blue"
            >
              {isEn ? hs.blogSectionBtnEn || 'View All Articles' : hs.blogSectionBtnFa || 'مشاهده‌ی همه‌ی مقالات وبلاگ'}
              <AppIcon name="arrowLeft" size={13} className={isEn ? 'rotate-180' : ''} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {latestFour.map((post) => {
              const title = isEn && post.titleEn ? post.titleEn : post.titleFa;
              const excerpt = isEn && post.excerptEn ? post.excerptEn : post.excerptFa;
              const catName = post.category
                ? isEn && post.category.nameEn
                  ? post.category.nameEn
                  : post.category.nameFa
                : isEn
                  ? 'Technical Guide'
                  : 'راهنمای فنی';

              return (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-panel border border-line bg-white shadow-soft transition hover:-translate-y-0.5 hover:border-scania-blue hover:shadow-card"
                >
                  <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-scania-deep via-scania-navy to-scania-blue">
                    {post.coverImageUrl ? (
                      <img
                        src={post.coverImageUrl}
                        alt={post.coverImageAlt || title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-blue-100/90">
                        <AppIcon name="sparkles" size={26} />
                        <span className="text-[10px] font-bold">ScaniaChi Tech</span>
                      </div>
                    )}
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-scania-navy shadow-xs">
                      {catName}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="mb-1.5 line-clamp-2 text-xs font-black leading-6 text-scania-navy group-hover:text-scania-blue sm:text-sm">
                        {title}
                      </h3>
                      {excerpt && (
                        <p className="line-clamp-2 text-[11px] leading-5 text-ink-muted">{excerpt}</p>
                      )}
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-scania-blue">
                      {isEn ? 'Read Article' : 'مطالعه‌ی مقاله'}
                      <AppIcon name="arrowLeft" size={12} className={isEn ? 'rotate-180' : ''} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Trust Feature Cards */}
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
