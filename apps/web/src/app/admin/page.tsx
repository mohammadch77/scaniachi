'use client';

import React, { useEffect, useState } from 'react';
import { toFinglishSlug } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { API_BASE, FALLBACK_CATEGORIES } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

type AdminTab = 'overview' | 'products' | 'orders' | 'missing' | 'users' | 'withdrawals';

interface AdminDashboardData {
  kpis: {
    todaySalesToman: number;
    totalOrders: number;
    pendingOrders: number;
    totalUsers: number;
    approvedPartners: number;
    newMissingParts: number;
    lowStockProducts: number;
  };
}

interface AdminProduct {
  id: string;
  slug: string;
  partNumber: string;
  titleFa: string;
  priceToman: number;
  partnerPriceToman?: number | null;
  stockQty: number;
  isActive: boolean;
  hasVideo: boolean;
  category?: { nameFa: string };
  media?: Array<{ id: string; url: string; type: string }>;
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  status: string;
  subtotalToman: number;
  discountToman: number;
  trackingCode?: string | null;
  createdAt: string;
  user: { fullName: string; phone: string; isPartnerApproved: boolean };
  items: Array<{ titleFa: string; partNumber: string; quantity: number }>;
}

interface AdminUser {
  id: string;
  phone: string;
  fullName: string;
  role: string;
  isPartnerApproved: boolean;
  partnerCompanyName?: string | null;
  partnerCreditLimit: number;
  loyaltyPoints: number;
  _count: { orders: number };
}

interface AdminMissingPart {
  id: string;
  customerName: string;
  phone: string;
  partName: string;
  partNumber?: string | null;
  truckModel?: string | null;
  status: string;
  createdAt: string;
}

interface AdminWithdrawal {
  id: string;
  amountToman: number;
  iban: string;
  accountHolder: string;
  status: string;
  user: { fullName: string; phone: string };
}

export default function AdminDashboardPage() {
  const { fx, showToast } = useStore();
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [loginForm, setLoginForm] = useState({ phone: '09153441442', password: '' });

  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [missingParts, setMissingParts] = useState<AdminMissingPart[]>([]);
  const [withdrawals, setWithdrawals] = useState<AdminWithdrawal[]>([]);

  const [usdRate, setUsdRate] = useState(String(fx.USD));
  const [iqdRate, setIqdRate] = useState(String(fx.IQD));
  const [locked, setLocked] = useState(false);

  const [newProd, setNewProd] = useState({
    categoryId: '',
    titleFa: '',
    partNumber: '',
    pricingCurrency: 'USD',
    basePriceAmount: '150',
    priceToman: '10280000',
    partnerPriceToman: '9200000',
    stockQty: '3',
    descriptionFa: '',
  });
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  async function loadAll() {
    try {
      const [dRes, bootRes] = await Promise.all([
        fetch(`${API_BASE}/admin/dashboard`, { credentials: 'include' }),
        fetch(`${API_BASE}/catalog/bootstrap`),
      ]);
      if (bootRes.ok) {
        const boot = await bootRes.json();
        if (boot.categories?.length) {
          setCategories(boot.categories);
          setNewProd((prev) => ({ ...prev, categoryId: prev.categoryId || boot.categories[0].id }));
        }
        if (boot.fx) {
          setUsdRate(String(boot.fx.USD));
          setIqdRate(String(boot.fx.IQD));
        }
      }
      if (dRes.status === 401 || dRes.status === 403) {
        setAuthed(false);
        return;
      }
      setAuthed(true);
      setDashboard(await dRes.json());

      const [pRes, oRes, uRes, mRes, wRes] = await Promise.all([
        fetch(`${API_BASE}/admin/products`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/orders`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/users`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/missing-parts`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/wallet/withdrawals`, { credentials: 'include' }),
      ]);
      if (pRes.ok) setProducts(await pRes.json());
      if (oRes.ok) setOrders(await oRes.json());
      if (uRes.ok) setUsers(await uRes.json());
      if (mRes.ok) setMissingParts(await mRes.json());
      if (wRes.ok) setWithdrawals(await wRes.json());
    } catch {
      setAuthed(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'ورود ناموفق');
      showToast('با موفقیت وارد پنل مدیریت شدید.');
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'اطلاعات ورود نادرست است');
    }
  }

  async function updateRate(currency: 'USD' | 'IQD', rate: string, force = false) {
    const res = await fetch(`${API_BASE}/admin/fx/rates`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ currency, rateToman: Number(rate), lockManual: locked, force }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.message || 'خطا در ثبت نرخ ارز');
      return;
    }
    if (data.rejected) {
      showToast(`⚠️ ${data.note}`);
    } else {
      showToast(`نرخ ${currency} به‌روز و ${data.repricedProducts} قطعه بازمحاسبه شد.`);
      loadAll();
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/admin/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        categoryId: newProd.categoryId || categories[0]?.id,
        titleFa: newProd.titleFa,
        partNumber: newProd.partNumber,
        pricingCurrency: newProd.pricingCurrency,
        basePriceAmount: Number(newProd.basePriceAmount),
        priceToman: Number(newProd.priceToman),
        partnerPriceToman: newProd.partnerPriceToman ? Number(newProd.partnerPriceToman) : undefined,
        stockQty: Number(newProd.stockQty),
        descriptionFa: newProd.descriptionFa,
        isFeatured: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(Array.isArray(data.message) ? data.message[0] : data.message);
      return;
    }
    showToast(`قطعه «${data.titleFa}» با لینک /product/${data.slug} ثبت شد!`);
    setNewProd({ ...newProd, titleFa: '', partNumber: '', descriptionFa: '' });
    loadAll();
  }

  async function handleUploadMedia(productId: string, file: File) {
    const fd = new FormData();
    fd.append('file', file);
    const up = await fetch(`${API_BASE}/uploads/media`, {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });
    const uploaded = await up.json();
    if (!up.ok) {
      showToast(uploaded.message || 'آپلود فایل ناموفق بود');
      return;
    }
    const att = await fetch(`${API_BASE}/admin/products/${productId}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(uploaded),
    });
    if (att.ok) {
      showToast(`${uploaded.type === 'VIDEO' ? 'ویدیوی' : 'تصویر'} قطعه ذخیره و متصل شد!`);
      loadAll();
    }
  }

  async function updateOrder(orderId: string, status: string, trackingCode: string) {
    const res = await fetch(`${API_BASE}/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status, trackingCode }),
    });
    if (res.ok) {
      showToast('وضعیت سفارش به‌روزرسانی و اعلان ارسال شد.');
      loadAll();
    }
  }

  async function togglePartnerApproval(u: AdminUser) {
    const res = await fetch(`${API_BASE}/admin/users/${u.id}/partner`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        role: !u.isPartnerApproved ? 'PARTNER' : 'CUSTOMER',
        isPartnerApproved: !u.isPartnerApproved,
        partnerCreditLimit: !u.isPartnerApproved ? 30000000 : 0,
      }),
    });
    if (res.ok) {
      showToast('سطح همکاری کاربر به‌روزرسانی شد.');
      loadAll();
    }
  }

  async function reviewWithdrawal(id: string, status: 'PAID' | 'REJECTED') {
    const res = await fetch(`${API_BASE}/admin/wallet/withdrawals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status, bankTrackingCode: status === 'PAID' ? `BNK-${Date.now().toString().slice(-6)}` : undefined }),
    });
    if (res.ok) {
      showToast(status === 'PAID' ? 'برداشت به‌عنوان پرداخت‌شده ثبت شد.' : 'برداشت رد و وجه به کیف پول بازگشت.');
      loadAll();
    }
  }

  if (authed === false) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-hero border border-line bg-white p-7 shadow-card">
          <h1 className="mb-1 text-xl font-black text-scania-navy">ورود به پنل مدیریت اسکانیاچی</h1>
          <p className="mb-5 text-xs text-ink-muted">حساب تست ادمین: 09153441442 · رمز: Admin@Scania2026!</p>
          <form onSubmit={handleAdminLogin} className="space-y-3">
            <input
              dir="ltr"
              required
              value={loginForm.phone}
              onChange={(e) => setLoginForm({ ...loginForm, phone: e.target.value })}
              placeholder="09153441442"
              className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-2.5 text-left font-mono text-sm"
            />
            <input
              dir="ltr"
              type="password"
              required
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              placeholder="رمز عبور مدیریت"
              className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-2.5 text-left text-sm"
            />
            <button type="submit" className="w-full rounded-full bg-scania-blue py-3 text-sm font-extrabold text-white">
              ورود امن به پنل ادمین
            </button>
          </form>
        </div>
      </div>
    );
  }

  const cardCls = dark ? 'border-slate-800 bg-slate-900' : 'border-line bg-white';
  const slugPreview = newProd.titleFa ? toFinglishSlug(newProd.titleFa, newProd.partNumber) : 'felt-farman-scania-1859661';

  return (
    <div className={`min-h-[85vh] py-7 transition-colors ${dark ? 'bg-slate-950 text-slate-100' : 'bg-surface-canvas text-ink'}`}>
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className={`text-2xl font-black ${dark ? 'text-white' : 'text-scania-navy'}`}>
              پنل مدیریت اختصاصی اسکانیاچی (CMS · نرخ ارز · سفارش‌ها · کیف پول)
            </h1>
            <p className="text-xs text-ink-muted">معماری امن NestJS + PostgreSQL با ثبت کامل AuditLog</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`${API_BASE}/admin/orders/export/csv`}
              className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              خروجی Excel فروش
            </a>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="rounded-full bg-scania-navy px-4 py-2 text-xs font-extrabold text-white"
            >
              {dark ? '☀️ روشن' : '🌙 تیره'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'داشبورد و نرخ ارز' },
            { id: 'products', label: `محصولات و رسانه (${products.length})` },
            { id: 'orders', label: `سفارش‌ها و بارنامه (${orders.length})` },
            { id: 'missing', label: `قطعات ناموجود (${missingParts.length})` },
            { id: 'users', label: `مشتریان و همکاران (${users.length})` },
            { id: 'withdrawals', label: `برداشت کیف پول (${withdrawals.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as AdminTab)}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                tab === t.id ? 'bg-scania-blue text-white' : `border ${cardCls}`
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW & FX */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className={`rounded-panel border p-4 shadow-soft ${cardCls}`}>
                <span className="text-xs text-ink-muted">فروش امروز</span>
                <strong className="mt-1 block text-lg font-black tabular-nums">
                  {(dashboard?.kpis.todaySalesToman ?? 0).toLocaleString('fa-IR')} ت
                </strong>
              </div>
              <div className={`rounded-panel border p-4 shadow-soft ${cardCls}`}>
                <span className="text-xs text-ink-muted">سفارش‌های در انتظار</span>
                <strong className="mt-1 block text-lg font-black">{dashboard?.kpis.pendingOrders ?? 0} سفارش</strong>
              </div>
              <div className={`rounded-panel border p-4 shadow-soft ${cardCls}`}>
                <span className="text-xs text-ink-muted">همکاران تعمیرگاهی فعال</span>
                <strong className="mt-1 block text-lg font-black text-emerald-600">{dashboard?.kpis.approvedPartners ?? 0}</strong>
              </div>
              <div className={`rounded-panel border p-4 shadow-soft ${cardCls}`}>
                <span className="text-xs text-ink-muted">قطعات رو به اتمام</span>
                <strong className="mt-1 block text-lg font-black text-scania-red">{dashboard?.kpis.lowStockProducts ?? 0} قطعه</strong>
              </div>
            </div>

            <div className={`rounded-hero border p-5 shadow-soft ${dark ? 'border-slate-800 bg-slate-900' : 'border-blue-200 bg-scania-ice'}`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-black">💱 کنترل نرخ ارز خودکار (دلار و دینار عراق) + محافظ جهش ۱۵٪</h2>
                <label className="inline-flex items-center gap-2 text-xs font-bold">
                  <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
                  قفل دستی نرخ
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="flex gap-2">
                  <input type="number" value={usdRate} onChange={(e) => setUsdRate(e.target.value)} className="flex-1 rounded-xl border border-line bg-white px-3 py-2 font-mono text-sm text-ink" />
                  <button type="button" onClick={() => updateRate('USD', usdRate)} className="rounded-xl bg-scania-blue px-4 py-2 text-xs font-extrabold text-white">به‌روزرسانی دلار</button>
                </div>
                <div className="flex gap-2">
                  <input type="number" value={iqdRate} onChange={(e) => setIqdRate(e.target.value)} className="flex-1 rounded-xl border border-line bg-white px-3 py-2 font-mono text-sm text-ink" />
                  <button type="button" onClick={() => updateRate('IQD', iqdRate)} className="rounded-xl bg-scania-navy px-4 py-2 text-xs font-extrabold text-white">به‌روزرسانی دینار</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS + MULTI-IMAGE/VIDEO UPLOAD */}
        {tab === 'products' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateProduct} className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
              <h2 className="mb-3 text-sm font-black">افزودن قطعه‌ی جدید (تولید خودکار اسلاگ فینگلیش)</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select value={newProd.categoryId} onChange={(e) => setNewProd({ ...newProd, categoryId: e.target.value })} className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.nameFa}</option>)}
                </select>
                <input required placeholder="عنوان فارسی قطعه" value={newProd.titleFa} onChange={(e) => setNewProd({ ...newProd, titleFa: e.target.value })} className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink" />
                <input required dir="ltr" placeholder="OEM Part Number (1859661)" value={newProd.partNumber} onChange={(e) => setNewProd({ ...newProd, partNumber: e.target.value })} className="rounded-xl border border-line bg-white px-3 py-2 text-left font-mono text-xs text-ink" />
                <input required type="number" placeholder="قیمت تومانی" value={newProd.priceToman} onChange={(e) => setNewProd({ ...newProd, priceToman: e.target.value })} className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink" />
                <input type="number" placeholder="قیمت همکاری (اختیاری)" value={newProd.partnerPriceToman} onChange={(e) => setNewProd({ ...newProd, partnerPriceToman: e.target.value })} className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink" />
                <input required type="number" placeholder="موجودی انبار" value={newProd.stockQty} onChange={(e) => setNewProd({ ...newProd, stockQty: e.target.value })} className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink" />
                <textarea required rows={2} placeholder="توضیحات فنی کامل قطعه..." value={newProd.descriptionFa} onChange={(e) => setNewProd({ ...newProd, descriptionFa: e.target.value })} className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink sm:col-span-3" />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-scania-blue">لینک فینگلیش: <strong className="font-mono" dir="ltr">/product/{slugPreview}</strong></span>
                <button type="submit" className="rounded-full bg-scania-blue px-6 py-2 text-xs font-extrabold text-white">ثبت قطعه در دیتابیس</button>
              </div>
            </form>

            <div className={`overflow-x-auto rounded-hero border p-4 shadow-soft ${cardCls}`}>
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-line text-ink-muted">
                    <th className="p-2.5">قطعه</th>
                    <th className="p-2.5">کد فنی</th>
                    <th className="p-2.5">قیمت (تومان)</th>
                    <th className="p-2.5">موجودی</th>
                    <th className="p-2.5">آپلود عکس / ویدیو</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="p-2.5 font-bold">{p.titleFa}<div className="font-mono text-[10px] text-ink-muted">/{p.slug}</div></td>
                      <td className="p-2.5 font-mono font-bold text-scania-blue">{p.partNumber}</td>
                      <td className="p-2.5 font-bold tabular-nums">{p.priceToman.toLocaleString('fa-IR')}</td>
                      <td className="p-2.5">{p.stockQty}</td>
                      <td className="p-2.5">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-scania-ice px-3 py-1 text-[11px] font-bold text-scania-blue hover:bg-scania-blue hover:text-white">
                          <AppIcon name="video" size={12} />
                          آپلود ({p.media?.length ?? 0})
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleUploadMedia(p.id, f);
                            }}
                          />
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS */}
        {tab === 'orders' && (
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            {orders.length === 0 ? <p className="text-xs text-ink-muted">سفارشی ثبت نشده است.</p> : (
              <div className="divide-y divide-line text-xs">
                {orders.map((o) => (
                  <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <strong className="font-mono text-sm">{o.orderNumber}</strong> — {o.user.fullName} ({o.user.phone})
                      <div className="text-ink-muted">{o.items.map((i) => `${i.titleFa} ×${i.quantity}`).join(' · ')}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => updateOrder(o.id, 'PREPARING', o.trackingCode || '')} className="rounded-lg bg-amber-100 px-2.5 py-1 font-bold text-amber-800">آماده‌سازی</button>
                      <button type="button" onClick={() => updateOrder(o.id, 'SHIPPED', `BAR-${Date.now().toString().slice(-6)}`)} className="rounded-lg bg-scania-blue px-2.5 py-1 font-bold text-white">ارسال + بارنامه</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: MISSING PARTS */}
        {tab === 'missing' && (
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            {missingParts.length === 0 ? <p className="text-xs text-ink-muted">درخواست قطعه‌ی ناموجود جدیدی ثبت نشده است.</p> : (
              <div className="divide-y divide-line text-xs">
                {missingParts.map((m) => (
                  <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <strong>{m.partName}</strong> {m.partNumber && <span className="font-mono text-scania-blue">({m.partNumber})</span>}
                      <div className="text-ink-muted">{m.customerName} · {m.phone} · {m.truckModel || '—'}</div>
                    </div>
                    <span className="rounded-full bg-scania-ice px-3 py-1 font-bold text-scania-blue">{m.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: USERS & PARTNERS */}
        {tab === 'users' && (
          <div className={`overflow-x-auto rounded-hero border p-4 shadow-soft ${cardCls}`}>
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="p-2.5">نام</th><th className="p-2.5">موبایل</th><th className="p-2.5">نقش</th><th className="p-2.5">سفارش‌ها</th><th className="p-2.5">همکاری تعمیرگاه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-2.5 font-bold">{u.fullName}</td>
                    <td className="p-2.5 font-mono">{u.phone}</td>
                    <td className="p-2.5">{u.role}</td>
                    <td className="p-2.5">{u._count.orders}</td>
                    <td className="p-2.5">
                      <button type="button" onClick={() => togglePartnerApproval(u)} className={`rounded-full px-3 py-1 font-bold ${u.isPartnerApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-scania-ice text-scania-blue'}`}>
                        {u.isPartnerApproved ? '✓ همکار تأییدشده' : 'تأیید به‌عنوان همکار'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 6: WITHDRAWALS */}
        {tab === 'withdrawals' && (
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            {withdrawals.length === 0 ? <p className="text-xs text-ink-muted">درخواست برداشتی ثبت نشده است.</p> : (
              <div className="divide-y divide-line text-xs">
                {withdrawals.map((w) => (
                  <div key={w.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <strong>{w.user.fullName}</strong> — {w.amountToman.toLocaleString('fa-IR')} تومان · <span className="font-mono">{w.iban}</span>
                    </div>
                    <div className="flex gap-2">
                      {w.status === 'PENDING' && (
                        <>
                          <button type="button" onClick={() => reviewWithdrawal(w.id, 'PAID')} className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white">تأیید واریز</button>
                          <button type="button" onClick={() => reviewWithdrawal(w.id, 'REJECTED')} className="rounded-lg bg-scania-red px-3 py-1 font-bold text-white">رد و بازگشت وجه</button>
                        </>
                      )}
                      {w.status !== 'PENDING' && <span className="font-bold">{w.status}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
