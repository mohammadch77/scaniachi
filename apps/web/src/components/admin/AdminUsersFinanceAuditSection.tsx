'use client';

import React, { useState } from 'react';
import { API_BASE } from '@/lib/api/client';
import type { AdminWalletDepositRow } from './AdminIntegrationsSection';

export interface AdminUserRow {
  id: string;
  phone: string;
  email?: string | null;
  nationalCode?: string | null;
  fullName: string;
  role: string;
  staffLevel?: 'SUPER_ADMIN' | 'OPERATIONS_ADMIN' | 'WRITER' | null;
  isPartnerApproved: boolean;
  partnerCompanyName?: string | null;
  partnerCreditLimit: number;
  loyaltyPoints: number;
  walletBalanceToman?: number;
  isBlocked?: boolean;
  telegramChatId?: string | null;
  lastLoginAt?: string | null;
  createdAt?: string;
  _count: { orders: number };
}

interface AdminUserDetailResponse {
  user: AdminUserRow & {
    addresses: Array<{
      id: string;
      recipientName: string;
      recipientPhone: string;
      province: string;
      city: string;
      fullAddress: string;
    }>;
  };
  walletBalanceToman: number;
  walletLedger: Array<{
    id: string;
    txType: string;
    amountToman: number;
    balanceAfterToman: number;
    reason: string;
    createdAt: string;
  }>;
  orders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    paymentMethod: string;
    subtotalToman: number;
    discountToman: number;
    payableToman: number;
    trackingCode?: string | null;
    createdAt: string;
    items: Array<{ titleFa: string; partNumber: string; quantity: number }>;
    payments?: Array<{ receiptImageUrl?: string | null; status: string; refId?: string | null }>;
  }>;
  withdrawals: Array<{
    id: string;
    amountToman: number;
    iban: string;
    status: string;
    createdAt: string;
  }>;
  missingParts: Array<{
    id: string;
    partName: string;
    partNumber?: string | null;
    status: string;
    createdAt: string;
  }>;
}

export interface AdminWithdrawalRow {
  id: string;
  amountToman: number;
  iban: string;
  accountHolder: string;
  status: string;
  user: { fullName: string; phone: string };
}

export interface AdminAuditLogRow {
  id: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  createdAt: string;
  actor?: { fullName: string; phone: string } | null;
}

export function AdminUsersManager({
  users,
  walletDeposits = [],
  cardCls,
  onChanged,
  onOpenDepositsTab,
  showToast,
}: {
  users: AdminUserRow[];
  walletDeposits?: AdminWalletDepositRow[];
  cardCls: string;
  onChanged: () => void;
  onOpenDepositsTab?: () => void;
  showToast: (msg: string) => void;
}) {
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminUserDetailResponse | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [modalTab, setModalTab] = useState<'profile' | 'orders' | 'wallet'>('profile');

  // Editable profile fields inside drawer
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    email: '',
    partnerCompanyName: '',
    partnerCreditLimit: '0',
    role: 'CUSTOMER',
    isPartnerApproved: false,
    isBlocked: false,
    telegramChatId: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Manual wallet adjust form
  const [walletDirection, setWalletDirection] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [walletAmount, setWalletAmount] = useState('');
  const [walletReason, setWalletReason] = useState('');
  const [adjustingWallet, setAdjustingWallet] = useState(false);

  // Add new customer/partner form
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    fullName: '',
    phone: '',
    role: 'CUSTOMER' as 'CUSTOMER' | 'PARTNER',
    partnerCompanyName: '',
    password: '',
  });

  // Only regular customers & partners here (Admins/Writers live in their own separate module!)
  const regularUsers = users.filter((u) => u.role !== 'ADMIN' && u.role !== 'STAFF');
  const pendingDeposits = walletDeposits.filter((d) => d.status === 'INITIATED');
  const [busyDepositId, setBusyDepositId] = useState<string | null>(null);

  async function quickReviewDeposit(depositId: string, approve: boolean) {
    setBusyDepositId(depositId);
    try {
      const res = await fetch(`${API_BASE}/admin/wallet/deposits/${depositId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ approve }),
      });
      if (res.ok) {
        showToast(approve ? 'رسید شارژ تأیید و مبلغ به کیف پول کاربر اضافه شد!' : 'رسید شارژ رد شد.');
        onChanged();
        if (selectedId) openUserDetail(selectedId);
      } else {
        showToast('خطا در بررسی رسید شارژ کیف پول');
      }
    } finally {
      setBusyDepositId(null);
    }
  }

  const filtered = regularUsers.filter((u) => {
    if (!q.trim()) return true;
    const term = q.trim().toLowerCase();
    return (
      u.fullName.toLowerCase().includes(term) ||
      u.phone.includes(term) ||
      (u.email || '').toLowerCase().includes(term) ||
      (u.partnerCompanyName || '').toLowerCase().includes(term)
    );
  });

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName: newUser.fullName,
          phone: newUser.phone,
          role: newUser.role,
          partnerCompanyName: newUser.partnerCompanyName || undefined,
          password: newUser.password || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'خطا در ایجاد کاربر جدید');
        return;
      }
      showToast(`کاربر «${data.fullName}» با موفقیت اضافه شد.`);
      setNewUser({ fullName: '', phone: '', role: 'CUSTOMER', partnerCompanyName: '', password: '' });
      setShowCreate(false);
      onChanged();
    } finally {
      setCreating(false);
    }
  }

  async function openUserDetail(userId: string) {
    setSelectedId(userId);
    setModalTab('profile');
    setLoadingDetail(true);
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}`, { credentials: 'include' });
      if (!res.ok) {
        showToast('خطا در دریافت اطلاعات کامل کاربر');
        setSelectedId(null);
        return;
      }
      const data = (await res.json()) as AdminUserDetailResponse;
      setDetail(data);
      setProfileForm({
        fullName: data.user.fullName || '',
        email: data.user.email || '',
        partnerCompanyName: data.user.partnerCompanyName || '',
        partnerCreditLimit: String(data.user.partnerCreditLimit || 0),
        role: data.user.role || 'CUSTOMER',
        isPartnerApproved: Boolean(data.user.isPartnerApproved),
        isBlocked: Boolean(data.user.isBlocked),
        telegramChatId: data.user.telegramChatId || '',
      });
    } finally {
      setLoadingDetail(false);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    setSavingProfile(true);
    try {
      const res = await fetch(`${API_BASE}/admin/users/${selectedId}/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...profileForm,
          partnerCreditLimit: Number(profileForm.partnerCreditLimit) || 0,
        }),
      });
      if (res.ok) {
        showToast('اطلاعات شخصی و دسترسی کاربر ذخیره شد.');
        onChanged();
        openUserDetail(selectedId);
      } else {
        showToast('خطا در ذخیره اطلاعات کاربر');
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleWalletAdjust(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    const raw = Math.abs(Number(walletAmount) || 0);
    if (raw <= 0) {
      showToast('مبلغ معتبر به تومان وارد کنید.');
      return;
    }
    setAdjustingWallet(true);
    try {
      const signedAmount = walletDirection === 'CREDIT' ? raw : -raw;
      const res = await fetch(`${API_BASE}/admin/wallet/adjust`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: selectedId,
          txType: 'ADMIN_ADJUSTMENT',
          amountToman: signedAmount,
          reason: walletReason.trim() || (walletDirection === 'CREDIT' ? 'شارژ دستی توسط مدیر' : 'کسر دستی توسط مدیر'),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message[0] : data.message;
        showToast(msg || 'خطا در تغییر موجودی کیف پول');
        return;
      }
      setWalletAmount('');
      setWalletReason('');
      showToast(walletDirection === 'CREDIT' ? 'موجودی کیف پول کاربر افزایش یافت.' : 'مبلغ از کیف پول کاربر کسر شد.');
      onChanged();
      openUserDetail(selectedId);
    } finally {
      setAdjustingWallet(false);
    }
  }

  async function quickUpdateUser(u: AdminUserRow, patch: { isPartnerApproved?: boolean; isBlocked?: boolean }) {
    const nextApproved = patch.isPartnerApproved ?? u.isPartnerApproved;
    const nextRole = u.role === 'ADMIN' ? 'ADMIN' : nextApproved ? 'PARTNER' : 'CUSTOMER';
    const res = await fetch(`${API_BASE}/admin/users/${u.id}/partner`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        role: nextRole,
        isPartnerApproved: nextApproved,
        isBlocked: patch.isBlocked ?? Boolean(u.isBlocked),
      }),
    });
    if (res.ok) {
      showToast(`حساب «${u.fullName}» به‌روزرسانی شد.`);
      onChanged();
    }
  }

  return (
    <div className="space-y-4">
      {pendingDeposits.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 shadow-soft">
          <div>
            <strong className="block text-sm font-black text-amber-900">
              🔔 {pendingDeposits.length.toLocaleString('fa-IR')} درخواست جدید شارژ کارت‌به‌کارت کیف پول در انتظار تأیید رسید!
            </strong>
            <span className="text-[11px] text-amber-800">
              برای مشاهده‌ی اسکرین‌شات رسید، مبلغ و تأیید خودکار شارژ، روی دکمه‌ی روبرو کلیک کنید یا پرونده‌ی خود کاربر را باز نمایید.
            </span>
          </div>
          {onOpenDepositsTab && (
            <button
              type="button"
              onClick={onOpenDepositsTab}
              className="rounded-full bg-amber-600 px-4 py-2 text-xs font-extrabold text-white shadow-soft hover:bg-amber-700"
            >
              مشاهده و تأیید رسیدهای شارژ ←
            </button>
          )}
        </div>
      )}

      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-soft ${cardCls}`}>
        <div>
          <h2 className="text-sm font-black">مدیریت مشتریان، همکاران و کیف پول ({regularUsers.length})</h2>
          <p className="text-[11px] text-ink-muted">
            مشتریان و همکاران فروش — بخش مدیران و نویسندگان به‌صورت جداگانه در منوی «مدیران و سطوح دسترسی» مدیریت می‌شود.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="جستجو با نام، موبایل یا ایمیل..."
            className="w-56 rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink"
          />
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white shadow-soft hover:bg-scania-blueHover"
          >
            {showCreate ? 'بستن فرم' : '+ افزودن کاربر جدید'}
          </button>
        </div>
      </div>

      {showCreate && (
        <form onSubmit={handleCreateUser} className={`rounded-2xl border p-4 shadow-soft space-y-3 ${cardCls}`}>
          <strong className="block text-xs font-black text-scania-navy">ثبت مشتری یا همکار جدید در سیستم</strong>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              required
              value={newUser.fullName}
              onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
              placeholder="نام و نام خانوادگی *"
              className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
            />
            <input
              required
              dir="ltr"
              value={newUser.phone}
              onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              placeholder="0915XXXXXXX *"
              className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'CUSTOMER' | 'PARTNER' })}
              className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
            >
              <option value="CUSTOMER">مشتری عادی</option>
              <option value="PARTNER">همکار / تعمیرگاه</option>
            </select>
            <input
              value={newUser.partnerCompanyName}
              onChange={(e) => setNewUser({ ...newUser, partnerCompanyName: e.target.value })}
              placeholder="نام تعمیرگاه (اختیاری)"
              className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
            />
            <input
              dir="ltr"
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              placeholder="رمز عبور (اختیاری)"
              className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            {creating ? 'در حال ثبت...' : 'ایجاد حساب کاربری'}
          </button>
        </form>
      )}

      <div className={`overflow-x-auto rounded-2xl border p-4 shadow-soft ${cardCls}`}>
        <table className="w-full text-right text-xs">
          <thead>
            <tr className="border-b border-line text-ink-muted">
              <th className="p-2.5">نام و اطلاعات تماس</th>
              <th className="p-2.5">نقش / وضعیت</th>
              <th className="p-2.5">موجودی کیف پول</th>
              <th className="p-2.5">سفارش‌ها</th>
              <th className="p-2.5">امتیاز</th>
              <th className="p-2.5">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((u) => (
              <tr key={u.id}>
                <td className="p-2.5">
                  <strong className="block">{u.fullName}</strong>
                  <span dir="ltr" className="block font-mono text-[11px] text-ink-muted">{u.phone}</span>
                  {u.email && <span dir="ltr" className="block font-mono text-[10px] text-ink-muted">{u.email}</span>}
                </td>
                <td className="p-2.5">
                  <div className="flex flex-wrap gap-1">
                    <span className="rounded-full bg-scania-ice px-2 py-0.5 text-[10px] font-bold text-scania-blue">{u.role}</span>
                    {u.isPartnerApproved && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">همکار فعال</span>
                    )}
                    {u.isBlocked && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-scania-red">مسدود</span>
                    )}
                    {pendingDeposits.filter((d) => d.user.id === u.id).length > 0 && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                        💳 درخواست شارژ ({pendingDeposits.filter((d) => d.user.id === u.id).length})
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-2.5 font-mono font-bold text-emerald-700 tabular-nums">
                  {Number(u.walletBalanceToman ?? 0).toLocaleString('fa-IR')} ت
                </td>
                <td className="p-2.5 font-mono font-bold">{u._count.orders}</td>
                <td className="p-2.5 font-mono">{u.loyaltyPoints}</td>
                <td className="p-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => openUserDetail(u.id)}
                      className="rounded-lg bg-scania-blue px-3 py-1 text-[11px] font-extrabold text-white hover:bg-scania-blueHover"
                    >
                      پروفایل، سفارش‌ها و کیف پول
                    </button>
                    {u.role !== 'ADMIN' && (
                      <button
                        type="button"
                        onClick={() => quickUpdateUser(u, { isBlocked: !u.isBlocked })}
                        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-scania-red hover:bg-scania-red hover:text-white"
                      >
                        {u.isBlocked ? 'رفع مسدودی' : 'مسدود'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Full User Profile + Orders + Wallet Modal */}
      {selectedId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-hero border border-line bg-white text-ink shadow-float">
            <div className="flex items-center justify-between border-b border-line bg-scania-deep px-5 py-4 text-white">
              <div>
                <h3 className="text-base font-black">
                  {detail ? `پرونده‌ی کامل کاربر: ${detail.user.fullName}` : 'در حال بارگذاری اطلاعات کاربر...'}
                </h3>
                {detail && (
                  <span dir="ltr" className="font-mono text-xs text-blue-200">
                    {detail.user.phone} · عضویت: {detail.user.createdAt ? new Date(detail.user.createdAt).toLocaleDateString('fa-IR') : '—'}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setDetail(null);
                }}
                className="rounded-lg bg-white/15 px-3 py-1 text-xs font-black text-white hover:bg-white/25"
              >
                بستن ✕
              </button>
            </div>

            {loadingDetail || !detail ? (
              <div className="p-10 text-center text-xs text-ink-muted">در حال دریافت پروفایل، سفارش‌ها و کیف پول...</div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2 border-b border-line bg-surface-canvas px-5 py-2.5">
                  {[
                    { id: 'profile', label: 'اطلاعات شخصی و آدرس‌ها' },
                    { id: 'orders', label: `سفارش‌ها (${detail.orders.length})` },
                    {
                      id: 'wallet',
                      label: `کیف پول (${Number(detail.walletBalanceToman).toLocaleString('fa-IR')} ت)`,
                    },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setModalTab(t.id as typeof modalTab)}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                        modalTab === t.id ? 'bg-scania-blue text-white' : 'bg-white text-scania-navy border border-line'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                  {/* TAB A: PERSONAL INFO & ADDRESSES */}
                  {modalTab === 'profile' && (
                    <div className="space-y-5">
                      <form onSubmit={saveProfile} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-ink-soft">نام و نام خانوادگی</label>
                          <input value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} className="w-full rounded-xl border border-line px-3 py-2 text-xs" />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-ink-soft">ایمیل</label>
                          <input dir="ltr" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} className="w-full rounded-xl border border-line px-3 py-2 font-mono text-xs" />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-ink-soft">سقف اعتبار همکاری (تومان)</label>
                          <input dir="ltr" type="number" min={0} value={profileForm.partnerCreditLimit} onChange={(e) => setProfileForm({ ...profileForm, partnerCreditLimit: e.target.value })} className="w-full rounded-xl border border-line px-3 py-2 font-mono text-xs" />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-ink-soft">نام تعمیرگاه / فروشگاه (همکار)</label>
                          <input value={profileForm.partnerCompanyName} onChange={(e) => setProfileForm({ ...profileForm, partnerCompanyName: e.target.value })} className="w-full rounded-xl border border-line px-3 py-2 text-xs" />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-ink-soft">نقش کاربری</label>
                          <select value={profileForm.role} onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })} className="w-full rounded-xl border border-line px-3 py-2 text-xs">
                            <option value="CUSTOMER">مشتری عادی (CUSTOMER)</option>
                            <option value="PARTNER">همکار / تعمیرگاه (PARTNER)</option>
                            <option value="STAFF">کارشناس پشتیبان (STAFF)</option>
                            <option value="ADMIN">مدیر ارشد (ADMIN)</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-ink-soft">شناسه چت تلگرام (Chat ID)</label>
                          <input dir="ltr" value={profileForm.telegramChatId} onChange={(e) => setProfileForm({ ...profileForm, telegramChatId: e.target.value })} placeholder="اختیاری" className="w-full rounded-xl border border-line px-3 py-2 font-mono text-xs" />
                        </div>
                        <div className="flex flex-wrap items-center gap-5 sm:col-span-2 pt-1 text-xs font-bold">
                          <label className="inline-flex items-center gap-1.5">
                            <input type="checkbox" checked={profileForm.isPartnerApproved} onChange={(e) => setProfileForm({ ...profileForm, isPartnerApproved: e.target.checked })} />
                            تعرفه‌ی همکار تأیید شده
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-scania-red">
                            <input type="checkbox" checked={profileForm.isBlocked} onChange={(e) => setProfileForm({ ...profileForm, isBlocked: e.target.checked })} />
                            مسدودسازی حساب کاربر
                          </label>
                        </div>
                        <div className="sm:col-span-2">
                          <button type="submit" disabled={savingProfile} className="rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white hover:bg-scania-blueHover">
                            {savingProfile ? 'در حال ذخیره...' : 'ذخیره اطلاعات شخصی کاربر'}
                          </button>
                        </div>
                      </form>

                      {detail.user.addresses.length > 0 && (
                        <div className="rounded-xl border border-line bg-surface-canvas p-4 space-y-2">
                          <strong className="block text-xs font-black text-scania-navy">نشانی‌های ثبت‌شده‌ی کاربر</strong>
                          {detail.user.addresses.map((a) => (
                            <div key={a.id} className="rounded-lg bg-white p-2.5 text-xs">
                              <strong>{a.recipientName}</strong> ({a.recipientPhone}) — {a.province}، {a.city} — {a.fullAddress}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB B: USER ORDER HISTORY */}
                  {modalTab === 'orders' && (
                    <div className="space-y-3">
                      {detail.orders.length === 0 ? (
                        <p className="py-8 text-center text-xs text-ink-muted">این کاربر هنوز سفارشی ثبت نکرده است.</p>
                      ) : (
                        detail.orders.map((o) => {
                          const receiptUrl = o.payments?.[0]?.receiptImageUrl;
                          return (
                            <div key={o.id} className="rounded-xl border border-line bg-surface-canvas p-4 text-xs space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <strong className="font-mono text-sm text-scania-blue">{o.orderNumber}</strong>
                                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-scania-navy border border-line">
                                    {o.status}
                                  </span>
                                  <span className="text-[11px] text-ink-muted">{o.paymentMethod}</span>
                                </div>
                                <strong className="font-mono text-scania-navy">
                                  {(Number(o.subtotalToman) - Number(o.discountToman)).toLocaleString('fa-IR')} تومان
                                </strong>
                              </div>
                              <div className="text-ink-soft">
                                {o.items.map((i) => `${i.titleFa} (${i.partNumber}) ×${i.quantity}`).join(' · ')}
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                                <span>تاریخ: {new Date(o.createdAt).toLocaleString('fa-IR')}</span>
                                {o.trackingCode && <span className="font-mono">بارنامه: {o.trackingCode}</span>}
                                {receiptUrl && (
                                  <a href={receiptUrl} target="_blank" rel="noreferrer" className="font-bold text-scania-blue hover:underline">
                                    مشاهده‌ی تصویر رسید پرداخت ↗
                                  </a>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {/* TAB C: USER WALLET & LEDGER */}
                  {modalTab === 'wallet' && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                          <span className="text-xs font-bold text-emerald-700">موجودی فعلی کیف پول کاربر</span>
                          <strong className="mt-1 block font-mono text-2xl font-black text-emerald-800">
                            {Number(detail.walletBalanceToman).toLocaleString('fa-IR')} تومان
                          </strong>
                          <span className="mt-0.5 block font-mono text-[11px] font-bold text-emerald-700/90">
                            معادل {(Number(detail.walletBalanceToman) * 10).toLocaleString('fa-IR')} ریال
                          </span>
                        </div>
                        <div className="rounded-2xl border border-blue-200 bg-scania-ice p-4">
                          <span className="text-xs font-bold text-scania-blue">امتیاز باشگاه مشتریان</span>
                          <strong className="mt-1 block font-mono text-2xl font-black text-scania-navy">
                            {detail.user.loyaltyPoints} امتیاز
                          </strong>
                        </div>
                      </div>

                      {/* Pending / Recent Card-to-Card Deposit Requests for This Specific Customer */}
                      {walletDeposits.filter((d) => d.user.id === detail.user.id).length > 0 && (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2.5">
                          <strong className="block text-xs font-black text-amber-900">
                            درخواست‌های شارژ کارت‌به‌کارت این کاربر ({walletDeposits.filter((d) => d.user.id === detail.user.id).length})
                          </strong>
                          <div className="space-y-2">
                            {walletDeposits
                              .filter((d) => d.user.id === detail.user.id)
                              .map((d) => (
                                <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white p-3 text-xs">
                                  <div className="flex items-center gap-3">
                                    {d.receiptImageUrl && (
                                      <a href={d.receiptImageUrl} target="_blank" rel="noreferrer" className="shrink-0">
                                        <img
                                          src={d.receiptImageUrl}
                                          alt="رسید شارژ"
                                          className="h-14 w-14 rounded-lg border border-blue-200 object-cover"
                                        />
                                      </a>
                                    )}
                                    <div>
                                      <strong className="font-mono text-scania-navy">
                                        {Number(d.amountToman).toLocaleString('fa-IR')} تومان{' '}
                                        <span className="text-[10px] text-ink-muted">
                                          ({(Number(d.amountToman) * 10).toLocaleString('fa-IR')} ریال)
                                        </span>
                                      </strong>
                                      <div className="text-[11px] text-ink-muted">
                                        کارت/پیگیری: <span dir="ltr" className="font-mono font-bold">{d.refId || '—'}</span> ·{' '}
                                        {d.status === 'VERIFIED' ? '✅ تأییدشده' : d.status === 'FAILED' ? '❌ ردشده' : '⏳ در انتظار تأیید'}
                                      </div>
                                    </div>
                                  </div>
                                  {d.status === 'INITIATED' && (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={busyDepositId === d.id}
                                        onClick={() => quickReviewDeposit(d.id, true)}
                                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                                      >
                                        تأیید و شارژ ✓
                                      </button>
                                      <button
                                        type="button"
                                        disabled={busyDepositId === d.id}
                                        onClick={() => quickReviewDeposit(d.id, false)}
                                        className="rounded-lg bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-scania-red hover:bg-scania-red hover:text-white"
                                      >
                                        رد ✕
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ))}
                          </div>
                        </div>
                      )}

                      <form onSubmit={handleWalletAdjust} className="rounded-2xl border border-line bg-surface-canvas p-4 space-y-3">
                        <strong className="block text-xs font-black text-scania-navy">شارژ یا کسر دستی کیف پول کاربر (ثبت در دفترکل امن)</strong>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                          <select value={walletDirection} onChange={(e) => setWalletDirection(e.target.value as 'CREDIT' | 'DEBIT')} className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold">
                            <option value="CREDIT">+ افزایش موجودی (شارژ)</option>
                            <option value="DEBIT">− کسر موجودی (برداشت)</option>
                          </select>
                          <input
                            required
                            type="number"
                            min={1000}
                            value={walletAmount}
                            onChange={(e) => setWalletAmount(e.target.value)}
                            placeholder="مبلغ (تومان)"
                            className="rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs"
                          />
                          <input
                            required
                            value={walletReason}
                            onChange={(e) => setWalletReason(e.target.value)}
                            placeholder="بابت / دلیل تراکنش (مثلاً پورسانت همکاری)"
                            className="rounded-xl border border-line bg-white px-3 py-2 text-xs sm:col-span-2"
                          />
                        </div>
                        {Number(walletAmount) > 0 && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-scania-navy tabular-nums">
                            <span>مبلغ به تومان: {Math.abs(Number(walletAmount)).toLocaleString('fa-IR')} تومان</span>
                            <span>معادل به ریال: {(Math.abs(Number(walletAmount)) * 10).toLocaleString('fa-IR')} ریال</span>
                          </div>
                        )}
                        <button type="submit" disabled={adjustingWallet} className="rounded-full bg-scania-blue px-5 py-2 text-xs font-extrabold text-white">
                          {adjustingWallet ? 'در حال ثبت...' : 'اعمال در کیف پول کاربر'}
                        </button>
                      </form>

                      <div className="space-y-2">
                        <strong className="block text-xs font-black text-scania-navy">گردش حساب کیف پول ({detail.walletLedger.length})</strong>
                        {detail.walletLedger.length === 0 ? (
                          <p className="py-4 text-center text-xs text-ink-muted">هنوز تراکنشی در کیف پول این کاربر ثبت نشده است.</p>
                        ) : (
                          <div className="divide-y divide-line rounded-xl border border-line text-xs">
                            {detail.walletLedger.map((tx) => {
                              const pos = Number(tx.amountToman) >= 0;
                              return (
                                <div key={tx.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                                  <div>
                                    <strong className="block text-scania-navy">{tx.reason}</strong>
                                    <span className="font-mono text-[10px] text-ink-muted">
                                      {tx.txType} · {new Date(tx.createdAt).toLocaleString('fa-IR')}
                                    </span>
                                  </div>
                                  <div className="text-left font-mono">
                                    <strong className={pos ? 'text-emerald-700' : 'text-scania-red'}>
                                      {pos ? '+' : ''}
                                      {Number(tx.amountToman).toLocaleString('fa-IR')} ت
                                    </strong>
                                    <span className="block text-[10px] text-ink-muted">
                                      مانده: {Number(tx.balanceAfterToman).toLocaleString('fa-IR')} ت
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminStaffManager({
  users,
  currentAdminId,
  cardCls,
  onChanged,
  showToast,
}: {
  users: AdminUserRow[];
  currentAdminId?: string;
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}) {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    password: '',
    accessPreset: 'WRITER' as 'SUPER_ADMIN' | 'OPERATIONS_ADMIN' | 'WRITER',
  });
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { preset: 'SUPER_ADMIN' | 'OPERATIONS_ADMIN' | 'WRITER'; password: string }>>({});

  const staffUsers = users.filter((u) => u.role === 'ADMIN' || u.role === 'STAFF');

  function getPreset(u: AdminUserRow): 'SUPER_ADMIN' | 'OPERATIONS_ADMIN' | 'WRITER' {
    if (u.role === 'ADMIN' || u.staffLevel === 'SUPER_ADMIN') return 'SUPER_ADMIN';
    if (u.staffLevel === 'WRITER') return 'WRITER';
    return 'OPERATIONS_ADMIN';
  }

  async function handleCreateStaff(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const role = form.accessPreset === 'SUPER_ADMIN' ? 'ADMIN' : 'STAFF';
      const staffLevel = form.accessPreset === 'SUPER_ADMIN' ? null : form.accessPreset;
      const res = await fetch(`${API_BASE}/admin/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName: form.fullName,
          phone: form.phone,
          password: form.password,
          role,
          staffLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'خطا در ایجاد مدیر/نویسنده');
        return;
      }
      showToast(`حساب «${data.fullName}» با سطح دسترسی انتخابی ایجاد شد.`);
      setForm({ fullName: '', phone: '', password: '', accessPreset: 'WRITER' });
      onChanged();
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdateStaff(u: AdminUserRow) {
    const d = drafts[u.id] || { preset: getPreset(u), password: '' };
    setBusyId(u.id);
    try {
      const role = d.preset === 'SUPER_ADMIN' ? 'ADMIN' : 'STAFF';
      const staffLevel = d.preset === 'SUPER_ADMIN' ? null : d.preset;
      const res = await fetch(`${API_BASE}/admin/users/${u.id}/staff-level`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          role,
          staffLevel,
          password: d.password.trim() || undefined,
        }),
      });
      if (res.ok) {
        showToast(`سطح دسترسی «${u.fullName}» با موفقیت ذخیره شد.`);
        setDrafts((prev) => ({ ...prev, [u.id]: { ...d, password: '' } }));
        onChanged();
      } else {
        showToast('خطا در تغییر سطح دسترسی');
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDemoteToCustomer(u: AdminUserRow) {
    setBusyId(u.id);
    try {
      const res = await fetch(`${API_BASE}/admin/users/${u.id}/staff-level`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role: 'CUSTOMER', staffLevel: null }),
      });
      if (res.ok) {
        showToast(`دسترسی مدیریتی «${u.fullName}» لغو و به مشتری عادی تبدیل شد.`);
        onChanged();
      }
    } finally {
      setBusyId(null);
    }
  }

  const inputCls = 'w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-scania-blue';

  return (
    <div className="space-y-5">
      {/* Create New Admin / Operations Admin / Blog Writer */}
      <form onSubmit={handleCreateStaff} className={`rounded-hero border p-5 shadow-soft space-y-4 ${cardCls}`}>
        <div>
          <h2 className="text-sm font-black">تعریف مدیر، ادمین عملیاتی یا نویسنده وبلاگ جدید</h2>
          <p className="mt-0.5 text-[11px] text-ink-muted">
            دسترسی هر شخص را دقیق مشخص کنید: «نویسنده وبلاگ» فقط به بخش مقالات دسترسی دارد؛ «ادمین عملیاتی» به کل پنل به‌جز گزارش ممیزی (AuditLog) و مدیریت مدیران دسترسی دارد.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">نام و نام خانوادگی *</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="مثلاً: سارا محمدی (نویسنده)"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">شماره موبایل ورود *</label>
            <input
              required
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="0915XXXXXXX"
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">رمز عبور ورود (حداقل ۶ کاراکتر) *</label>
            <input
              required
              minLength={6}
              dir="ltr"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="حداقل ۶ کاراکتر"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">سطح دسترسی *</label>
            <select
              value={form.accessPreset}
              onChange={(e) =>
                setForm({ ...form, accessPreset: e.target.value as 'SUPER_ADMIN' | 'OPERATIONS_ADMIN' | 'WRITER' })
              }
              className={inputCls}
            >
              <option value="WRITER">✍️ نویسنده وبلاگ (فقط مقالات و وبلاگ)</option>
              <option value="OPERATIONS_ADMIN">🛡️ ادمین عملیاتی (کل پنل به‌جز ممیزی و مدیران)</option>
              <option value="SUPER_ADMIN">👑 مدیر ارشد (دسترسی کامل + ممیزی امنیتی)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white shadow-soft hover:bg-scania-blueHover"
        >
          {creating ? 'در حال ایجاد حساب...' : '+ ایجاد مدیر / نویسنده جدید'}
        </button>
      </form>

      {/* Active Admins & Writers Directory */}
      <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <h3 className="mb-4 text-sm font-black">فهرست مدیران و نویسندگان فعال ({staffUsers.length})</h3>
        <div className="divide-y divide-line text-xs">
          {staffUsers.map((u) => {
            const preset = getPreset(u);
            const draft = drafts[u.id] || { preset, password: '' };
            const isSelf = currentAdminId === u.id;

            return (
              <div key={u.id} className="flex flex-col justify-between gap-3 py-4 lg:flex-row lg:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm">{u.fullName}</strong>
                    {isSelf && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        شما (مدیر فعلی)
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        preset === 'SUPER_ADMIN'
                          ? 'bg-scania-navy text-white'
                          : preset === 'OPERATIONS_ADMIN'
                            ? 'bg-blue-100 text-scania-blue'
                            : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {preset === 'SUPER_ADMIN'
                        ? '👑 مدیر ارشد (کامل + AuditLog)'
                        : preset === 'OPERATIONS_ADMIN'
                          ? '🛡️ ادمین عملیاتی (بدون ممیزی)'
                          : '✍️ نویسنده وبلاگ (فقط وبلاگ)'}
                    </span>
                  </div>
                  <div dir="ltr" className="font-mono text-[11px] text-ink-muted">
                    {u.phone}
                  </div>
                </div>

                {!isSelf && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={draft.preset}
                      onChange={(e) =>
                        setDrafts({
                          ...drafts,
                          [u.id]: {
                            ...draft,
                            preset: e.target.value as 'SUPER_ADMIN' | 'OPERATIONS_ADMIN' | 'WRITER',
                          },
                        })
                      }
                      className="rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-bold text-ink"
                    >
                      <option value="WRITER">نویسنده وبلاگ</option>
                      <option value="OPERATIONS_ADMIN">ادمین عملیاتی (بدون لاگ)</option>
                      <option value="SUPER_ADMIN">مدیر ارشد</option>
                    </select>
                    <input
                      dir="ltr"
                      type="password"
                      value={draft.password}
                      onChange={(e) => setDrafts({ ...drafts, [u.id]: { ...draft, password: e.target.value } })}
                      placeholder="رمز جدید (اختیاری)"
                      className="w-36 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs text-ink"
                    />
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleUpdateStaff(u)}
                      className="rounded-xl bg-scania-blue px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-scania-blueHover"
                    >
                      ذخیره
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleDemoteToCustomer(u)}
                      className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-scania-red hover:bg-scania-red hover:text-white"
                    >
                      لغو دسترسی
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function AdminWithdrawalsManager({
  withdrawals,
  walletDeposits = [],
  cardCls,
  onChanged,
  showToast,
}: {
  withdrawals: AdminWithdrawalRow[];
  walletDeposits?: AdminWalletDepositRow[];
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  async function reviewDeposit(depositId: string, approve: boolean) {
    setBusyId(depositId);
    try {
      const res = await fetch(`${API_BASE}/admin/wallet/deposits/${depositId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ approve, adminNote: notes[depositId] || undefined }),
      });
      if (res.ok) {
        showToast(approve ? 'رسید شارژ تأیید و مبلغ به کیف پول کاربر اضافه شد!' : 'رسید شارژ کیف پول رد شد.');
        onChanged();
      } else {
        showToast('خطا در بررسی رسید شارژ کیف پول');
      }
    } finally {
      setBusyId(null);
    }
  }

  async function review(id: string, status: 'PAID' | 'REJECTED') {
    const res = await fetch(`${API_BASE}/admin/wallet/withdrawals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        status,
        bankTrackingCode: status === 'PAID' ? `BNK-${Date.now().toString().slice(-6)}` : undefined,
      }),
    });
    if (res.ok) {
      showToast(status === 'PAID' ? 'برداشت به‌عنوان واریزشده ثبت شد.' : 'برداشت رد و مبلغ به کیف پول بازگشت.');
      onChanged();
    }
  }

  const pendingDepositsCount = walletDeposits.filter((d) => d.status === 'INITIATED').length;

  return (
    <div className="space-y-6">
      {/* 1. Customer Card-to-Card Wallet Top-Up Requests (FRONT & CENTER!) */}
      <div className={`rounded-2xl border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black">💳 درخواست‌های شارژ کیف پول (کارت‌به‌کارت) ({walletDeposits.length})</h2>
            <p className="text-[11px] text-ink-muted">
              پس از بررسی تصویر رسید و ۴ رقم آخر کارت مشتری، با زدن «تأیید و شارژ کیف پول» موجودی کاربر به‌صورت خودکار افزایش می‌یابد.
            </p>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-800">
            در انتظار بررسی: {pendingDepositsCount}
          </span>
        </div>

        {walletDeposits.length === 0 ? (
          <p className="py-6 text-center text-xs text-ink-muted">هنوز درخواست شارژ کارت‌به‌کارت کیف پول ثبت نشده است.</p>
        ) : (
          <div className="divide-y divide-line text-xs">
            {walletDeposits.map((d) => (
              <div key={d.id} className="flex flex-col justify-between gap-4 py-4 lg:flex-row lg:items-center">
                <div className="flex items-start gap-3">
                  {d.receiptImageUrl ? (
                    <a href={d.receiptImageUrl} target="_blank" rel="noreferrer" className="group relative shrink-0">
                      <img
                        src={d.receiptImageUrl}
                        alt="رسید شارژ کیف پول"
                        className="h-20 w-20 rounded-xl border-2 border-emerald-200 object-cover shadow-soft transition group-hover:scale-105"
                      />
                      <span className="absolute bottom-1 left-1 rounded bg-scania-deep/85 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        بزرگ‌نمایی
                      </span>
                    </a>
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-dashed border-line bg-surface-canvas text-center text-[10px] text-ink-muted">
                      بدون تصویر
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm">{d.user.fullName}</strong>
                      <a href={`tel:${d.user.phone}`} dir="ltr" className="font-mono text-scania-blue hover:underline">
                        {d.user.phone}
                      </a>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          d.status === 'VERIFIED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : d.status === 'FAILED'
                              ? 'bg-red-100 text-scania-red'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {d.status === 'VERIFIED'
                          ? 'تأیید و شارژ شد'
                          : d.status === 'FAILED'
                            ? 'رد شد'
                            : 'در انتظار تأیید'}
                      </span>
                    </div>
                    <div className="font-bold text-scania-navy tabular-nums">
                      مبلغ: {Number(d.amountToman).toLocaleString('fa-IR')} تومان{' '}
                      <span className="text-[11px] text-ink-muted">
                        (معادل {(Number(d.amountToman) * 10).toLocaleString('fa-IR')} ریال)
                      </span>
                    </div>
                    <div className="text-[11px] text-ink-muted">
                      ۴ رقم آخر کارت / کد پیگیری: <strong dir="ltr" className="font-mono">{d.refId || '—'}</strong> ·{' '}
                      {new Date(d.createdAt).toLocaleString('fa-IR')}
                    </div>
                  </div>
                </div>

                {d.status === 'INITIATED' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={notes[d.id] || ''}
                      onChange={(e) => setNotes({ ...notes, [d.id]: e.target.value })}
                      placeholder="یادداشت مدیر (اختیاری)..."
                      className="w-44 rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink"
                    />
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() => reviewDeposit(d.id, true)}
                      className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      تأیید و شارژ کیف پول ✓
                    </button>
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() => reviewDeposit(d.id, false)}
                      className="rounded-xl bg-red-50 px-3.5 py-1.5 text-xs font-extrabold text-scania-red hover:bg-scania-red hover:text-white disabled:opacity-50"
                    >
                      رد رسید ✕
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Customer Withdrawal Requests (IBAN) */}
      <div className={`rounded-2xl border p-5 shadow-soft ${cardCls}`}>
        <h2 className="mb-4 text-sm font-black">💸 درخواست‌های برداشت کیف پول (شبا) ({withdrawals.length})</h2>
        {withdrawals.length === 0 ? (
          <p className="py-6 text-center text-xs text-ink-muted">درخواست برداشتی ثبت نشده است.</p>
        ) : (
          <div className="divide-y divide-line text-xs">
            {withdrawals.map((w) => (
              <div key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div>
                  <strong>{w.accountHolder}</strong> —{' '}
                  <strong className="font-mono text-scania-blue">{Number(w.amountToman).toLocaleString('fa-IR')} تومان</strong>{' '}
                  <span className="text-[11px] text-ink-muted">
                    ({(Number(w.amountToman) * 10).toLocaleString('fa-IR')} ریال)
                  </span>
                  <div dir="ltr" className="mt-0.5 font-mono text-[11px] text-ink-muted">{w.iban}</div>
                  <div className="text-[11px] text-ink-muted">{w.user.fullName} ({w.user.phone})</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-scania-ice px-2.5 py-0.5 text-[10px] font-bold text-scania-blue">{w.status}</span>
                  {w.status === 'PENDING' && (
                    <>
                      <button type="button" onClick={() => review(w.id, 'PAID')} className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white">تایید واریز</button>
                      <button type="button" onClick={() => review(w.id, 'REJECTED')} className="rounded-lg bg-scania-red px-3 py-1 font-bold text-white">رد و بازگشت وجه</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminAuditLogsViewer({
  logs,
  cardCls,
}: {
  logs: AdminAuditLogRow[];
  cardCls: string;
}) {
  return (
    <div className={`rounded-2xl border p-5 shadow-soft ${cardCls}`}>
      <h2 className="mb-4 text-sm font-black">گزارش ممیزی و امنیت سیستم (AuditLog)</h2>
      {logs.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-muted">هنوز رویدادی ثبت نشده است.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-line text-ink-muted">
                <th className="p-2.5">عملیات</th>
                <th className="p-2.5">بخش / موجودیت</th>
                <th className="p-2.5">انجام‌دهنده</th>
                <th className="p-2.5">زمان ثبت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="p-2.5">
                    <span className="rounded-md bg-scania-ice px-2 py-0.5 font-mono text-[10px] font-bold text-scania-blue">
                      {l.action}
                    </span>
                  </td>
                  <td className="p-2.5 font-mono text-[11px]">{l.entityType}</td>
                  <td className="p-2.5">{l.actor ? `${l.actor.fullName} (${l.actor.phone})` : 'سیستم خودکار'}</td>
                  <td dir="ltr" className="p-2.5 font-mono text-[11px] text-ink-muted">
                    {new Date(l.createdAt).toLocaleString('fa-IR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
