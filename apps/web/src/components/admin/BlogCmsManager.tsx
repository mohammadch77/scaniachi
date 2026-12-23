'use client';

import React, { useState } from 'react';
import { toFinglishSlug } from '@scaniachi/shared';
import { API_BASE } from '@/lib/api/client';

export interface AdminBlogCategory {
  id: string;
  slug: string;
  nameFa: string;
  nameEn?: string | null;
  _count?: { posts: number };
}

export interface AdminBlogPost {
  id: string;
  categoryId?: string | null;
  slug: string;
  titleFa: string;
  titleEn?: string | null;
  excerptFa?: string | null;
  excerptEn?: string | null;
  bodyFa: string;
  bodyEn?: string | null;
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
  focusKeyword?: string | null;
  seoTitleFa?: string | null;
  seoDescFa?: string | null;
  tags?: string[];
  isPublished: boolean;
  category?: { id: string; nameFa: string; slug: string } | null;
}

interface Props {
  blogCategories: AdminBlogCategory[];
  blogPosts: AdminBlogPost[];
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}

export function BlogCmsManager({ blogCategories, blogPosts, cardCls, onChanged, showToast }: Props) {
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    categoryId: '',
    titleFa: '',
    titleEn: '',
    slug: '',
    excerptFa: '',
    excerptEn: '',
    bodyFa: '',
    bodyEn: '',
    coverImageUrl: '',
    coverImageAlt: '',
    focusKeyword: '',
    seoTitleFa: '',
    seoDescFa: '',
    tagsText: '',
    isPublished: true,
  });

  function startEdit(p: AdminBlogPost) {
    setEditingId(p.id);
    setForm({
      categoryId: p.categoryId || p.category?.id || '',
      titleFa: p.titleFa,
      titleEn: p.titleEn || '',
      slug: p.slug,
      excerptFa: p.excerptFa || '',
      excerptEn: p.excerptEn || '',
      bodyFa: p.bodyFa,
      bodyEn: p.bodyEn || '',
      coverImageUrl: p.coverImageUrl || '',
      coverImageAlt: p.coverImageAlt || '',
      focusKeyword: p.focusKeyword || '',
      seoTitleFa: p.seoTitleFa || '',
      seoDescFa: p.seoDescFa || '',
      tagsText: (p.tags || []).join('، '),
      isPublished: p.isPublished,
    });
  }

  function resetPost() {
    setEditingId(null);
    setForm({
      categoryId: '',
      titleFa: '',
      titleEn: '',
      slug: '',
      excerptFa: '',
      excerptEn: '',
      bodyFa: '',
      bodyEn: '',
      coverImageUrl: '',
      coverImageAlt: '',
      focusKeyword: '',
      seoTitleFa: '',
      seoDescFa: '',
      tagsText: '',
      isPublished: true,
    });
  }

  async function handleCreateCat(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/admin/blog/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ nameFa: catName, slug: catSlug || toFinglishSlug(catName) }),
    });
    if (res.ok) {
      setCatName('');
      setCatSlug('');
      showToast('دسته‌بندی وبلاگ ایجاد شد.');
      onChanged();
    }
  }

  async function handleUploadCover(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${API_BASE}/uploads/media`, {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });
    const d = await res.json();
    if (res.ok && d.url) {
      setForm((prev) => ({ ...prev, coverImageUrl: d.url }));
      showToast('تصویر شاخص نوشته آپلود شد.');
    }
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    const tags = form.tagsText.split(/[،,]/).map((t) => t.trim()).filter(Boolean);
    const url = editingId ? `${API_BASE}/admin/blog/posts/${editingId}` : `${API_BASE}/admin/blog/posts`;
    const method = editingId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        categoryId: form.categoryId || null,
        titleFa: form.titleFa,
        titleEn: form.titleEn || undefined,
        slug: form.slug || toFinglishSlug(form.titleFa),
        excerptFa: form.excerptFa,
        excerptEn: form.excerptEn || undefined,
        bodyFa: form.bodyFa,
        bodyEn: form.bodyEn || undefined,
        coverImageUrl: form.coverImageUrl || undefined,
        coverImageAlt: form.coverImageAlt || form.titleFa,
        focusKeyword: form.focusKeyword,
        seoTitleFa: form.seoTitleFa,
        seoDescFa: form.seoDescFa,
        tags,
        isPublished: form.isPublished,
      }),
    });
    if (res.ok) {
      showToast(editingId ? 'نوشته‌ی وبلاگ ویرایش شد.' : 'نوشته‌ی جدید منتشر شد!');
      resetPost();
      onChanged();
    } else {
      showToast('خطا در ذخیره نوشته');
    }
  }

  async function deletePost(id: string) {
    const res = await fetch(`${API_BASE}/admin/blog/posts/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      showToast('نوشته حذف شد.');
      onChanged();
    }
  }

  return (
    <div className="space-y-6">
      {/* Blog Categories */}
      <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <h2 className="mb-3 text-sm font-black">📂 دسته‌بندی نوشته‌های وبلاگ (مشابه وردپرس / آوینا)</h2>
        <form onSubmit={handleCreateCat} className="mb-4 flex flex-wrap gap-2">
          <input
            required
            value={catName}
            onChange={(e) => {
              setCatName(e.target.value);
              setCatSlug(toFinglishSlug(e.target.value));
            }}
            placeholder="نام دسته‌ی وبلاگ (مثلاً: آموزش دیاگ اسکانیا)"
            className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
          />
          <input
            dir="ltr"
            value={catSlug}
            onChange={(e) => setCatSlug(e.target.value)}
            placeholder="amoozesh-diag-scania"
            className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink"
          />
          <button type="submit" className="rounded-full bg-scania-blue px-4 py-2 text-xs font-extrabold text-white">
            + افزودن دسته
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {blogCategories.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-scania-ice px-3 py-1 text-xs font-bold text-scania-navy">
              {c.nameFa} ({c._count?.posts ?? 0})
              <button
                type="button"
                onClick={async () => {
                  await fetch(`${API_BASE}/admin/blog/categories/${c.id}`, { method: 'DELETE', credentials: 'include' });
                  onChanged();
                }}
                className="text-scania-red hover:underline"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Add / Edit Blog Post */}
      <form onSubmit={handleSavePost} className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-black">
            {editingId ? '✏️ ویرایش نوشته‌ی وبلاگ' : '📝 افزودن نوشته‌ی جدید در وبلاگ'}
          </h2>
          {editingId && (
            <button type="button" onClick={resetPost} className="text-xs font-bold text-scania-red">
              انصراف
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            value={form.titleFa}
            onChange={(e) => setForm({ ...form, titleFa: e.target.value, slug: editingId ? form.slug : toFinglishSlug(e.target.value) })}
            placeholder="عنوان نوشته (فارسی) *"
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
          />
          <input
            dir="ltr"
            value={form.titleEn}
            onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
            placeholder="English Title (Optional)"
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
          />
          <input
            dir="ltr"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="نامک / پیوند یکتا فینگلیش"
            className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink"
          />
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
          >
            <option value="">بدون دسته‌بندی</option>
            {blogCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.nameFa}</option>
            ))}
          </select>
          <input
            value={form.focusKeyword}
            onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })}
            placeholder="کلیدواژه‌ی کانونی سئو"
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
          />
          <input
            value={form.tagsText}
            onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
            placeholder="برچسب‌ها (با ویرگول جدا کنید)"
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
          />
          <input
            value={form.seoDescFa}
            onChange={(e) => setForm({ ...form, seoDescFa: e.target.value })}
            placeholder="توضیح متا (Meta Description)"
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink sm:col-span-2"
          />
          <textarea
            rows={2}
            value={form.excerptFa}
            onChange={(e) => setForm({ ...form, excerptFa: e.target.value })}
            placeholder="خلاصه‌ی کوتاه مقاله (فارسی)..."
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
          />
          <textarea
            dir="ltr"
            rows={2}
            value={form.excerptEn}
            onChange={(e) => setForm({ ...form, excerptEn: e.target.value })}
            placeholder="Short Excerpt (English — Optional)..."
            className="rounded-xl border border-line bg-white px-3 py-2 text-left text-xs text-ink"
          />
          <textarea
            required
            rows={5}
            value={form.bodyFa}
            onChange={(e) => setForm({ ...form, bodyFa: e.target.value })}
            placeholder="متن کامل مقاله‌ی فنی اسکانیا (فارسی)..."
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs leading-6 text-ink sm:col-span-2"
          />
          <textarea
            dir="ltr"
            rows={3}
            value={form.bodyEn}
            onChange={(e) => setForm({ ...form, bodyEn: e.target.value })}
            placeholder="Full Article Body (English — Optional)..."
            className="rounded-xl border border-line bg-white px-3 py-2 text-left text-xs leading-6 text-ink sm:col-span-2"
          />
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <input
              dir="ltr"
              value={form.coverImageUrl}
              onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
              placeholder="تصویر شاخص نوشته"
              className="flex-1 rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink"
            />
            <label className="cursor-pointer rounded-xl bg-scania-ice px-3 py-2 text-xs font-bold text-scania-blue">
              آپلود تصویر
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUploadCover(e.target.files[0])} />
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs font-bold">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
              منتشرشده
            </label>
          </div>
        </div>

        <button type="submit" className="mt-4 rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white">
          {editingId ? 'ذخیره تغییرات نوشته' : 'انتشار نوشته در وبلاگ'}
        </button>
      </form>

      {/* Posts List */}
      <div className={`rounded-hero border p-4 shadow-soft ${cardCls}`}>
        <div className="divide-y divide-line text-xs">
          {blogPosts.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <strong className="text-sm">{p.titleFa}</strong>
                <div className="font-mono text-[10px] text-ink-muted" dir="ltr">
                  /blog/{p.slug} {p.category ? `· ${p.category.nameFa}` : ''}
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => startEdit(p)} className="rounded-lg bg-scania-ice px-3 py-1 font-bold text-scania-blue">
                  ویرایش
                </button>
                <button type="button" onClick={() => deletePost(p.id)} className="rounded-lg bg-red-50 px-3 py-1 font-bold text-scania-red">
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
