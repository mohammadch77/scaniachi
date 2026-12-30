'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppIcon, type IconName } from '@/components/icons';
import { API_BASE, FALLBACK_CATEGORIES } from '@/lib/api/client';
import { useStore } from '@/context/store-context';
import { CategoryManager, type AdminCategoryItem } from '@/components/admin/CategoryManager';
import {
  WordPressProductEditor,
  type EditableAdminProduct,
} from '@/components/admin/WordPressProductEditor';
import { SiteSettingsManager } from '@/components/admin/SiteSettingsManager';
import { BlogCmsManager, type AdminBlogCategory, type AdminBlogPost } from '@/components/admin/BlogCmsManager';
import { CooperationManager, type AdminCoopApp } from '@/components/admin/CooperationManager';
import {
  AdminOverviewSection,
  type AdminDashboardSummary,
  type FxLogItem,
} from '@/components/admin/AdminOverviewSection';
import {
  AdminMissingPartsManager,
  AdminOrdersManager,
  type AdminMissingPartRow,
  type AdminOrderRow,
} from '@/components/admin/AdminOrdersMissingSection';
import {
  AdminAuditLogsViewer,
  AdminStaffManager,
  AdminUsersManager,
  AdminWithdrawalsManager,
  type AdminAuditLogRow,
  type AdminUserRow,
  type AdminWithdrawalRow,
} from '@/components/admin/AdminUsersFinanceAuditSection';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings, type SiteSettingsMap } from '@/lib/site-settings';
import {
  AdminCardToCardManager,
  AdminFxSourceManager,
  AdminSmsManager,
  AdminTelegramBotManager,
  type AdminWalletDepositRow,
} from '@/components/admin/AdminIntegrationsSection';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'cardToCard'
  | 'missing'
  | 'blog'
  | 'settings'
  | 'fxSource'
  | 'telegram'
  | 'sms'
  | 'cooperation'
  | 'users'
  | 'admins'
  | 'withdrawals'
  | 'audit';

interface CurrentAdminProfile {
  id: string;
  fullName: string;
  phone: string;
  role: string;
  staffLevel: 'SUPER_ADMIN' | 'OPERATIONS_ADMIN' | 'WRITER' | null;
}

export default function AdminDashboardPage() {
  const { fx, showToast } = useStore();
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [currentAdmin, setCurrentAdmin] = useState<CurrentAdminProfile | null>(null);
  const [loginForm, setLoginForm] = useState({ phone: '09153441442', password: '' });

  const [dashboard, setDashboard] = useState<AdminDashboardSummary | null>(null);
  const [products, setProducts] = useState<EditableAdminProduct[]>([]);
  const [editingProduct, setEditingProduct] = useState<EditableAdminProduct | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('ALL');
  const [prodStockFilter, setProdStockFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');

  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [missingParts, setMissingParts] = useState<AdminMissingPartRow[]>([]);
  const [withdrawals, setWithdrawals] = useState<AdminWithdrawalRow[]>([]);
  const [walletDeposits, setWalletDeposits] = useState<AdminWalletDepositRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRow[]>([]);
  const [fxLogs, setFxLogs] = useState<FxLogItem[]>([]);

  const [usdRate, setUsdRate] = useState(String(fx.USD));
  const [locked, setLocked] = useState(false);

  const [categories, setCategories] = useState<AdminCategoryItem[]>(FALLBACK_CATEGORIES);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsMap>(DEFAULT_SITE_SETTINGS);
  const [blogCategories, setBlogCategories] = useState<AdminBlogCategory[]>([]);
  const [blogPosts, setBlogPosts] = useState<AdminBlogPost[]>([]);
  const [coopApps, setCoopApps] = useState<AdminCoopApp[]>([]);

  async function loadAll() {
    try {
      const [meRes, dRes, bootRes] = await Promise.all([
        fetch(`${API_BASE}/admin/me`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/dashboard`, { credentials: 'include' }),
        fetch(`${API_BASE}/catalog/bootstrap`),
      ]);
      if (bootRes.ok) {
        const boot = await bootRes.json();
        if (boot.categories?.length) setCategories(boot.categories);
        if (boot.fx) setUsdRate(String(boot.fx.USD));
      }
      if (dRes.status === 401 || dRes.status === 403) {
        setAuthed(false);
        return;
      }
      setAuthed(true);
      setDashboard(await dRes.json());
      if (meRes.ok) {
        const me = (await meRes.json()) as CurrentAdminProfile;
        setCurrentAdmin(me);
        if (me.staffLevel === 'WRITER') {
          setTab((curr) => (curr === 'blog' || curr === 'overview' ? curr : 'blog'));
        } else if (me.staffLevel === 'OPERATIONS_ADMIN') {
          setTab((curr) => (curr === 'audit' || curr === 'admins' ? 'overview' : curr));
        }
      }

      const [pRes, cRes, oRes, uRes, mRes, wRes, wdRes, sRes, bcRes, bpRes, coRes, alRes, flRes] = await Promise.all([
        fetch(`${API_BASE}/admin/products`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/categories`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/orders`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/users`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/missing-parts`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/wallet/withdrawals`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/wallet/deposits`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/settings`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/blog/categories`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/blog/posts`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/cooperation`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/audit-logs`, { credentials: 'include' }),
        fetch(`${API_BASE}/admin/fx/logs?limit=10`, { credentials: 'include' }),
      ]);
      if (pRes.ok) {
        const list: EditableAdminProduct[] = await pRes.json();
        setProducts(list);
        setEditingProduct((curr) => (curr ? list.find((item) => item.id === curr.id) ?? curr : null));
      }
      if (cRes.ok) setCategories(await cRes.json());
      if (oRes.ok) setOrders(await oRes.json());
      if (uRes.ok) setUsers(await uRes.json());
      if (mRes.ok) setMissingParts(await mRes.json());
      if (wRes.ok) setWithdrawals(await wRes.json());
      if (wdRes.ok) setWalletDeposits(await wdRes.json());
      if (sRes.ok) setSiteSettings(mergeSiteSettings(await sRes.json()));
      if (bcRes.ok) setBlogCategories(await bcRes.json());
      if (bpRes.ok) setBlogPosts(await bpRes.json());
      if (coRes.ok) setCoopApps(await coRes.json());
      if (alRes.ok) setAuditLogs(await alRes.json());
      if (flRes.ok) setFxLogs(await flRes.json());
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
      showToast('خوش آمدید! وارد پنل مدیریت اسکانیاچی شدید.');
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'اطلاعات ورود نادرست است');
    }
  }

  async function handleLogout() {
    await fetch(`${API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' });
    setAuthed(false);
    showToast('با موفقیت از پنل مدیریت خارج شدید.');
  }

  async function updateRate(currency: 'USD', rate: string, force = false) {
    const res = await fetch(`${API_BASE}/admin/fx/rates`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ currency, rateToman: Number(rate), lockManual: locked, force }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.message || 'خطا در ثبت نرخ دلار');
      return;
    }
    showToast(data.rejected ? `⚠️ ${data.note}` : `نرخ دلار به‌روز و ${data.repricedProducts ?? 0} قطعه بازمحاسبه شد.`);
    loadAll();
  }

  async function syncUsdFromAlanchand() {
    const res = await fetch(`${API_BASE}/admin/fx/sync`, { method: 'POST', credentials: 'include' });
    const data = await res.json();
    if (res.ok && data.usdRateToman) {
      showToast(`نرخ دلار از alanchand.com همگام شد: ${Number(data.usdRateToman).toLocaleString('fa-IR')} تومان`);
      loadAll();
    } else {
      showToast(data.reason || 'خطا در دریافت نرخ دلار');
    }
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

  async function handleQuickStockToggle(p: EditableAdminProduct) {
    const nextQty = p.stockQty > 0 ? 0 : 3;
    const res = await fetch(`${API_BASE}/admin/products/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ stockQty: nextQty }),
    });
    if (res.ok) {
      showToast(nextQty > 0 ? `«${p.titleFa}» موجود شد.` : `«${p.titleFa}» ناموجود شد.`);
      loadAll();
    }
  }

  async function handleDeleteProduct(p: EditableAdminProduct) {
    const res = await fetch(`${API_BASE}/admin/products/${p.id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      showToast(`محصول «${p.titleFa}» حذف شد.`);
      if (editingProduct?.id === p.id) {
        setEditingProduct(null);
        setShowEditor(false);
      }
      loadAll();
    }
  }

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-scania-deep via-scania-navy to-scania-blue px-4">
        <div className="flex flex-col items-center gap-3 rounded-hero border border-white/15 bg-white/10 px-8 py-6 text-white backdrop-blur-md">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/25 border-t-white" />
          <p className="text-xs font-extrabold tracking-wide">در حال بررسی نشست امنیتی مدیریت اسکانیاچی...</p>
        </div>
      </div>
    );
  }

  if (authed === false) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-scania-deep via-scania-navy to-scania-blue px-4 py-10">
        <div className="w-full max-w-md rounded-hero border border-white/20 bg-white p-7 shadow-float">
          <div className="mb-5 flex items-center justify-between">
            <img src="/images/brand/logo-wordmark.jpg" alt="اسکانیاچی" className="h-10 w-auto object-contain" />
            <span className="rounded-full bg-scania-ice px-3 py-1 text-[11px] font-black text-scania-blue">Admin CMS</span>
          </div>
          <h1 className="mb-1 text-xl font-black text-scania-navy">ورود به پنل مدیریت جامع اسکانیاچی</h1>
          <p className="mb-5 text-xs text-ink-muted">دسترسی کامل به محصولات، دسته‌بندی‌ها، سفارش‌ها، وبلاگ، صفحات و تنظیمات سایت</p>
          <form onSubmit={handleAdminLogin} className="space-y-3">
            <input
              dir="ltr"
              required
              value={loginForm.phone}
              onChange={(e) => setLoginForm({ ...loginForm, phone: e.target.value })}
              placeholder="09153441442"
              className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-left font-mono text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
            <input
              dir="ltr"
              type="password"
              required
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              placeholder="رمز عبور مدیریت"
              className="w-full rounded-xl border border-line bg-surface-canvas px-4 py-3 text-left text-sm outline-none focus:border-scania-blue focus:bg-white"
            />
            <button type="submit" className="w-full rounded-full bg-scania-blue py-3 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover">
              ورود امن به داشبورد مدیریت
            </button>
          </form>
          <div className="mt-4 text-center">
            <Link href="/" className="text-xs font-bold text-ink-muted hover:text-scania-blue">
              ← بازگشت به فروشگاه اسکانیاچی
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const cardCls = dark ? 'border-slate-800 bg-slate-900 text-slate-100' : 'border-line bg-white text-ink';

  const pendingDepositsCount = walletDeposits.filter((d) => d.status === 'INITIATED').length;
  const pendingWithdrawalsCount = withdrawals.filter((w) => w.status === 'PENDING').length;
  const pendingReceiptsCount =
    orders.filter((o) => o.status === 'AWAITING_RECEIPT_REVIEW').length + pendingDepositsCount;
  const regularUsersCount = users.filter((u) => u.role !== 'ADMIN' && u.role !== 'STAFF').length;
  const staffUsersCount = users.filter((u) => u.role === 'ADMIN' || u.role === 'STAFF').length;

  const isWriter = currentAdmin?.staffLevel === 'WRITER';
  const isSuperAdmin = !currentAdmin || currentAdmin.role === 'ADMIN' || currentAdmin.staffLevel === 'SUPER_ADMIN';

  const allNavGroups: Array<{
    title: string;
    items: Array<{ id: AdminTab; label: string; icon: IconName; badge?: number }>;
  }> = [
    {
      title: 'پیشخوان و گزارش‌ها',
      items: [
        { id: 'overview', label: 'داشبورد و خلاصه', icon: 'home' },
        { id: 'fxSource', label: 'مرجع قیمت دلار (USD)', icon: 'globe' },
      ],
    },
    {
      title: 'فروشگاه و سفارش‌ها',
      items: [
        { id: 'products', label: 'محصولات و رسانه', icon: 'package', badge: products.length },
        { id: 'categories', label: 'دسته‌بندی‌ها', icon: 'grid', badge: categories.length },
        { id: 'orders', label: 'سفارش‌ها و بارنامه', icon: 'cart', badge: orders.length },
        { id: 'cardToCard', label: 'پرداخت، درگاه و باربری', icon: 'wallet', badge: pendingReceiptsCount },
        { id: 'missing', label: 'قطعات ناموجود', icon: 'search', badge: missingParts.length },
      ],
    },
    {
      title: 'محتوا، ربات و صفحات',
      items: [
        { id: 'settings', label: 'تنظیمات کامل سایت', icon: 'sliders' },
        { id: 'blog', label: 'وبلاگ و مقالات سئو', icon: 'sparkles', badge: blogPosts.length },
        { id: 'telegram', label: 'ربات تلگرام و نوتیف', icon: 'send' },
        { id: 'sms', label: 'پیامک و پترن (فراز اس‌ام‌اس)', icon: 'phone' },
      ],
    },
    {
      title: 'ماژول همکاری در فروش',
      items: [
        {
          id: 'cooperation',
          label: 'مدیریت همکاری در فروش',
          icon: 'verified',
          badge: coopApps.filter((a) => a.status === 'PENDING').length,
        },
      ],
    },
    {
      title: 'کاربران و امور مالی',
      items: [
        { id: 'users', label: 'مشتریان و کیف پول', icon: 'user', badge: regularUsersCount },
        {
          id: 'withdrawals',
          label: 'شارژ و برداشت کیف پول',
          icon: 'wallet',
          badge: pendingDepositsCount + pendingWithdrawalsCount,
        },
      ],
    },
    {
      title: 'امنیت، مدیران و ممیزی',
      items: [
        { id: 'admins', label: 'مدیران و سطوح دسترسی', icon: 'shield', badge: staffUsersCount },
        { id: 'audit', label: 'گزارش ممیزی (Audit)', icon: 'shield', badge: auditLogs.length },
      ],
    },
  ];

  const navGroups = allNavGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (isWriter) return item.id === 'blog' || item.id === 'overview';
        if (!isSuperAdmin && (item.id === 'audit' || item.id === 'admins')) return false;
        return true;
      }),
    }))
    .filter((g) => g.items.length > 0);

  const filteredProducts = products.filter((p) => {
    if (prodCatFilter !== 'ALL' && (p.categoryId || p.category?.id) !== prodCatFilter) return false;
    if (prodStockFilter === 'IN' && p.stockQty <= 0) return false;
    if (prodStockFilter === 'OUT' && p.stockQty > 0) return false;
    if (prodSearch.trim()) {
      const q = prodSearch.trim().toLowerCase();
      return (
        p.titleFa.toLowerCase().includes(q) ||
        p.partNumber.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeTitle =
    navGroups.flatMap((g) => g.items).find((i) => i.id === tab)?.label || 'پیشخوان مدیریت';

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-white p-1 shadow-soft">
            <img src="/images/brand/logo-emblem.jpg" alt="ScaniaChi" className="h-7 w-7 object-contain" />
          </div>
          <div>
            <strong className="block text-xs font-black text-white">پنل مدیریت اسکانیاچی</strong>
            <span className="text-[10px] text-blue-200">Enterprise Admin CMS</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="rounded-lg bg-white/10 px-2 py-1 text-xs font-bold text-white lg:hidden"
        >
          ✕
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-2.5 py-2.5">
        {navGroups.map((group) => (
          <div key={group.title}>
            <div className="mb-1 px-2.5 text-[10px] font-bold text-blue-300/80">{group.title}</div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                      active
                        ? 'bg-scania-blue text-white shadow-soft'
                        : 'text-blue-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <AppIcon name={item.icon} size={14} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          active ? 'bg-white/20 text-white' : 'bg-white/10 text-blue-200'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5 border-t border-white/10 p-2.5">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
        >
          <AppIcon name="globe" size={14} />
          مشاهده‌ی فروشگاه زنده
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full rounded-xl border border-red-400/30 bg-red-500/15 py-1.5 text-xs font-bold text-red-200 transition hover:bg-red-500/30"
        >
          خروج امن از پنل
        </button>
      </div>
    </div>
  );

  return (
    <div dir="rtl" className={`flex min-h-screen transition-colors ${dark ? 'admin-dark bg-slate-950 text-slate-100' : 'bg-surface-canvas text-ink'}`}>
      {/* Desktop Persistent Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-scania-deep text-white shadow-float lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 h-full w-72 bg-scania-deep text-white shadow-float">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Admin Header Bar */}
        <header className={`sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 backdrop-blur-md sm:px-6 ${dark ? 'border-slate-800 bg-slate-900/95' : 'border-line bg-white/95'}`}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-canvas text-scania-navy lg:hidden"
              aria-label="منوی مدیریت"
            >
              <AppIcon name="menu" size={18} />
            </button>
            <div>
              <h1 className={`text-base font-black sm:text-lg ${dark ? 'text-white' : 'text-scania-navy'}`}>
                {activeTitle}
              </h1>
              <span className="hidden text-[11px] text-ink-muted sm:inline">
                کنترل یکپارچه‌ی کاتالوگ، محتوا، سفارش‌ها و نرخ دلار (alanchand.com)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-blue-200 bg-scania-ice px-3 py-1 text-[11px] font-bold text-scania-navy md:inline-flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              دلار: <strong className="font-mono">{Number(usdRate).toLocaleString('fa-IR')}</strong> ت
            </span>

            {!isWriter && (
              <button
                type="button"
                onClick={() => {
                  setTab('products');
                  setEditingProduct(null);
                  setShowEditor(true);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-scania-blue px-3.5 py-2 text-xs font-extrabold text-white shadow-soft hover:bg-scania-blueHover"
              >
                <AppIcon name="plus" size={14} />
                <span className="hidden sm:inline">محصول جدید</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="rounded-full bg-scania-navy px-3 py-2 text-xs font-extrabold text-white"
            >
              {dark ? '☀️ روشن' : '🌙 تیره'}
            </button>
          </div>
        </header>

        {/* Active Section Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {tab === 'overview' && (
            <AdminOverviewSection
              dashboard={dashboard}
              productsCount={products.length}
              categoriesCount={categories.length}
              blogPostsCount={blogPosts.length}
              coopCount={coopApps.length}
              usdRate={usdRate}
              setUsdRate={setUsdRate}
              locked={locked}
              setLocked={setLocked}
              fxLogs={fxLogs}
              dark={dark}
              cardCls={cardCls}
              onUpdateRate={updateRate}
              onSyncUsd={syncUsdFromAlanchand}
              onNavigate={(next) => setTab(next as AdminTab)}
            />
          )}

          {tab === 'products' && (
            <div className="space-y-5">
              {/* Products Action & Filter Toolbar */}
              <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-soft ${cardCls}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setShowEditor((v) => !v);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-scania-blue px-4 py-2 text-xs font-extrabold text-white shadow-soft hover:bg-scania-blueHover"
                  >
                    <AppIcon name="plus" size={14} />
                    {showEditor && !editingProduct ? 'بستن فرم افزودن' : 'افزودن محصول جدید (فرم کامل)'}
                  </button>
                  <select
                    value={prodCatFilter}
                    onChange={(e) => setProdCatFilter(e.target.value)}
                    className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
                  >
                    <option value="ALL">همه‌ی دسته‌بندی‌ها</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.nameFa}</option>
                    ))}
                  </select>
                  <select
                    value={prodStockFilter}
                    onChange={(e) => setProdStockFilter(e.target.value as 'ALL' | 'IN' | 'OUT')}
                    className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
                  >
                    <option value="ALL">همه‌ی موجودی‌ها</option>
                    <option value="IN">فقط موجود</option>
                    <option value="OUT">فقط ناموجود</option>
                  </select>
                </div>

                <input
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="جستجو در محصولات با نام یا کد فنی OEM..."
                  className="w-full rounded-xl border border-line bg-white px-3.5 py-2 text-xs text-ink sm:w-72"
                />
              </div>

              {(showEditor || editingProduct) && (
                <WordPressProductEditor
                  categories={categories}
                  editingProduct={editingProduct}
                  cardCls={cardCls}
                  onSaved={loadAll}
                  onCancelEdit={() => {
                    setEditingProduct(null);
                    setShowEditor(false);
                  }}
                  showToast={showToast}
                />
              )}

              <div className={`overflow-x-auto rounded-2xl border p-4 shadow-soft ${cardCls}`}>
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-line text-ink-muted">
                      <th className="p-2.5">تصویر و نام محصول</th>
                      <th className="p-2.5">دسته‌بندی</th>
                      <th className="p-2.5">کد فنی</th>
                      <th className="p-2.5">قیمت (تومان)</th>
                      <th className="p-2.5">موجودی</th>
                      <th className="p-2.5">گالری / ویدیو</th>
                      <th className="p-2.5">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredProducts.map((p) => {
                      const thumb = p.media?.find((m) => m.type === 'IMAGE')?.url;
                      return (
                        <tr key={p.id}>
                          <td className="p-2.5">
                            <div className="flex items-center gap-2.5">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={p.titleFa}
                                  className="h-11 w-11 shrink-0 rounded-lg border border-blue-200 bg-scania-ice object-contain p-0.5"
                                />
                              ) : (
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-canvas text-scania-blue">
                                  <AppIcon name="package" size={18} />
                                </span>
                              )}
                              <div>
                                <Link href={`/product/${p.slug}`} target="_blank" className="font-bold hover:text-scania-blue hover:underline">
                                  {p.titleFa}
                                </Link>
                                <div className="font-mono text-[10px] text-ink-muted" dir="ltr">
                                  /product/{p.slug}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="p-2.5 text-ink-muted">{p.category?.nameFa || '—'}</td>
                          <td className="p-2.5 font-mono font-bold text-scania-blue">{p.partNumber}</td>
                          <td className="p-2.5 font-bold tabular-nums">{Number(p.priceToman).toLocaleString('fa-IR')}</td>
                          <td className="p-2.5">
                            <button
                              type="button"
                              onClick={() => handleQuickStockToggle(p)}
                              title="کلیک برای تغییر سریع موجودی"
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                                p.stockQty > 0
                                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-red-50 text-scania-red hover:bg-red-100'
                              }`}
                            >
                              {p.stockQty > 0 ? `${p.stockQty} عدد` : 'ناموجود'}
                            </button>
                          </td>
                          <td className="p-2.5">
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-scania-ice px-3 py-1 text-[11px] font-bold text-scania-blue hover:bg-scania-blue hover:text-white">
                              <AppIcon name="video" size={12} />
                              +{p.media?.length ?? 0}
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
                          <td className="p-2.5">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(p);
                                  setShowEditor(true);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="rounded-lg border border-blue-200 bg-scania-ice px-2.5 py-1 text-[11px] font-bold text-scania-blue hover:bg-scania-blue hover:text-white"
                              >
                                ویرایش کامل
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-scania-red hover:bg-scania-red hover:text-white"
                              >
                                حذف
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <CategoryManager
              categories={categories}
              cardCls={cardCls}
              onChanged={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'orders' && (
            <AdminOrdersManager
              orders={orders}
              cardCls={cardCls}
              onChanged={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'cardToCard' && (
            <AdminCardToCardManager
              initialConfig={siteSettings.cardToCard}
              initialShipping={siteSettings.shippingConfig}
              orders={orders}
              walletDeposits={walletDeposits}
              cardCls={cardCls}
              onSaved={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'fxSource' && (
            <AdminFxSourceManager
              initialConfig={siteSettings.fxConfig}
              currentUsd={Number(usdRate) || fx.USD}
              fxLogs={fxLogs}
              cardCls={cardCls}
              onSaved={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'telegram' && (
            <AdminTelegramBotManager
              initialConfig={siteSettings.telegramBot}
              cardCls={cardCls}
              onSaved={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'sms' && (
            <AdminSmsManager
              initialConfig={siteSettings.smsConfig}
              cardCls={cardCls}
              onSaved={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'missing' && (
            <AdminMissingPartsManager
              items={missingParts}
              cardCls={cardCls}
              onChanged={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'blog' && (
            <BlogCmsManager
              blogCategories={blogCategories}
              blogPosts={blogPosts}
              cardCls={cardCls}
              onChanged={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'cooperation' && (
            <CooperationManager
              apps={coopApps}
              users={users}
              cooperationCard={siteSettings.cooperationCard}
              cooperationPage={siteSettings.cooperationPage}
              cardCls={cardCls}
              onChanged={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'settings' && (
            <SiteSettingsManager
              initialSettings={siteSettings}
              cardCls={cardCls}
              onSaved={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'users' && (
            <AdminUsersManager
              users={users}
              walletDeposits={walletDeposits}
              cardCls={cardCls}
              onChanged={loadAll}
              onOpenDepositsTab={() => setTab('withdrawals')}
              showToast={showToast}
            />
          )}

          {tab === 'admins' && isSuperAdmin && (
            <AdminStaffManager
              users={users}
              currentAdminId={currentAdmin?.id}
              cardCls={cardCls}
              onChanged={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'withdrawals' && (
            <AdminWithdrawalsManager
              withdrawals={withdrawals}
              walletDeposits={walletDeposits}
              cardCls={cardCls}
              onChanged={loadAll}
              showToast={showToast}
            />
          )}

          {tab === 'audit' && isSuperAdmin && <AdminAuditLogsViewer logs={auditLogs} cardCls={cardCls} />}
        </main>
      </div>
    </div>
  );
}
