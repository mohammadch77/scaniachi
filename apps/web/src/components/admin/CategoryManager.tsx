'use client';

import React, { useState } from 'react';
import { toFinglishSlug } from '@scaniachi/shared';
import { API_BASE } from '@/lib/api/client';

export interface AdminCategoryItem {
  id: string;
  nameFa: string;
  nameEn?: string | null;
  slug: string;
  descriptionFa?: string | null;
  descriptionEn?: string | null;
  iconKey?: string | null;
  sortOrder?: number;
  isActive?: boolean;
  _count?: { products: number };
}

interface Props {
  categories: AdminCategoryItem[];
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}

const ICON_OPTIONS = [
  { value: 'cpu', label: 'برد و ECU (cpu)' },
  { value: 'sliders', label: 'کلید و پنل (sliders)' },
  { value: 'compass', label: 'سنسور و فرمان (compass)' },
  { value: 'cog', label: 'موتور و سوخت (cog)' },
  { value: 'wrench', label: 'گیربکس و فنی (wrench)' },
  { value: 'truck', label: 'کابین و بدنه (truck)' },
  { value: 'package', label: 'قطعات عمومی (package)' },
];

export function CategoryManager({ categories, cardCls, onChanged, showToast }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    nameFa: '',
    nameEn: '',
    slug: '',
    descriptionFa: '',
    descriptionEn: '',
    iconKey: 'package',
    sortOrder: '10',
  });
  const [saving, setSaving] = useState(false);

  function startEdit(cat: AdminCategoryItem) {
    setEditingId(cat.id);
    setForm({
      nameFa: cat.nameFa,
      nameEn: cat.nameEn || '',
      slug: cat.slug,
      descriptionFa: cat.descriptionFa || '',
      descriptionEn: cat.descriptionEn || '',
      iconKey: cat.iconKey || 'package',
      sortOrder: String(cat.sortOrder ?? 10),
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ nameFa: '', nameEn: '', slug: '', descriptionFa: '', descriptionEn: '', iconKey: 'package', sortOrder: '10' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `${API_BASE}/admin/categories/${editingId}` : `${API_BASE}/admin/categories`;
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          nameFa: form.nameFa,
          nameEn: form.nameEn || undefined,
          slug: form.slug.trim() || toFinglishSlug(form.nameFa),
          descriptionFa: form.descriptionFa,
          descriptionEn: form.descriptionEn || undefined,
          iconKey: form.iconKey,
          sortOrder: Number(form.sortOrder) || 10,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(Array.isArray(data.message) ? data.message[0] : data.message || 'خطا در ذخیره دسته‌بندی');
        return;
      }
      showToast(editingId ? 'دسته‌بندی ویرایش شد.' : `دسته‌بندی «${data.nameFa}» ساخته شد.`);
      resetForm();
      onChanged();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cat: AdminCategoryItem) {
    const res = await fetch(`${API_BASE}/admin/categories/${cat.id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.message || 'حذف دسته‌بندی ممکن نیست');
      return;
    }
    showToast(`دسته‌بندی «${cat.nameFa}» حذف شد.`);
    if (editingId === cat.id) resetForm();
    onChanged();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <form onSubmit={handleSubmit} className={`rounded-hero border p-5 shadow-soft lg:col-span-2 ${cardCls}`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-black">
            {editingId ? 'ویرایش دسته‌بندی' : '+ افزودن دسته‌بندی جدید'}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-bold text-scania-red hover:underline">
              انصراف
            </button>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold">نام دسته‌بندی *</label>
            <input
              required
              value={form.nameFa}
              onChange={(e) => {
                const nameFa = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  nameFa,
                  slug: editingId ? prev.slug : toFinglishSlug(nameFa),
                }));
              }}
              placeholder="مثلاً: سنسورها و فشنگی‌های اسکانیا"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">نام انگلیسی دسته (English Name)</label>
            <input
              dir="ltr"
              value={form.nameEn}
              onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              placeholder="e.g. Scania Pressure Sensors"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-left text-xs text-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">پیوند یکتا (Slug فینگلیش)</label>
            <input
              dir="ltr"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="scania-sensors"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-left font-mono text-xs text-ink"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-bold">آیکون دسته</label>
              <select
                value={form.iconKey}
                onChange={(e) => setForm({ ...form, iconKey: e.target.value })}
                className="w-full rounded-xl border border-line bg-white px-2.5 py-2 text-xs text-ink"
              >
                {ICON_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">ترتیب نمایش</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="w-full rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">توضیح سئو دسته‌بندی</label>
            <textarea
              rows={3}
              value={form.descriptionFa}
              onChange={(e) => setForm({ ...form, descriptionFa: e.target.value })}
              placeholder="توضیح کوتاه درباره قطعات این دسته‌بندی..."
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-scania-blue py-2.5 text-xs font-extrabold text-white transition hover:bg-scania-blueHover disabled:opacity-50"
          >
            {saving ? 'در حال ذخیره...' : editingId ? 'ذخیره تغییرات دسته‌بندی' : 'ایجاد دسته‌بندی جدید'}
          </button>
        </div>
      </form>

      <div className="space-y-2.5 lg:col-span-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-panel border p-4 shadow-soft ${cardCls}`}
          >
            <div>
              <div className="flex items-center gap-2">
                <strong className="text-sm font-black">{cat.nameFa}</strong>
                <span className="rounded-full bg-scania-ice px-2 py-0.5 text-[10px] font-bold text-scania-blue">
                  {(cat._count?.products ?? 0).toLocaleString('fa-IR')} محصول
                </span>
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-ink-muted" dir="ltr">
                /category/{cat.slug}
              </div>
              {cat.descriptionFa && <p className="mt-1 text-xs text-ink-muted">{cat.descriptionFa}</p>}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(cat)}
                className="rounded-full border border-blue-200 bg-scania-ice px-3 py-1.5 text-xs font-bold text-scania-blue hover:bg-scania-blue hover:text-white"
              >
                ویرایش
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-scania-red hover:bg-scania-red hover:text-white"
              >
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
