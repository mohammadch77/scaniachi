'use client';

import React, { useEffect, useState } from 'react';
import { API_BASE } from '@/lib/api/client';
import type { SiteSettingsMap } from '@/lib/site-settings';
import type { AdminUserRow } from './AdminUsersFinanceAuditSection';

export interface AdminCoopApp {
  id: string;
  fullName: string;
  phone: string;
  companyName?: string | null;
  city?: string | null;
  activityType?: string | null;
  description?: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminNote?: string | null;
  createdAt: string;
}

interface Props {
  apps: AdminCoopApp[];
  users: AdminUserRow[];
  cooperationCard: SiteSettingsMap['cooperationCard'];
  cooperationPage: SiteSettingsMap['cooperationPage'];
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}

type CoopSubTab = 'applications' | 'partners' | 'settings';

export function CooperationManager({
  apps,
  users,
  cooperationCard,
  cooperationPage,
  cardCls,
  onChanged,
  showToast,
}: Props) {
  const [subTab, setSubTab] = useState<CoopSubTab>('applications');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [cardForm, setCardForm] = useState(cooperationCard);
  const [pageForm, setPageForm] = useState(cooperationPage);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    setCardForm(cooperationCard);
    setPageForm(cooperationPage);
  }, [cooperationCard, cooperationPage]);

  const partners = users.filter((u) => u.isPartnerApproved || u.role === 'PARTNER');
  const pendingCount = apps.filter((a) => a.status === 'PENDING').length;
  const approvedCount = apps.filter((a) => a.status === 'APPROVED').length;

  const filteredApps = apps.filter((a) => (statusFilter === 'ALL' ? true : a.status === statusFilter));

  async function review(id: string, status: 'APPROVED' | 'REJECTED') {
    const res = await fetch(`${API_BASE}/admin/cooperation/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status, adminNote: notes[id] || undefined }),
    });
    if (res.ok) {
      showToast(status === 'APPROVED' ? 'درخواست همکاری تأیید و حساب همکار فعال شد.' : 'درخواست همکاری رد شد.');
      onChanged();
    } else {
      showToast('خطا در بررسی درخواست همکاری');
    }
  }

  async function togglePartner(u: AdminUserRow) {
    const nextApproved = !u.isPartnerApproved;
    const nextRole = u.role === 'ADMIN' ? 'ADMIN' : nextApproved ? 'PARTNER' : 'CUSTOMER';
    const res = await fetch(`${API_BASE}/admin/users/${u.id}/partner`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        role: nextRole,
        isPartnerApproved: nextApproved,
        isBlocked: Boolean(u.isBlocked),
      }),
    });
    if (res.ok) {
      showToast(nextApproved ? `همکاری «${u.fullName}» فعال شد.` : `همکاری «${u.fullName}» لغو شد.`);
      onChanged();
    }
  }

  async function saveSetting(key: 'cooperationCard' | 'cooperationPage', value: unknown) {
    setSavingKey(key);
    try {
      const res = await fetch(`${API_BASE}/admin/settings/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ value }),
      });
      if (res.ok) {
        showToast('تنظیمات ماژول همکاری در فروش ذخیره و منتشر شد.');
        onChanged();
      } else {
        showToast('خطا در ذخیره تنظیمات همکاری');
      }
    } finally {
      setSavingKey(null);
    }
  }

  const inputCls = 'w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-scania-blue';
  const labelCls = 'mb-1 block text-[11px] font-bold text-ink-soft';

  return (
    <div className="space-y-5">
      {/* Standalone Module KPI Header */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className={`rounded-2xl border p-4 shadow-soft ${cardCls}`}>
          <span className="text-[11px] font-bold text-ink-muted">درخواست‌های در انتظار بررسی</span>
          <strong className="mt-1 block font-mono text-2xl font-black text-amber-600">{pendingCount}</strong>
        </div>
        <div className={`rounded-2xl border p-4 shadow-soft ${cardCls}`}>
          <span className="text-[11px] font-bold text-ink-muted">همکاران و تعمیرگاه‌های فعال</span>
          <strong className="mt-1 block font-mono text-2xl font-black text-emerald-700">{partners.length}</strong>
        </div>
        <div className={`rounded-2xl border p-4 shadow-soft ${cardCls}`}>
          <span className="text-[11px] font-bold text-ink-muted">کل فرم‌های تأییدشده</span>
          <strong className="mt-1 block font-mono text-2xl font-black text-scania-blue">{approvedCount}</strong>
        </div>
      </div>

      {/* Dedicated Module Sub-Tabs */}
      <div className={`flex flex-wrap gap-2 rounded-2xl border p-2.5 shadow-soft ${cardCls}`}>
        {[
          { id: 'applications', label: `درخواست‌های همکاری (${apps.length})` },
          { id: 'partners', label: `همکاران فعال (${partners.length})` },
          { id: 'settings', label: 'تنظیمات صفحه، قوانین و کارت همکاری' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as CoopSubTab)}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              subTab === t.id
                ? 'bg-scania-blue text-white shadow-soft'
                : 'bg-surface-canvas text-scania-navy hover:bg-scania-ice hover:text-scania-blue'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: APPLICATIONS */}
      {subTab === 'applications' && (
        <div className={`rounded-hero border p-5 shadow-soft space-y-4 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-black">فرم‌های درخواست همکاری در فروش</h2>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  { id: 'ALL', label: `همه (${apps.length})` },
                  { id: 'PENDING', label: `در انتظار (${pendingCount})` },
                  { id: 'APPROVED', label: `تأییدشده (${approvedCount})` },
                  { id: 'REJECTED', label: 'ردشده' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-full px-3 py-1 font-bold ${
                    statusFilter === f.id ? 'bg-scania-blue text-white' : 'bg-surface-canvas text-ink-soft'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <p className="py-8 text-center text-xs text-ink-muted">درخواستی در این وضعیت ثبت نشده است.</p>
          ) : (
            <div className="divide-y divide-line text-xs">
              {filteredApps.map((a) => (
                <div key={a.id} className="flex flex-col justify-between gap-3 py-4 lg:flex-row lg:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm">{a.fullName}</strong>
                      <a href={`tel:${a.phone}`} dir="ltr" className="font-mono font-bold text-scania-blue hover:underline">
                        {a.phone}
                      </a>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          a.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : a.status === 'REJECTED'
                              ? 'bg-red-100 text-scania-red'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {a.status === 'APPROVED' ? 'تأییدشده' : a.status === 'REJECTED' ? 'ردشده' : 'در انتظار بررسی'}
                      </span>
                    </div>
                    <div className="text-ink-muted">
                      تعمیرگاه/مجموعه: {a.companyName || '—'} · شهر: {a.city || '—'} · فعالیت: {a.activityType || '—'}
                    </div>
                    {a.description && <p className="text-ink-soft">{a.description}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={notes[a.id] ?? a.adminNote ?? ''}
                      onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })}
                      placeholder="یادداشت مدیر (اختیاری)..."
                      className="w-44 rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink"
                    />
                    <button
                      type="button"
                      onClick={() => review(a.id, 'APPROVED')}
                      className="rounded-xl bg-emerald-600 px-3.5 py-1.5 font-extrabold text-white hover:bg-emerald-700"
                    >
                      تأیید همکار ✓
                    </button>
                    <button
                      type="button"
                      onClick={() => review(a.id, 'REJECTED')}
                      className="rounded-xl bg-red-50 px-3.5 py-1.5 font-extrabold text-scania-red hover:bg-scania-red hover:text-white"
                    >
                      رد ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACTIVE PARTNERS DIRECTORY */}
      {subTab === 'partners' && (
        <div className={`overflow-x-auto rounded-hero border p-5 shadow-soft ${cardCls}`}>
          <h2 className="mb-4 text-sm font-black">فهرست همکاران و تعمیرگاه‌های تأییدشده ({partners.length})</h2>
          {partners.length === 0 ? (
            <p className="py-6 text-center text-xs text-ink-muted">هنوز همکار فعالی ثبت نشده است.</p>
          ) : (
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="p-2.5">نام و موبایل</th>
                  <th className="p-2.5">نام مجموعه / تعمیرگاه</th>
                  <th className="p-2.5">موجودی کیف پول</th>
                  <th className="p-2.5">سفارش‌ها</th>
                  <th className="p-2.5">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {partners.map((u) => (
                  <tr key={u.id}>
                    <td className="p-2.5">
                      <strong className="block">{u.fullName}</strong>
                      <span dir="ltr" className="font-mono text-[11px] text-ink-muted">{u.phone}</span>
                    </td>
                    <td className="p-2.5">{u.partnerCompanyName || '—'}</td>
                    <td className="p-2.5 font-mono font-bold text-emerald-700">
                      {Number(u.walletBalanceToman ?? 0).toLocaleString('fa-IR')} ت
                    </td>
                    <td className="p-2.5 font-mono">{u._count.orders}</td>
                    <td className="p-2.5">
                      {u.role !== 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => togglePartner(u)}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-bold text-scania-red hover:bg-scania-red hover:text-white"
                        >
                          {u.isPartnerApproved ? 'لغو وضعیت همکار' : 'فعال‌سازی مجدد'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 3: COOPERATION CARD & PAGE SETTINGS */}
      {subTab === 'settings' && (
        <div className="space-y-5">
          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black">تنظیمات کارت همکاری در فروش در صفحه‌ی اصلی</h2>
              <button
                type="button"
                disabled={savingKey === 'cooperationCard'}
                onClick={() => saveSetting('cooperationCard', cardForm)}
                className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
              >
                {savingKey === 'cooperationCard' ? 'در حال ذخیره...' : 'ذخیره کارت همکاری'}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>برچسب بالا (فارسی)</label>
                <input value={cardForm.badgeFa} onChange={(e) => setCardForm({ ...cardForm, badgeFa: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Badge (English)</label>
                <input dir="ltr" value={cardForm.badgeEn} onChange={(e) => setCardForm({ ...cardForm, badgeEn: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>تیتر کارت (فارسی)</label>
                <input value={cardForm.titleFa} onChange={(e) => setCardForm({ ...cardForm, titleFa: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Card Title (English)</label>
                <input dir="ltr" value={cardForm.titleEn} onChange={(e) => setCardForm({ ...cardForm, titleEn: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>توضیح کارت (فارسی)</label>
                <textarea rows={2} value={cardForm.subtitleFa} onChange={(e) => setCardForm({ ...cardForm, subtitleFa: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Card Subtitle (English)</label>
                <textarea dir="ltr" rows={2} value={cardForm.subtitleEn} onChange={(e) => setCardForm({ ...cardForm, subtitleEn: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>متن دکمه (فارسی)</label>
                <input value={cardForm.btnTextFa} onChange={(e) => setCardForm({ ...cardForm, btnTextFa: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>لینک دکمه (/cooperation)</label>
                <input dir="ltr" value={cardForm.btnUrl} onChange={(e) => setCardForm({ ...cardForm, btnUrl: e.target.value })} className={`${inputCls} font-mono`} />
              </div>
            </div>
          </div>

          <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black">تنظیمات کامل صفحه‌ی همکاری در فروش، قوانین و پنل همکاران</h2>
              <button
                type="button"
                disabled={savingKey === 'cooperationPage'}
                onClick={() => saveSetting('cooperationPage', pageForm)}
                className="rounded-full bg-scania-blue px-4 py-1.5 text-xs font-extrabold text-white"
              >
                {savingKey === 'cooperationPage' ? 'در حال ذخیره...' : 'ذخیره صفحه‌ی همکاری'}
              </button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>عنوان صفحه‌ی همکاری (فارسی)</label>
                  <input value={pageForm.titleFa} onChange={(e) => setPageForm({ ...pageForm, titleFa: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Page Title (English)</label>
                  <input dir="ltr" value={pageForm.titleEn} onChange={(e) => setPageForm({ ...pageForm, titleEn: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>متن معرفی همکاری در فروش (فارسی)</label>
                <textarea rows={3} value={pageForm.introFa} onChange={(e) => setPageForm({ ...pageForm, introFa: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>قوانین همکاری در فروش (هر قانون در یک خط)</label>
                <textarea
                  rows={5}
                  value={pageForm.rulesFa.join('\n')}
                  onChange={(e) => setPageForm({ ...pageForm, rulesFa: e.target.value.split('\n').filter(Boolean) })}
                  className={`${inputCls} leading-6`}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>عنوان فرم ثبت درخواست (فارسی)</label>
                  <input value={pageForm.formTitleFa} onChange={(e) => setPageForm({ ...pageForm, formTitleFa: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Form Title (English)</label>
                  <input dir="ltr" value={pageForm.formTitleEn} onChange={(e) => setPageForm({ ...pageForm, formTitleEn: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>متن خوشامدگویی داخل پنل همکاری کاربر (فارسی)</label>
                <textarea rows={2} value={pageForm.panelWelcomeFa} onChange={(e) => setPageForm({ ...pageForm, panelWelcomeFa: e.target.value })} className={inputCls} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
