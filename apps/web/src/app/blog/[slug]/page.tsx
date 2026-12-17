import React from 'react';
import type { Metadata } from 'next';
import { API_BASE } from '@/lib/api/client';
import { SITE_URL } from '@/lib/seo/structured-data';
import { BlogPostClient, type BlogDetailData } from '@/components/store/BlogPostClient';

type Props = { params: Promise<{ slug: string }> };

async function getPost(slug: string): Promise<BlogDetailData & { seoTitleFa?: string; seoDescFa?: string }> {
  try {
    const res = await fetch(`${API_BASE}/cms/blog/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
    if (res.ok) return (await res.json()) as BlogDetailData & { seoTitleFa?: string; seoDescFa?: string };
  } catch {
    // fallback
  }
  return {
    slug,
    titleFa: 'راهنمای تخصصی قطعات استوک اصلی اسکانیا',
    titleEn: 'Scania Genuine European Used Parts Guide',
    bodyFa: 'برای استعلام دقیق تطابق شماره‌ی فنی OEM قطعه با شاسی کامیون اسکانیا، می‌توانید کد فنی را در نوار جستجوی سایت وارد کرده یا با شماره‌ی 09153441442 تماس بگیرید.',
    bodyEn: 'To verify OEM part number compatibility with your Scania chassis, search the code in the top search bar or contact our technical team directly.',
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
  return <BlogPostClient post={post} />;
}
