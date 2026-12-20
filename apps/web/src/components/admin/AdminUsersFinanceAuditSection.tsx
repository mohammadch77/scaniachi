'use client';

import React, { useState } from 'react';
import { API_BASE } from '@/lib/api/client';

export interface AdminUserRow {
  id: string;
  phone: string;
  fullName: string;
  role: string;
  isPartnerApproved: boolean;
  partnerCompanyName?: string | null;
  partnerCreditLimit: number;
  loyaltyPoints: number;
  isBlocked?: boolean;
  _count: { orders: number };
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
  cardCls,
  onChanged,
  showToast,
}: {
  users: AdminUserRow[];
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}) {
  const [q, setQ] = useState('');
  const filtered = users.filter((u) => {
    if (!q.trim()) return true;
    const term = q.trim().toLowerCase();
    return u.fullName.toLowerCase().includes(term) || u.phone.includes(term);
  });

  async function updateUser(u: AdminUserRow, patch: { isPartnerApproved?: boolean; isBlocked?: boolean }) {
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
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-soft ${cardCls}`}>
        <h2 className="text-sm font-black">👥 مدیریت کاربران و همکاران ({users.length})</h2>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="جستجو با نام یا شماره موبایل..."
          className="w-64 rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink"
        />
      </div>

      <div className={`overflow-x-auto rounded-2xl border p-4 shadow-soft ${cardCls}`}>
        <table className="w-full text-right text-xs">
          <thead>
            <tr className="border-b border-line text-ink-muted">
              <th className="p-2.5">نام و موبایل</th>
              <th className="p-2.5">نقش / همکاری</th>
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
                  <span dir="ltr" className="font-mono text-[11px] text-ink-muted">{u.phone}</span>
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
                  </div>
                </td>
                <td className="p-2.5 font-mono">{u._count.orders}</td>
                <td className="p-2.5 font-mono">{u.loyaltyPoints}</td>
                <td className="p-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {u.role !== 'ADMIN' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateUser(u, { isPartnerApproved: !u.isPartnerApproved })}
                          className="rounded-lg border border-blue-200 bg-scania-ice px-2.5 py-1 text-[11px] font-bold text-scania-blue hover:bg-scania-blue hover:text-white"
                        >
                          {u.isPartnerApproved ? 'لغو همکاری' : 'تایید همکار'}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateUser(u, { isBlocked: !u.isBlocked })}
                          className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-scania-red hover:bg-scania-red hover:text-white"
                        >
                          {u.isBlocked ? 'رفع مسدودی' : 'مسدود کردن'}
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminWithdrawalsManager({
  withdrawals,
  cardCls,
  onChanged,
  showToast,
}: {
  withdrawals: AdminWithdrawalRow[];
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}) {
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

  return (
    <div className={`rounded-2xl border p-5 shadow-soft ${cardCls}`}>
      <h2 className="mb-4 text-sm font-black">💳 درخواست‌های برداشت کیف پول (شبا)</h2>
      {withdrawals.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-muted">درخواست برداشتی ثبت نشده است.</p>
      ) : (
        <div className="divide-y divide-line text-xs">
          {withdrawals.map((w) => (
            <div key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div>
                <strong>{w.accountHolder}</strong> —{' '}
                <strong className="font-mono text-scania-blue">{Number(w.amountToman).toLocaleString('fa-IR')} تومان</strong>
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
      <h2 className="mb-4 text-sm font-black">🛡️ گزارش ممیزی و امنیت سیستم (AuditLog)</h2>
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
