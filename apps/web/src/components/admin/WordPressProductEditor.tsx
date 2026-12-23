'use client';

import React, { useEffect, useState } from 'react';
import { toFinglishSlug } from '@scaniachi/shared';
import { API_BASE } from '@/lib/api/client';
import type { ProductFaqItem } from '@/lib/api/types';
import type { AdminCategoryItem } from './CategoryManager';

export interface EditableAdminProduct {
  id: string;
  categoryId?: string;
  slug: string;
  partNumber: string;
  titleFa: string;
  titleEn?: string | null;
  shortDescFa?: string | null;
  shortDescEn?: string | null;
  descriptionFa?: string;
  descriptionEn?: string | null;
  condition?: 'GENUINE_USED_EU' | 'NEW_ORIGINAL' | 'REFURBISHED';
  warrantyFa?: string | null;
  warrantyEn?: string | null;
  compatibleModels?: string[];
  tags?: string[];
  tagsEn?: string[];
  specsJson?: Record<string, string> | null;
  specsEnJson?: Record<string, string> | null;
  faqsJson?: ProductFaqItem[] | null;
  focusKeyword?: string | null;
  seoTitleFa?: string | null;
  seoDescFa?: string | null;
  priceToman: number;
  compareAtPriceToman?: number | null;
  partnerPriceToman?: number | null;
  stockQty: number;
  isActive: boolean;
  isFeatured: boolean;
  hasVideo: boolean;
  category?: { id?: string; nameFa: string; slug?: string };
  media?: Array<{ id: string; url: string; type: string; altFa?: string | null; isPrimary?: boolean }>;
}

const SCANIA_MODEL_PRESETS = [
  'R420',
  'R440',
  'R450',
  'R480',
  'R500',
  'S500',
  'G410',
  'G420',
  'G440',
  'P340',
  'P380',
  '340',
  '380',
  '124',
  '114',
  'اتوبوس ۱۲ لیتری',
  'اتوبوس ۱۳ لیتری',
];

interface SpecRow {
  key: string;
  value: string;
}

interface Props {
  categories: AdminCategoryItem[];
  editingProduct: EditableAdminProduct | null;
  cardCls: string;
  onSaved: () => void;
  onCancelEdit: () => void;
  showToast: (msg: string) => void;
}

export function WordPressProductEditor({
  categories,
  editingProduct,
  cardCls,
  onSaved,
  onCancelEdit,
  showToast,
}: Props) {
  const [titleFa, setTitleFa] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [partNumber, setPartNumber] = useState('');
  const [condition, setCondition] = useState<'GENUINE_USED_EU' | 'NEW_ORIGINAL' | 'REFURBISHED'>('GENUINE_USED_EU');
  const [modelsList, setModelsList] = useState<string[]>([]);
  const [customModel, setCustomModel] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [priceToman, setPriceToman] = useState('14000000');
  const [compareAtPriceToman, setCompareAtPriceToman] = useState('');
  const [partnerPriceToman, setPartnerPriceToman] = useState('');
  const [stockQty, setStockQty] = useState('3');
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [shortDescFa, setShortDescFa] = useState('');
  const [shortDescEn, setShortDescEn] = useState('');
  const [descriptionFa, setDescriptionFa] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [warrantyFa, setWarrantyFa] = useState('۴۸ ساعت مهلت تست فنی و تضمین اصالت');
  const [warrantyEn, setWarrantyEn] = useState('48h Technical Test & Authenticity Guarantee');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [seoTitleFa, setSeoTitleFa] = useState('');
  const [seoDescFa, setSeoDescFa] = useState('');
  const [featuredImageUrl, setFeaturedImageUrl] = useState('');
  const [featuredImageAlt, setFeaturedImageAlt] = useState('');
  const [specsRows, setSpecsRows] = useState<SpecRow[]>([
    { key: 'وضعیت قطعه', value: 'استوک اصلی اروپایی تست‌شده' },
  ]);
  const [faqs, setFaqs] = useState<ProductFaqItem[]>([
    { question: 'آیا این قطعه استوک اصلی اروپایی و تست‌شده است؟', answer: 'بله، تمامی قطعات اسکانیاچی واردات مستقیم اروپا بوده و پیش از ارسال تست کامل می‌شوند.' },
  ]);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setTitleFa(editingProduct.titleFa);
      setTitleEn(editingProduct.titleEn || '');
      setSlug(editingProduct.slug);
      setSlugEdited(true);
      setCategoryId(editingProduct.categoryId || editingProduct.category?.id || categories[0]?.id || '');
      setPartNumber(editingProduct.partNumber);
      setCondition(editingProduct.condition || 'GENUINE_USED_EU');
      setModelsList(editingProduct.compatibleModels || []);
      setTagsText((editingProduct.tags || []).join('، '));
      setPriceToman(String(editingProduct.priceToman));
      setCompareAtPriceToman(editingProduct.compareAtPriceToman ? String(editingProduct.compareAtPriceToman) : '');
      setPartnerPriceToman(editingProduct.partnerPriceToman ? String(editingProduct.partnerPriceToman) : '');
      setStockQty(String(editingProduct.stockQty));
      setIsFeatured(Boolean(editingProduct.isFeatured));
      setIsActive(editingProduct.isActive !== false);
      setShortDescFa(editingProduct.shortDescFa || '');
      setShortDescEn(editingProduct.shortDescEn || '');
      setDescriptionFa(editingProduct.descriptionFa || '');
      setDescriptionEn(editingProduct.descriptionEn || '');
      setWarrantyFa(editingProduct.warrantyFa || '۴۸ ساعت مهلت تست فنی و تضمین اصالت');
      setWarrantyEn(editingProduct.warrantyEn || '48h Technical Test & Authenticity Guarantee');
      setFocusKeyword(editingProduct.focusKeyword || '');
      setSeoTitleFa(editingProduct.seoTitleFa || '');
      setSeoDescFa(editingProduct.seoDescFa || '');
      const primary = editingProduct.media?.find((m) => m.isPrimary) || editingProduct.media?.find((m) => m.type === 'IMAGE');
      setFeaturedImageUrl(primary?.url || '');
      setFeaturedImageAlt(primary?.altFa || editingProduct.titleFa);
      if (editingProduct.specsJson && typeof editingProduct.specsJson === 'object') {
        const entries = Object.entries(editingProduct.specsJson).map(([key, value]) => ({
          key,
          value: String(value),
        }));
        setSpecsRows(entries.length > 0 ? entries : []);
      } else {
        setSpecsRows([]);
      }
      setFaqs(
        Array.isArray(editingProduct.faqsJson) && editingProduct.faqsJson.length > 0
          ? editingProduct.faqsJson
          : [],
      );
    } else {
      setCategoryId((prev) => prev || categories[0]?.id || '');
    }
  }, [editingProduct, categories]);

  function resetCreateForm() {
    setTitleFa('');
    setTitleEn('');
    setSlug('');
    setSlugEdited(false);
    setPartNumber('');
    setCondition('GENUINE_USED_EU');
    setModelsList([]);
    setCustomModel('');
    setTagsText('');
    setPriceToman('14000000');
    setCompareAtPriceToman('');
    setPartnerPriceToman('');
    setStockQty('3');
    setShortDescFa('');
    setShortDescEn('');
    setDescriptionFa('');
    setDescriptionEn('');
    setFocusKeyword('');
    setSeoTitleFa('');
    setSeoDescFa('');
    setFeaturedImageUrl('');
    setFeaturedImageAlt('');
    setSpecsRows([{ key: 'وضعیت قطعه', value: 'استوک اصلی اروپایی تست‌شده' }]);
    setFaqs([
      { question: 'آیا این قطعه استوک اصلی اروپایی و تست‌شده است؟', answer: 'بله، تمامی قطعات اسکانیاچی واردات مستقیم اروپا بوده و پیش از ارسال تست کامل می‌شوند.' },
    ]);
  }

  function toggleModel(model: string) {
    const clean = model.trim();
    if (!clean) return;
    setModelsList((prev) => (prev.includes(clean) ? prev.filter((m) => m !== clean) : [...prev, clean]));
  }

  function addCustomModel() {
    const clean = customModel.trim();
    if (!clean) return;
    if (!modelsList.includes(clean)) {
      setModelsList((prev) => [...prev, clean]);
    }
    setCustomModel('');
  }

  async function handleFeaturedUpload(file: File) {
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/uploads/media`, {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'آپلود تصویر ناموفق بود');
        return;
      }
      setFeaturedImageUrl(data.url);
      if (!featuredImageAlt) setFeaturedImageAlt(titleFa || file.name);
      if (editingProduct) {
        await fetch(`${API_BASE}/admin/products/${editingProduct.id}/media`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            ...data,
            altFa: featuredImageAlt || titleFa,
            isPrimary: true,
          }),
        });
        onSaved();
      }
      showToast('عکس شاخص آپلود و در قالب اسکانیاچی تنظیم شد.');
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleGalleryUpload(file: File) {
    if (!editingProduct) {
      showToast('ابتدا محصول را منتشر کنید، سپس تصاویر/ویدیوهای اضافی گالری را اضافه نمایید.');
      return;
    }
    setUploadingGallery(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/uploads/media`, {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'آپلود فایل ناموفق بود');
        return;
      }
      const attachRes = await fetch(`${API_BASE}/admin/products/${editingProduct.id}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...data,
          altFa: titleFa,
          isPrimary: false,
        }),
      });
      if (attachRes.ok) {
        showToast(data.type === 'VIDEO' ? 'ویدیوی تست قطعه به گالری اضافه شد!' : 'عکس جدید به گالری محصول اضافه شد!');
        onSaved();
      }
    } finally {
      setUploadingGallery(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const tags = tagsText
        .split(/[،,]/)
        .map((t) => t.trim())
        .filter(Boolean);
      const cleanFaqs = faqs.filter((f) => f.question.trim() && f.answer.trim());
      const specsObj: Record<string, string> = {};
      for (const row of specsRows) {
        if (row.key.trim() && row.value.trim()) {
          specsObj[row.key.trim()] = row.value.trim();
        }
      }

      const payload = {
        categoryId: categoryId || categories[0]?.id,
        titleFa,
        titleEn: titleEn || undefined,
        slug: slug.trim() || toFinglishSlug(titleFa, partNumber),
        partNumber,
        condition,
        shortDescFa,
        shortDescEn: shortDescEn || undefined,
        descriptionFa: descriptionFa || shortDescFa || `${titleFa} — استوک اصلی اروپایی اسکانیا`,
        descriptionEn: descriptionEn || undefined,
        warrantyFa,
        warrantyEn: warrantyEn || undefined,
        compatibleModels: modelsList,
        tags,
        specsJson: Object.keys(specsObj).length > 0 ? specsObj : null,
        faqsJson: cleanFaqs,
        focusKeyword,
        seoTitleFa: seoTitleFa || `خرید ${titleFa} | اسکانیاچی`,
        seoDescFa: seoDescFa || shortDescFa,
        priceToman: Number(priceToman) || 0,
        compareAtPriceToman: compareAtPriceToman ? Number(compareAtPriceToman) : null,
        partnerPriceToman: partnerPriceToman ? Number(partnerPriceToman) : null,
        stockQty: Number(stockQty) || 0,
        isFeatured,
        isActive,
        ...(!editingProduct
          ? {
              pricingCurrency: 'IRT',
              basePriceAmount: Number(priceToman) || 0,
              featuredImageUrl: featuredImageUrl || undefined,
              featuredImageAlt: featuredImageAlt || titleFa,
            }
          : {}),
      };

      const url = editingProduct
        ? `${API_BASE}/admin/products/${editingProduct.id}`
        : `${API_BASE}/admin/products`;
      const method = editingProduct ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(Array.isArray(data.message) ? data.message[0] : data.message || 'خطا در ذخیره محصول');
        return;
      }
      showToast(editingProduct ? `تغییرات «${data.titleFa}» ذخیره شد.` : `محصول «${data.titleFa}» منتشر شد!`);
      if (editingProduct) {
        onCancelEdit();
      } else {
        resetCreateForm();
      }
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <h2 className="text-base font-black">
            {editingProduct ? `ویرایش کامل محصول: ${editingProduct.titleFa}` : 'افزودن محصول جدید (ویرایشگر حرفه‌ای جامع)'}
          </h2>
          <p className="text-[11px] text-ink-muted">
            تغییر کامل نام، مدل‌های سازگار (R420، 340، S500 و...)، توضیحات، مشخصات فنی، عکس‌ها، ویدیو، قیمت و سئو
          </p>
        </div>
        {editingProduct && (
          <button
            type="button"
            onClick={() => {
              onCancelEdit();
              resetCreateForm();
            }}
            className="rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-bold text-scania-red"
          >
            انصراف از ویرایش
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Main Column */}
        <div className="space-y-4 lg:col-span-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold">نام محصول *</label>
              <input
                required
                value={titleFa}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitleFa(val);
                  if (!slugEdited) setSlug(toFinglishSlug(val, partNumber));
                  if (!featuredImageAlt) setFeaturedImageAlt(val);
                }}
                placeholder="مثلاً: سنسور فشار روغن ریتارد استوک اصلی اروپایی"
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm font-bold text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold">نام انگلیسی محصول (English Title — برای حالت EN سایت)</label>
              <input
                dir="ltr"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g. Scania Retarder Oil Pressure Sensor (Genuine EU Used)"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-left text-xs text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 flex items-center justify-between text-xs font-bold">
                <span>پیوند یکتا (Permalink فینگلیش)</span>
                <button
                  type="button"
                  onClick={() => {
                    setSlugEdited(false);
                    setSlug(toFinglishSlug(titleFa, partNumber));
                  }}
                  className="text-[11px] text-scania-blue hover:underline"
                >
                  ساخت خودکار از نام محصول
                </button>
              </label>
              <div className="flex items-center overflow-hidden rounded-xl border border-line bg-white" dir="ltr">
                <span className="bg-surface-canvas px-3 py-2 font-mono text-[11px] text-ink-muted">/product/</span>
                <input
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="sensor-feshar-roghan-retarder"
                  className="flex-1 px-2.5 py-2 font-mono text-xs text-ink outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">کد فنی OEM (Part Number) *</label>
              <input
                required
                dir="ltr"
                value={partNumber}
                onChange={(e) => {
                  const pn = e.target.value;
                  setPartNumber(pn);
                  if (!slugEdited && titleFa) setSlug(toFinglishSlug(titleFa, pn));
                }}
                placeholder="SC-RET-1892"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-left font-mono text-xs text-ink"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold">وضعیت اصالت قطعه</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as typeof condition)}
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
              >
                <option value="GENUINE_USED_EU">استوک اصلی اروپایی (Genuine EU Used)</option>
                <option value="NEW_ORIGINAL">نو اورجینال اسکانیا (New Original)</option>
                <option value="REFURBISHED">سرویس‌شده / بازسازی‌شده (Refurbished)</option>
              </select>
            </div>

            {/* Interactive Scania Compatible Models Picker (R420, 340, S500, etc.) */}
            <div className="rounded-panel border border-blue-200 bg-scania-ice/50 p-3.5 sm:col-span-2 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-black text-scania-navy">
                  مدل‌های سازگار اسکانیا (مثلاً R420، R450، 340، G410 و...)
                </label>
                {modelsList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setModelsList([])}
                    className="text-[11px] font-bold text-scania-red hover:underline"
                  >
                    پاک کردن همه
                  </button>
                )}
              </div>

              {/* Active Selected Chips */}
              <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                {modelsList.length === 0 ? (
                  <span className="text-[11px] text-ink-muted">هنوز مدلی انتخاب نشده — از لیست زیر کلیک کنید یا مدل دلخواه بنویسید:</span>
                ) : (
                  modelsList.map((m) => (
                    <span
                      key={m}
                      className="inline-flex items-center gap-1.5 rounded-full bg-scania-blue px-2.5 py-1 font-mono text-[11px] font-extrabold text-white"
                    >
                      {m}
                      <button type="button" onClick={() => toggleModel(m)} className="text-blue-100 hover:text-white">
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>

              {/* One-Click Presets */}
              <div className="flex flex-wrap gap-1.5 border-t border-blue-200/70 pt-2">
                {SCANIA_MODEL_PRESETS.map((preset) => {
                  const active = modelsList.includes(preset);
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => toggleModel(preset)}
                      className={`rounded-lg border px-2 py-0.5 font-mono text-[11px] font-bold transition ${
                        active
                          ? 'border-scania-blue bg-scania-navy text-white'
                          : 'border-line bg-white text-scania-navy hover:border-scania-blue'
                      }`}
                    >
                      {active ? `✓ ${preset}` : `+ ${preset}`}
                    </button>
                  );
                })}
              </div>

              {/* Custom Model Input */}
              <div className="flex gap-2">
                <input
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomModel();
                    }
                  }}
                  placeholder="افزودن مدل دلخواه (مثلاً R560، G380، سری ۴ و...)"
                  className="flex-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink"
                />
                <button
                  type="button"
                  onClick={addCustomModel}
                  className="rounded-xl bg-scania-navy px-3.5 py-1.5 text-xs font-bold text-white hover:bg-scania-blue"
                >
                  + افزودن مدل
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">توضیح کوتاه محصول (فارسی)</label>
              <textarea
                rows={2}
                value={shortDescFa}
                onChange={(e) => setShortDescFa(e.target.value)}
                placeholder="خلاصه ۲ خطی که کنار قیمت و بالای صفحه محصول دیده می‌شود..."
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Short Description (English — اختیاری)</label>
              <textarea
                dir="ltr"
                rows={2}
                value={shortDescEn}
                onChange={(e) => setShortDescEn(e.target.value)}
                placeholder="Brief 2-line summary shown in English mode..."
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-left text-xs text-ink"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">توضیح بلند و مشخصات کامل (فارسی) *</label>
            <textarea
              required
              rows={4}
              value={descriptionFa}
              onChange={(e) => setDescriptionFa(e.target.value)}
              placeholder="توضیحات فنی کامل، اصالت اروپایی، وضعیت پلمپ/غیرتعمیری، جزئیات پین و سوکت و..."
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs leading-6 text-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">توضیح بلند انگلیسی (English Description — اختیاری)</label>
            <textarea
              dir="ltr"
              rows={2}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              placeholder="Genuine European used Scania part tested by ScaniaChi engineers..."
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-left text-xs leading-6 text-ink"
            />
          </div>

          {/* Technical Specifications Key-Value Table */}
          <div className="rounded-panel border border-line bg-surface-canvas p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-scania-navy">جدول مشخصات فنی قطعه (قابل ویرایش ردیف‌به‌ردیف)</h3>
              <button
                type="button"
                onClick={() => setSpecsRows([...specsRows, { key: '', value: '' }])}
                className="rounded-full bg-scania-navy px-3 py-1 text-[11px] font-bold text-white"
              >
                + افزودن مشخصه
              </button>
            </div>
            {specsRows.map((row, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-line bg-white p-2 sm:grid-cols-12">
                <input
                  value={row.key}
                  onChange={(e) => {
                    const next = [...specsRows];
                    next[idx] = { ...next[idx], key: e.target.value };
                    setSpecsRows(next);
                  }}
                  placeholder="عنوان مشخصه (مثلاً: نوع سوکت)"
                  className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink sm:col-span-5"
                />
                <input
                  value={row.value}
                  onChange={(e) => {
                    const next = [...specsRows];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setSpecsRows(next);
                  }}
                  placeholder="مقدار (مثلاً: ۳ پین فابریک)"
                  className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={() => setSpecsRows(specsRows.filter((_, i) => i !== idx))}
                  className="rounded-lg bg-red-50 px-2 py-1 text-xs font-bold text-scania-red sm:col-span-1"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>

          {/* Yoast-style SEO Box */}
          <div className="rounded-panel border border-blue-200 bg-scania-ice/60 p-4 space-y-3">
            <h3 className="text-xs font-black text-scania-navy">تنظیمات حرفه‌ای سئو (مشابه Yoast / RankMath)</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-ink-soft">کلیدواژه‌ی کانونی (Focus Keyword)</label>
                <input
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                  placeholder="مثلاً: سنسور فشار روغن ریتارد اسکانیا"
                  className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-ink-soft">عنوان سئو (SEO Title)</label>
                <input
                  value={seoTitleFa}
                  onChange={(e) => setSeoTitleFa(e.target.value)}
                  placeholder="خرید سنسور فشار روغن ریتارد اسکانیا | اسکانیاچی"
                  className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 flex items-center justify-between text-[11px] font-bold text-ink-soft">
                <span>توضیح متا (Meta Description)</span>
                <span className="font-mono text-[10px]">{seoDescFa.length}/160</span>
              </label>
              <textarea
                rows={2}
                value={seoDescFa}
                onChange={(e) => setSeoDescFa(e.target.value)}
                placeholder="متنی که در نتایج گوگل زیر عنوان سایت نمایش داده می‌شود..."
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
              />
            </div>
          </div>

          {/* Product FAQs */}
          <div className="rounded-panel border border-line bg-surface-canvas p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-scania-navy">سوالات متداول اختصاصی محصول (با Schema سئو گوگل)</h3>
              <button
                type="button"
                onClick={() => setFaqs([...faqs, { question: '', answer: '' }])}
                className="rounded-full bg-scania-blue px-3 py-1 text-[11px] font-bold text-white"
              >
                + افزودن سوال
              </button>
            </div>
            {faqs.map((faq, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-line bg-white p-2.5 sm:grid-cols-12">
                <input
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...next[idx], question: e.target.value };
                    setFaqs(next);
                  }}
                  placeholder="پرسش (مثلاً: آیا روی سری R نصب می‌شود؟)"
                  className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink sm:col-span-5"
                />
                <input
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...next[idx], answer: e.target.value };
                    setFaqs(next);
                  }}
                  placeholder="پاسخ کوتاه و دقیق"
                  className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                  className="rounded-lg bg-red-50 px-2 py-1 text-xs font-bold text-scania-red sm:col-span-1"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-4">
          <div className="rounded-panel border border-line bg-surface-canvas p-4 space-y-3">
            <h3 className="text-xs font-black text-scania-navy">دسته‌بندی و برچسب‌ها</h3>
            <div>
              <label className="mb-1 block text-[11px] font-bold">انتخاب دسته‌بندی *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameFa}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">برچسب محصولات (Tags — با ویرگول جدا کنید)</label>
              <input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="استوک اصلی، اسکانیا R450، پلمپ غیرتعمیری"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
              />
            </div>
          </div>

          <div className="rounded-panel border border-line bg-surface-canvas p-4 space-y-3">
            <h3 className="text-xs font-black text-scania-navy">قیمت‌گذاری و موجودی انبار</h3>
            <div>
              <label className="mb-1 block text-[11px] font-bold">قیمت عادی (تومان) *</label>
              <input
                required
                type="number"
                value={priceToman}
                onChange={(e) => setPriceToman(e.target.value)}
                className="w-full rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold">قیمت خط‌خورده</label>
                <input
                  type="number"
                  value={compareAtPriceToman}
                  onChange={(e) => setCompareAtPriceToman(e.target.value)}
                  placeholder="اختیاری"
                  className="w-full rounded-xl border border-line bg-white px-2.5 py-2 font-mono text-xs text-ink"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold">قیمت همکار</label>
                <input
                  type="number"
                  value={partnerPriceToman}
                  onChange={(e) => setPartnerPriceToman(e.target.value)}
                  placeholder="اختیاری"
                  className="w-full rounded-xl border border-line bg-white px-2.5 py-2 font-mono text-xs text-ink"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 flex items-center justify-between text-[11px] font-bold">
                <span>تعداد موجودی انبار</span>
                <button
                  type="button"
                  onClick={() => setStockQty(Number(stockQty) > 0 ? '0' : '3')}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    Number(stockQty) > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-scania-red'
                  }`}
                >
                  {Number(stockQty) > 0 ? 'موجود (کلیک برای ناموجود)' : 'ناموجود (کلیک برای موجود)'}
                </button>
              </label>
              <input
                type="number"
                min={0}
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                className="w-full rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink"
              />
            </div>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold">
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                منتشرشده در سایت
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                نمایش در صفحه اصلی
              </label>
            </div>
          </div>

          <div className="rounded-panel border border-line bg-surface-canvas p-4 space-y-3">
            <h3 className="text-xs font-black text-scania-navy">عکس شاخص و گالری تصاویر / ویدیوی تست</h3>
            {featuredImageUrl && (
              <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-xl border border-blue-200 bg-gradient-to-b from-white to-scania-ice p-2">
                <img
                  src={featuredImageUrl}
                  alt={featuredImageAlt || titleFa}
                  className="max-h-full max-w-full rounded-lg object-contain"
                />
                <span className="absolute bottom-1.5 left-1.5 rounded bg-scania-navy/85 px-2 py-0.5 text-[9px] font-bold text-white">
                  قالب استودیویی اسکانیاچی
                </span>
              </div>
            )}
            <label className="block cursor-pointer rounded-xl border border-dashed border-scania-blue bg-white px-3 py-2.5 text-center text-xs font-bold text-scania-blue hover:bg-scania-ice">
              {uploadingImg ? 'در حال آپلود...' : 'انتخاب / تغییر عکس شاخص'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFeaturedUpload(f);
                }}
              />
            </label>

            {editingProduct && (
              <label className="block cursor-pointer rounded-xl border border-dashed border-scania-navy/40 bg-white px-3 py-2 text-center text-[11px] font-bold text-scania-navy hover:bg-scania-ice">
                {uploadingGallery ? 'در حال آپلود فایل گالری...' : '+ افزودن عکس بیشتر یا ویدیوی تست (MP4)'}
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleGalleryUpload(f);
                  }}
                />
              </label>
            )}

            {editingProduct?.media && editingProduct.media.length > 0 && (
              <div className="space-y-1.5 border-t border-line pt-2.5">
                <span className="block text-[11px] font-bold text-ink-soft">
                  گالری تصاویر و ویدیوهای متصل ({editingProduct.media.length})
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {editingProduct.media.map((m) => (
                    <div key={m.id} className="relative overflow-hidden rounded-lg border border-line bg-white p-1">
                      {m.type === 'IMAGE' ? (
                        <img src={m.url} alt={m.altFa || titleFa} className="h-14 w-full object-contain" />
                      ) : (
                        <div className="flex h-14 items-center justify-center bg-scania-navy text-[10px] font-bold text-white">
                          VIDEO
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(`${API_BASE}/admin/media/${m.id}`, {
                            method: 'DELETE',
                            credentials: 'include',
                          });
                          if (res.ok) {
                            showToast('فایل از گالری محصول حذف شد.');
                            onSaved();
                          }
                        }}
                        className="absolute left-1 top-1 rounded bg-scania-red px-1.5 py-0.5 text-[9px] font-bold text-white"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-[11px] font-bold">متن جایگزین عکس (Alt Text سئو)</label>
              <input
                value={featuredImageAlt}
                onChange={(e) => setFeaturedImageAlt(e.target.value)}
                placeholder="مثلاً: تصویر واقعی سنسور فشار روغن ریتارد اسکانیا"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">گارانتی / مهلت تست (فارسی)</label>
              <input
                value={warrantyFa}
                onChange={(e) => setWarrantyFa(e.target.value)}
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">Warranty (English — اختیاری)</label>
              <input
                dir="ltr"
                value={warrantyEn}
                onChange={(e) => setWarrantyEn(e.target.value)}
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-scania-blue py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
          >
            {saving
              ? 'در حال ذخیره...'
              : editingProduct
                ? 'ذخیره و انتشار تغییرات محصول'
                : 'انتشار محصول جدید در سایت'}
          </button>
        </div>
      </div>
    </form>
  );
}
