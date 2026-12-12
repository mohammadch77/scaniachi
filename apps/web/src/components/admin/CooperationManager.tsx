'use client';

import React from 'react';
import { API_BASE } from '@/lib/api/client';

export interface AdminCoopApp {
  id: string;
  fullName: string;
  phone: string;
  companyName?: string | null;
  city?: string | null;
  activityType?: string | null;
  description?: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

interface Props {
  apps: AdminCoopApp[];
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}

export function CooperationManager({ apps, cardCls, onChanged, showToast }: Props) {
  async function review(id: string, status: 'APPROVED' | 'REJECTED') {
    const res = await fetch(`${API_BASE}/admin/cooperation/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(status === 'APPROVED' ? 'درخواست همکاری تأیید و حساب همکار فعال شد.' : 'درخواست همکاری رد شد.');
      onChanged();
    }
  }

  return (
    <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
      <h2 className="mb-4 text-sm font-black">🤝 درخواست‌های ثبت‌شده‌ی همکاری در فروش</h2>
      {apps.length === 0 ? (
        <p className="text-xs text-ink-muted">هنوز درخواست همکاری ثبت نشده است.</p>
      ) : (
        <div className="divide-y divide-line text-xs">
          {apps.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div>
                <strong className="text-sm">{a.fullName}</strong> — <span className="font-mono" dir="ltr">{a.phone}</span>
                <div className="mt-0.5 text-ink-muted">
                  {a.companyName || '—'} · {a.city || '—'} · {a.activityType || '—'}
                </div>
                {a.description && <p className="mt-1 text-ink-soft">{a.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    a.status === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-700'
                      : a.status === 'REJECTED'
                        ? 'bg-red-100 text-scania-red'
                        : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {a.status === 'APPROVED' ? 'تأییدشده' : a.status === 'REJECTED' ? 'ردشده' : 'در انتظار بررسی'}
                </span>
                <button
                  type="button"
                  onClick={() => review(a.id, 'APPROVED')}
                  className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-700"
                >
                  تایید
                </button>
                <button
                  type="button"
                  onClick={() => review(a.id, 'REJECTED')}
                  className="rounded-lg bg-red-600 px-3 py-1 font-bold text-white hover:bg-red-700"
                >
                  رد
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
