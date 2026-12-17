'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/context/store-context';

export interface BlogDetailData {
  slug: string;
  titleFa: string;
  titleEn?: string | null;
  bodyFa: string;
  bodyEn?: string | null;
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
}

export function BlogPostClient({ post }: { post: BlogDetailData }) {
  const { isEn, settings } = useStore();
  const title = isEn && post.titleEn ? post.titleEn : post.titleFa;
  const body = isEn && post.bodyEn ? post.bodyEn : post.bodyFa;
  const phone = settings.phones?.[0]?.number || '09153441442';

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-4 flex flex-wrap gap-2 text-xs text-ink-muted">
        <Link href="/">{isEn ? 'Home' : 'خانه'}</Link> /{' '}
        <Link href="/blog">{isEn ? 'Technical Blog' : 'مقالات فنی'}</Link> /{' '}
        <span className="text-scania-navy">{title}</span>
      </nav>
      <div className="rounded-hero border border-line bg-white p-6 shadow-soft sm:p-8">
        {post.coverImageUrl && (
          <div className="mb-5 flex max-h-72 items-center justify-center overflow-hidden rounded-xl border border-line bg-scania-ice/40 p-2">
            <img src={post.coverImageUrl} alt={post.coverImageAlt || title} className="max-h-68 object-contain" />
          </div>
        )}
        <h1 className="mb-4 text-xl font-black leading-snug text-scania-navy sm:text-2xl">{title}</h1>
        <div className="whitespace-pre-line text-sm leading-8 text-ink-soft">{body}</div>
        <div className="mt-7 rounded-xl border border-blue-200 bg-scania-ice p-4 text-xs font-bold text-scania-navy">
          {isEn ? 'Need technical advice or OEM compatibility check? Call ' : 'نیاز به مشاوره‌ی فنی یا استعلام قیمت دارید؟ با شماره‌ی '}
          <a href={`tel:${phone}`} dir="ltr" className="font-mono text-scania-blue hover:underline">
            {phone}
          </a>
          {isEn ? '.' : ' تماس بگیرید.'}
        </div>
      </div>
    </article>
  );
}
