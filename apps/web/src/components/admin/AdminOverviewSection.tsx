'use client';

import React from 'react';
import { AppIcon } from '@/components/icons';
import { API_BASE } from '@/lib/api/client';

export interface AdminDashboardSummary {
  kpis: {
    todaySalesToman: number;
    totalOrders: number;
    pendingOrders: number;
    totalUsers: number;
    approvedPartners: number;
    newMissingParts: number;
    lowStockProducts: number;
  };
  recentOrders?: Array<{
    id: string;
    orderNumber: string;
    status: string;
    subtotalToman: number;
    createdAt: string;
    user: { fullName: string; phone: string };
    items: Array<{ titleFa: string; quantity: number }>;
  }>;
}

export interface FxLogItem {
  id: string;
  currency: string;
  oldRate?: number | null;
  newRate: number;
  source: string;
  rejected: boolean;
  note?: string | null;
  createdAt: string;
}

interface Props {
  dashboard: AdminDashboardSummary | null;
  productsCount: number;
  categoriesCount: number;
  blogPostsCount: number;
  coopCount: number;
  usdRate: string;
  setUsdRate: (v: string) => void;
  locked: boolean;
  setLocked: (v: boolean) => void;
  fxLogs: FxLogItem[];
  dark: boolean;
  cardCls: string;
  onUpdateRate: (currency: 'USD', rate: string, force?: boolean) => void;
  onSyncUsd: () => void;
  onNavigate: (tab: string) => void;
}

export function AdminOverviewSection({
  dashboard,
  productsCount,
  categoriesCount,
  blogPostsCount,
  coopCount,
  usdRate,
  setUsdRate,
  locked,
  setLocked,
  fxLogs,
  dark,
  cardCls,
  onUpdateRate,
  onSyncUsd,
  onNavigate,
}: Props) {
  const kpis = dashboard?.kpis;
  const mutedCls = dark ? 'text-slate-400' : 'text-ink-muted';

  const statCards = [
    {
      label: 'فروش امروز',
      value: `${(kpis?.todaySalesToman ?? 0).toLocaleString('fa-IR')} ت`,
      sub: `از کل ${(kpis?.totalOrders ?? 0).toLocaleString('fa-IR')} سفارش ثبت‌شده`,
      icon: 'wallet' as const,
      accent: 'text-scania-blue bg-scania-ice',
      target: 'orders',
    },
    {
      label: 'سفارش‌های در انتظار',
      value: `${(kpis?.pendingOrders ?? 0).toLocaleString('fa-IR')} سفارش`,
      sub: 'نیازمند بررسی و ثبت بارنامه',
      icon: 'cart' as const,
      accent: 'text-amber-700 bg-amber-50',
      target: 'orders',
    },
    {
      label: 'محصولات و کاتالوگ',
      value: `${productsCount.toLocaleString('fa-IR')} قطعه`,
      sub: `در ${categoriesCount.toLocaleString('fa-IR')} دسته‌بندی · ${kpis?.lowStockProducts ?? 0} کم‌موجودی`,
      icon: 'package' as const,
      accent: 'text-scania-navy bg-blue-50',
      target: 'products',
    },
    {
      label: 'درخواست قطعه‌ی ناموجود',
      value: `${(kpis?.newMissingParts ?? 0).toLocaleString('fa-IR')} جدید`,
      sub: 'استعلام‌های ثبت‌شده توسط مشتریان',
      icon: 'search' as const,
      accent: 'text-scania-red bg-red-50',
      target: 'missing',
    },
    {
      label: 'کاربران و همکاران',
      value: `${(kpis?.totalUsers ?? 0).toLocaleString('fa-IR')} کاربر`,
      sub: `${kpis?.approvedPartners ?? 0} همکار تأییدشده · ${coopCount} فرم همکاری`,
      icon: 'user' as const,
      accent: 'text-emerald-700 bg-emerald-50',
      target: 'users',
    },
    {
      label: 'مقالات وبلاگ سئو',
      value: `${blogPostsCount.toLocaleString('fa-IR')} نوشته`,
      sub: 'مدیریت کامل سئو، متا و دسته‌بندی',
      icon: 'sparkles' as const,
      accent: 'text-indigo-700 bg-indigo-50',
      target: 'blog',
    },
  ];

  const healthyPct = productsCount > 0 ? Math.max(0, Math.round(((productsCount - (kpis?.lowStockProducts ?? 0)) / productsCount) * 100)) : 100;

  return (
    <div className="space-y-6">
      {/* Quick Action Bar */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="flex items-center justify-center gap-2 rounded-2xl bg-scania-blue px-4 py-3 text-xs font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover"
        >
          <AppIcon name="plus" size={16} />
          افزودن محصول جدید
        </button>
        <button
          type="button"
          onClick={() => onNavigate('categories')}
          className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-extrabold shadow-soft transition hover:border-scania-blue ${cardCls}`}
        >
          <AppIcon name="grid" size={15} className="text-scania-blue" />
          مدیریت دسته‌بندی‌ها
        </button>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-extrabold shadow-soft transition hover:border-scania-blue ${cardCls}`}
        >
          <AppIcon name="sliders" size={15} className="text-scania-blue" />
          ویرایش بنرها و صفحات
        </button>
        <a
          href={`${API_BASE}/admin/orders/export/csv`}
          download="scaniachi-sales-report.csv"
          className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white shadow-soft transition hover:bg-emerald-700"
        >
          <AppIcon name="check" size={15} />
          خروجی اکسل فروش (CSV)
        </a>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => onNavigate(c.target)}
            className={`group flex items-start justify-between rounded-2xl border p-5 text-right shadow-soft transition hover:-translate-y-0.5 hover:border-scania-blue hover:shadow-card ${cardCls}`}
          >
            <div>
              <span className={`text-xs font-bold ${mutedCls}`}>{c.label}</span>
              <strong className="mt-1.5 block text-xl font-black tabular-nums">{c.value}</strong>
              <span className={`mt-1 block text-[11px] ${mutedCls}`}>{c.sub}</span>
            </div>
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.accent}`}>
              <AppIcon name={c.icon} size={20} />
            </div>
          </button>
        ))}
      </div>

      {/* Live Alanchand USD Rate Control + Store Health */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className={`rounded-2xl border p-5 shadow-soft lg:col-span-7 ${dark ? 'border-slate-800 bg-slate-900' : 'border-blue-200 bg-gradient-to-l from-scania-ice to-white'}`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-black">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                کنترل نرخ لحظه‌ای دلار (متصل به alanchand.com — هر ۱ ساعت)
              </h2>
              <p className={`mt-0.5 text-[11px] ${mutedCls}`}>
                با محافظ جهش ۱۵٪ برای جلوگیری از خطای قیمت‌گذاری در نوسانات ناگهانی
              </p>
            </div>
            <label className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${dark ? 'border-slate-700 bg-slate-800 text-slate-100' : 'border-line bg-white text-scania-navy'}`}>
              <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
              قفل دستی نرخ
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              type="number"
              dir="ltr"
              value={usdRate}
              onChange={(e) => setUsdRate(e.target.value)}
              className="min-w-[160px] flex-1 rounded-xl border border-line bg-white px-3.5 py-2.5 font-mono text-sm font-black text-ink"
            />
            <button
              type="button"
              onClick={() => onUpdateRate('USD', usdRate, true)}
              className="rounded-xl bg-scania-blue px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-scania-blueHover"
            >
              ثبت دستی نرخ
            </button>
            <button
              type="button"
              onClick={onSyncUsd}
              className="rounded-xl bg-scania-navy px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-scania-deep"
            >
              دریافت آنی از alanchand
            </button>
          </div>

          {fxLogs.length > 0 && (
            <div className="mt-4 border-t border-blue-200/70 pt-3">
              <span className={`mb-2 block text-[11px] font-black ${mutedCls}`}>آخرین تاریخچه‌ی به‌روزرسانی دلار:</span>
              <div className="space-y-1.5 text-[11px]">
                {fxLogs.slice(0, 4).map((l) => (
                  <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/80 px-2.5 py-1.5 text-ink">
                    <span className="font-mono font-bold">
                      {Number(l.newRate).toLocaleString('fa-IR')} ت{' '}
                      <span className="text-[10px] font-normal text-ink-muted">({l.source})</span>
                    </span>
                    <span className={l.rejected ? 'font-bold text-scania-red' : 'font-bold text-emerald-700'}>
                      {l.rejected ? 'ردشده (محافظ ۱۵٪)' : 'اعمال‌شده'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Store Health & Inventory Gauge */}
        <div className={`flex flex-col justify-between rounded-2xl border p-5 shadow-soft lg:col-span-5 ${cardCls}`}>
          <div>
            <h2 className="mb-3 text-sm font-black">📊 وضعیت سلامت انبار و سیستم</h2>
            <div className="space-y-3.5 text-xs">
              <div>
                <div className="mb-1 flex justify-between font-bold">
                  <span>نسبت موجودی سالم انبار</span>
                  <span className="font-mono text-scania-blue">{healthyPct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-scania-ice">
                  <div className="h-full rounded-full bg-scania-blue transition-all" style={{ width: `${healthyPct}%` }} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="rounded-xl border border-line bg-surface-canvas p-3 text-ink">
                  <span className="block text-[10px] text-ink-muted">معماری دوزبانه</span>
                  <strong className="text-xs font-black text-emerald-700">فارسی + EN فعال</strong>
                </div>
                <div className="rounded-xl border border-line bg-surface-canvas p-3 text-ink">
                  <span className="block text-[10px] text-ink-muted">ضد نت ملی</span>
                  <strong className="text-xs font-black text-scania-blue">۱۰۰٪ سرور داخلی</strong>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('audit')}
            className="mt-4 w-full rounded-xl border border-line py-2 text-xs font-bold transition hover:border-scania-blue hover:text-scania-blue"
          >
            مشاهده‌ی گزارش کامل ممیزی امنیتی (AuditLog) ←
          </button>
        </div>
      </div>

      {/* Recent Orders Feed */}
      <div className={`rounded-2xl border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-black">🧾 آخرین سفارش‌های ثبت‌شده</h2>
          <button type="button" onClick={() => onNavigate('orders')} className="text-xs font-bold text-scania-blue hover:underline">
            مشاهده‌ی همه سفارش‌ها ←
          </button>
        </div>
        {dashboard?.recentOrders?.length ? (
          <div className="divide-y divide-line text-xs">
            {dashboard.recentOrders.slice(0, 6).map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <strong className="font-mono">{o.orderNumber}</strong> — {o.user.fullName} ({o.user.phone})
                  <div className={`text-[11px] ${mutedCls}`}>
                    {o.items.map((i) => `${i.titleFa} ×${i.quantity}`).join(' · ')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-scania-ice px-2.5 py-0.5 text-[10px] font-bold text-scania-blue">
                    {o.status}
                  </span>
                  <strong className="font-mono tabular-nums">
                    {Number(o.subtotalToman).toLocaleString('fa-IR')} ت
                  </strong>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className={`text-xs ${mutedCls}`}>هنوز سفارشی ثبت نشده است؛ به محض ثبت سفارش اینجا نمایش داده می‌شود.</p>
        )}
      </div>
    </div>
  );
}
