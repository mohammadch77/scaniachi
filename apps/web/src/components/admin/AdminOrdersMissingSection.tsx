'use client';

import React, { useState } from 'react';
import { API_BASE } from '@/lib/api/client';

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod?: string;
  subtotalToman: number;
  discountToman: number;
  payableToman?: number;
  trackingCode?: string | null;
  adminNote?: string | null;
  createdAt: string;
  user: { fullName: string; phone: string; isPartnerApproved: boolean };
  shippingMethod?: { titleFa: string } | null;
  items: Array<{ titleFa: string; partNumber: string; quantity: number }>;
  payments?: Array<{
    id: string;
    gateway: string;
    status: string;
    amountToman: number;
    receiptImageUrl?: string | null;
    refId?: string | null;
  }>;
}

export interface AdminMissingPartRow {
  id: string;
  customerName: string;
  phone: string;
  partName: string;
  partNumber?: string | null;
  truckModel?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  status: string;
  adminNote?: string | null;
  createdAt: string;
}

const ORDER_STATUSES = [
  { value: 'PENDING_PAYMENT', label: 'در انتظار پرداخت' },
  { value: 'AWAITING_RECEIPT_REVIEW', label: 'بررسی فیش واریزی' },
  { value: 'PAID', label: 'پرداخت‌شده' },
  { value: 'PREPARING', label: 'در حال آماده‌سازی' },
  { value: 'SHIPPED', label: 'ارسال‌شده (بارنامه)' },
  { value: 'DELIVERED', label: 'تحویل‌شده' },
  { value: 'CANCELLED', label: 'لغوشده' },
];

export function AdminOrdersManager({
  orders,
  cardCls,
  onChanged,
  showToast,
}: {
  orders: AdminOrderRow[];
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}) {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState<Record<string, { status: string; trackingCode: string }>>({});

  const filtered = orders.filter((o) => {
    if (filterStatus !== 'ALL' && o.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.user.phone.includes(q) ||
        o.user.fullName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function saveOrder(o: AdminOrderRow) {
    const draft = drafts[o.id] || { status: o.status, trackingCode: o.trackingCode || '' };
    const res = await fetch(`${API_BASE}/admin/orders/${o.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status: draft.status, trackingCode: draft.trackingCode }),
    });
    if (res.ok) {
      showToast(`سفارش ${o.orderNumber} به‌روزرسانی و اعلان ارسال شد.`);
      onChanged();
    } else {
      showToast('خطا در ذخیره وضعیت سفارش');
    }
  }

  return (
    <div className="space-y-4">
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-soft ${cardCls}`}>
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setFilterStatus('ALL')}
            className={`rounded-full px-3 py-1 font-bold ${filterStatus === 'ALL' ? 'bg-scania-blue text-white' : 'bg-surface-canvas text-ink-soft'}`}
          >
            همه ({orders.length})
          </button>
          {ORDER_STATUSES.slice(0, 6).map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setFilterStatus(s.value)}
              className={`rounded-full px-3 py-1 font-bold ${filterStatus === s.value ? 'bg-scania-blue text-white' : 'bg-surface-canvas text-ink-soft'}`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو شماره سفارش یا موبایل..."
            className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink"
          />
          <a
            href={`${API_BASE}/admin/orders/export/csv`}
            download="scaniachi-sales-report.csv"
            className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            خروجی Excel
          </a>
        </div>
      </div>

      <div className={`rounded-2xl border p-4 shadow-soft ${cardCls}`}>
        {filtered.length === 0 ? (
          <p className="py-6 text-center text-xs text-ink-muted">سفارشی با این فیلتر یافت نشد.</p>
        ) : (
          <div className="divide-y divide-line text-xs">
            {filtered.map((o) => {
              const draft = drafts[o.id] || { status: o.status, trackingCode: o.trackingCode || '' };
              return (
                <div key={o.id} className="flex flex-col justify-between gap-3 py-4 lg:flex-row lg:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="font-mono text-sm text-scania-blue">{o.orderNumber}</strong>
                      <span className="font-bold">{o.user.fullName}</span>
                      <a href={`tel:${o.user.phone}`} dir="ltr" className="font-mono text-ink-muted hover:underline">
                        {o.user.phone}
                      </a>
                      {o.user.isPartnerApproved && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">همکار</span>
                      )}
                    </div>
                    <div className="text-ink-muted">
                      {o.items.map((i) => `${i.titleFa} (${i.partNumber}) ×${i.quantity}`).join(' · ')}
                    </div>
                    <div className="font-bold tabular-nums">
                      مبلغ: {(Number(o.subtotalToman) - Number(o.discountToman)).toLocaleString('fa-IR')} تومان
                      {o.shippingMethod?.titleFa ? ` · ${o.shippingMethod.titleFa}` : ''}
                      {o.payments?.[0]?.receiptImageUrl && (
                        <a
                          href={o.payments[0].receiptImageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mr-2 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-800 hover:bg-amber-200"
                        >
                          مشاهده رسید کارت‌به‌کارت ↗
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={draft.status}
                      onChange={(e) => setDrafts({ ...drafts, [o.id]: { ...draft, status: e.target.value } })}
                      className="rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-bold text-ink"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                    <input
                      dir="ltr"
                      value={draft.trackingCode}
                      onChange={(e) => setDrafts({ ...drafts, [o.id]: { ...draft, trackingCode: e.target.value } })}
                      placeholder="کد بارنامه / تیپاکس"
                      className="w-40 rounded-xl border border-line bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
                    />
                    <button
                      type="button"
                      onClick={() => saveOrder(o)}
                      className="rounded-xl bg-scania-blue px-4 py-1.5 font-extrabold text-white hover:bg-scania-blueHover"
                    >
                      ذخیره و ارسال اعلان
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const MISSING_STATUSES = [
  { value: 'NEW', label: 'جدید' },
  { value: 'IN_PROGRESS', label: 'در حال پیگیری انبار' },
  { value: 'FOUND', label: 'موجود شد / اطلاع داده شد' },
  { value: 'CLOSED', label: 'بسته‌شده' },
];

export function AdminMissingPartsManager({
  items,
  cardCls,
  onChanged,
  showToast,
}: {
  items: AdminMissingPartRow[];
  cardCls: string;
  onChanged: () => void;
  showToast: (msg: string) => void;
}) {
  const [drafts, setDrafts] = useState<Record<string, { status: string; adminNote: string }>>({});

  async function saveItem(m: AdminMissingPartRow) {
    const draft = drafts[m.id] || { status: m.status, adminNote: m.adminNote || '' };
    const res = await fetch(`${API_BASE}/admin/missing-parts/${m.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(draft),
    });
    if (res.ok) {
      showToast('وضعیت درخواست قطعه‌ی ناموجود ذخیره شد.');
      onChanged();
    } else {
      showToast('خطا در ذخیره تغییرات');
    }
  }

  return (
    <div className={`rounded-2xl border p-5 shadow-soft ${cardCls}`}>
      <h2 className="mb-4 text-sm font-black">🔎 مدیریت درخواست‌های قطعه‌ی ناموجود ({items.length})</h2>
      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-muted">درخواست قطعه‌ی ناموجود ثبت نشده است.</p>
      ) : (
        <div className="divide-y divide-line text-xs">
          {items.map((m) => {
            const draft = drafts[m.id] || { status: m.status, adminNote: m.adminNote || '' };
            return (
              <div key={m.id} className="flex flex-col justify-between gap-3 py-4 lg:flex-row lg:items-center">
                <div className="flex items-start gap-3">
                  {m.imageUrl && (
                    <a href={m.imageUrl} target="_blank" rel="noreferrer" className="shrink-0">
                      <img
                        src={m.imageUrl}
                        alt={m.partName}
                        className="h-14 w-14 rounded-xl border border-blue-200 bg-scania-ice object-cover"
                      />
                    </a>
                  )}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm">{m.partName}</strong>
                      {m.partNumber && (
                        <span className="rounded bg-scania-ice px-2 py-0.5 font-mono text-[11px] font-bold text-scania-blue">
                          {m.partNumber}
                        </span>
                      )}
                    </div>
                    <div className="text-ink-muted">
                      {m.customerName} ·{' '}
                      <a href={`tel:${m.phone}`} dir="ltr" className="font-mono font-bold text-scania-blue hover:underline">
                        {m.phone}
                      </a>{' '}
                      · مدل کامیون: {m.truckModel || '—'}
                    </div>
                    {m.description && <p className="text-ink-soft">{m.description}</p>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={draft.status}
                    onChange={(e) => setDrafts({ ...drafts, [m.id]: { ...draft, status: e.target.value } })}
                    className="rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-bold text-ink"
                  >
                    {MISSING_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <input
                    value={draft.adminNote}
                    onChange={(e) => setDrafts({ ...drafts, [m.id]: { ...draft, adminNote: e.target.value } })}
                    placeholder="یادداشت پیگیری مدیر..."
                    className="w-48 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => saveItem(m)}
                    className="rounded-xl bg-scania-blue px-4 py-1.5 font-extrabold text-white hover:bg-scania-blueHover"
                  >
                    ذخیره
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
