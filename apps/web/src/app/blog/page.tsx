'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { API_BASE } from '@/lib/api/client';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';

interface BlogCategoryItem {
  id: string;
  slug: string;
  nameFa: string;
  nameEn?: string | null;
}

interface BlogPostItem {
  id: string;
  slug: string;
  titleFa: string;
  titleEn?: string | null;
  excerptFa?: string | null;
  excerptEn?: string | null;
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
  tags?: string[];
  publishedAt?: string | null;
  category?: BlogCategoryItem | null;
}

export default function BlogIndexPage() {
  const { isEn } = useStore();
  const [categories, setCategories] = useState<BlogCategoryItem[]>([]);
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [activeCat, setActiveCat] = useState<string>('');

  useEffect(() => {
    fetch(`${API_BASE}/cms/blog/categories`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => Array.isArray(d) && setCategories(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const q = activeCat ? `?category=${encodeURIComponent(activeCat)}` : '';
    fetch(`${API_BASE}/cms/blog${q}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => Array.isArray(d) && setPosts(d))
      .catch(() => {});
  }, [activeCat]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-7 rounded-hero bg-gradient-to-l from-scania-deep via-scania-navy to-scania-blue p-7 text-white shadow-card">
        <h1 className="mb-2 text-2xl font-black sm:text-3xl">
          {isEn ? 'ScaniaChi Technical Magazine & Guides' : 'مجله و راهنمای فنی قطعات اسکانیا'}
        </h1>
        <p className="max-w-2xl text-xs leading-7 text-blue-100 sm:text-sm">
          {isEn
            ? 'Technical articles on Scania ECUs, sensors, error codes, and genuine part identification.'
            : 'مقالات تخصصی بررسی بردهای ECU، کوآردیناتور COO7، سنسورها و راهنمای تشخیص قطعات اصلی اسکانیا.'}
        </p>
      </div>

      {categories.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCat('')}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
              activeCat === '' ? 'bg-scania-blue text-white' : 'border border-line bg-white text-ink-soft'
            }`}
          >
            {isEn ? 'All Articles' : 'همه‌ی مقالات'}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCat(c.slug)}
              className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                activeCat === c.slug ? 'bg-scania-blue text-white' : 'border border-line bg-white text-ink-soft'
              }`}
            >
              {isEn && c.nameEn ? c.nameEn : c.nameFa}
            </button>
          ))}
        </div>
      )}

      {posts.length === 0 ? (
        <div className="rounded-hero border border-line bg-white p-10 text-center text-sm text-ink-muted">
          {isEn ? 'No articles published in this category yet.' : 'در حال حاضر مقاله‌ای در این دسته ثبت نشده است.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-panel border border-line bg-white shadow-soft transition hover:-translate-y-0.5 hover:border-scania-blue hover:shadow-card"
            >
              <div>
                <div className="flex h-44 items-center justify-center overflow-hidden border-b border-line bg-gradient-to-b from-white to-scania-ice p-2">
                  {post.coverImageUrl ? (
                    <img
                      src={post.coverImageUrl}
                      alt={post.coverImageAlt || post.titleFa}
                      className="max-h-full max-w-full rounded-lg object-contain transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <AppIcon name="cpu" size={40} className="text-scania-blue" />
                  )}
                </div>
                <div className="p-5">
                  {post.category && (
                    <span className="mb-2 inline-block rounded-full bg-scania-ice px-2.5 py-0.5 text-[10px] font-bold text-scania-blue">
                      {isEn && post.category.nameEn ? post.category.nameEn : post.category.nameFa}
                    </span>
                  )}
                  <h2 className="mb-2 text-base font-black leading-7 text-scania-navy group-hover:text-scania-blue">
                    {isEn && post.titleEn ? post.titleEn : post.titleFa}
                  </h2>
                  {(post.excerptFa || post.excerptEn) && (
                    <p className="text-xs leading-6 text-ink-soft line-clamp-3">
                      {isEn && post.excerptEn ? post.excerptEn : post.excerptFa}
                    </p>
                  )}
                </div>
              </div>
              <div className="px-5 pb-4 text-xs font-extrabold text-scania-blue">
                {isEn ? 'Read Article →' : 'مطالعه‌ی مقاله ←'}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
