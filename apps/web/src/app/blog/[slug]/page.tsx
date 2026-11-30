import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { API_BASE } from '@/lib/api/client';
import { SITE_URL } from '@/lib/seo/structured-data';

type Props = { params: Promise<{ slug: string }> };

async function getPost(slug: string) {
  try {
    const res = await fetch(`${API_BASE}/cms/blog/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
    if (res.ok) return (await res.json()) as { slug: string; titleFa: string; bodyFa: string; seoTitleFa?: string; seoDescFa?: string };
  } catch {
    // fallback
  }
  return {
    slug,
    titleFa: 'راهنمای تخصصی قطعات استوک اصلی اسکانیا',
    bodyFa: 'برای استعلام دقیق تطابق شماره‌ی فنی OEM قطعه با شاسی کامیون اسکانیا، می‌توانید کد فنی را در نوار جستجوی سایت وارد کرده یا با شماره‌ی 09153441442 تماس بگیرید.',
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  return {
    title: post.seoTitleFa || post.titleFa,
    description: post.seoDescFa || post.bodyFa.slice(0, 155),
    alternates: { canonical: `${SITE_URL}/blog/${slug}` },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-4 flex gap-2 text-xs text-ink-muted">
        <Link href="/">خانه</Link> / <Link href="/blog">مقالات فنی</Link> / <span className="text-scania-navy">{post.titleFa}</span>
      </nav>
      <div className="rounded-hero border border-line bg-white p-6 shadow-soft sm:p-8">
        <h1 className="mb-4 text-2xl font-black leading-snug text-scania-navy">{post.titleFa}</h1>
        <div className="whitespace-pre-line text-sm leading-8 text-ink-soft">{post.bodyFa}</div>
        <div className="mt-7 rounded-xl border border-blue-200 bg-scania-ice p-4 text-xs font-bold text-scania-navy">
          نیاز به مشاوره‌ی فنی یا استعلام قیمت دارید؟ با شماره‌ی <a href="tel:09153441442" className="font-mono text-scania-blue">09153441442</a> تماس بگیرید.
        </div>
      </div>
    </article>
  );
}
