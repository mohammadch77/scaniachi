'use client';

import React, { useEffect, useState } from 'react';
import { API_BASE } from '@/lib/api/client';
import type { SiteSettingsMap } from '@/lib/site-settings';
import type { AdminOrderRow } from './AdminOrdersMissingSection';
import type { FxLogItem } from './AdminOverviewSection';

/* ============================================================================
 * 1. CARD-TO-CARD SETTINGS & RECEIPT REVIEW MANAGER
 * ============================================================================ */
export interface AdminWalletDepositRow {
  id: string;
  amountToman: number;
  refId?: string | null;
  receiptImageUrl?: string | null;
  status: 'INITIATED' | 'VERIFIED' | 'FAILED' | 'REFUNDED';
  createdAt: string;
  user: { id: string; fullName: string; phone: string };
}

export function AdminCardToCardManager({
  initialConfig,
  initialShipping,
  orders,
  walletDeposits = [],
  cardCls,
  onSaved,
  showToast,
}: {
  initialConfig: SiteSettingsMap['cardToCard'];
  initialShipping: SiteSettingsMap['shippingConfig'];
  orders: AdminOrderRow[];
  walletDeposits?: AdminWalletDepositRow[];
  cardCls: string;
  onSaved: () => void;
  showToast: (msg: string) => void;
}) {
  const [cfg, setCfg] = useState(initialConfig);
  const [shipCfg, setShipCfg] = useState(initialShipping);
  const [saving, setSaving] = useState(false);
  const [savingShip, setSavingShip] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setCfg(initialConfig);
  }, [initialConfig]);

  useEffect(() => {
    setShipCfg(initialShipping);
  }, [initialShipping]);

  async function handleSaveShipping(e: React.FormEvent) {
    e.preventDefault();
    setSavingShip(true);
    try {
      const res = await fetch(`${API_BASE}/admin/settings/shippingConfig`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          value: {
            ...shipCfg,
            barbaryCostToman: Math.max(0, Number(shipCfg.barbaryCostToman) || 0),
          },
        }),
      });
      if (res.ok) {
        showToast('تعرفه باربری و پیام پس‌کرایه با موفقیت ذخیره و در سبد خرید اعمال شد.');
        onSaved();
      } else {
        showToast('خطا در ذخیره تنظیمات ارسال و باربری');
      }
    } finally {
      setSavingShip(false);
    }
  }

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/admin/settings/cardToCard`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ value: cfg }),
      });
      if (res.ok) {
        showToast('شماره‌کارت و تنظیمات کارت‌به‌کارت ذخیره و در سایت فعال شد.');
        onSaved();
      } else {
        showToast('خطا در ذخیره تنظیمات کارت‌به‌کارت');
      }
    } finally {
      setSaving(false);
    }
  }

  async function reviewReceipt(orderId: string, approve: boolean) {
    setBusyId(orderId);
    try {
      const res = await fetch(`${API_BASE}/admin/orders/${orderId}/receipt/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ approve, adminNote: notes[orderId] || undefined }),
      });
      if (res.ok) {
        showToast(approve ? 'پرداخت کارت‌به‌کارت تأیید نهایی شد!' : 'رسید پرداخت رد شد.');
        onSaved();
      } else {
        showToast('خطا در ثبت تصمیم روی رسید');
      }
    } finally {
      setBusyId(null);
    }
  }

  async function reviewWalletDeposit(depositId: string, approve: boolean) {
    setBusyId(depositId);
    try {
      const res = await fetch(`${API_BASE}/admin/wallet/deposits/${depositId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ approve, adminNote: notes[depositId] || undefined }),
      });
      if (res.ok) {
        showToast(approve ? 'رسید شارژ کیف پول تأیید و مبلغ به کیف پول کاربر اضافه شد!' : 'رسید شارژ کیف پول رد شد.');
        onSaved();
      } else {
        showToast('خطا در بررسی رسید شارژ کیف پول');
      }
    } finally {
      setBusyId(null);
    }
  }

  const c2cOrders = orders.filter(
    (o) =>
      o.status === 'AWAITING_RECEIPT_REVIEW' ||
      o.paymentMethod === 'BANK_TRANSFER' ||
      Boolean(o.payments?.some((p) => p.receiptImageUrl)),
  );

  const inputCls = 'w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-scania-blue';

  return (
    <div className="space-y-6">
      {/* Bank Card Configuration */}
      <form onSubmit={handleSaveConfig} className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black">تنظیم شماره‌کارت و پرداخت کارت‌به‌کارت</h2>
            <p className="text-[11px] text-ink-muted">
              هر زمان خواستید شماره‌کارت، نام بانک، صاحب حساب یا متن راهنمای پرداخت را تغییر دهید.
            </p>
          </div>
          <button type="submit" disabled={saving} className="rounded-full bg-scania-blue px-5 py-2 text-xs font-extrabold text-white">
            {saving ? 'در حال ذخیره...' : 'ذخیره شماره‌کارت و تنظیمات'}
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-5 text-xs font-bold">
          <label className="inline-flex items-center gap-1.5">
            <input type="checkbox" checked={cfg.enabled !== false} onChange={(e) => setCfg({ ...cfg, enabled: e.target.checked })} />
            پرداخت کارت‌به‌کارت فعال باشد
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input type="checkbox" checked={Boolean(cfg.gatewayEnabled)} onChange={(e) => setCfg({ ...cfg, gatewayEnabled: e.target.checked })} />
            نمایش درگاه پرداخت آنلاین کنار کارت‌به‌کارت
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">شماره کارت ۱۶ رقمی *</label>
            <input
              required
              dir="ltr"
              value={cfg.cardNumber}
              onChange={(e) => setCfg({ ...cfg, cardNumber: e.target.value })}
              placeholder="6037-9975-XXXX-XXXX"
              className={`${inputCls} font-mono font-bold`}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">شماره شبا (اختیاری)</label>
            <input
              dir="ltr"
              value={cfg.shabaNumber || ''}
              onChange={(e) => setCfg({ ...cfg, shabaNumber: e.target.value })}
              placeholder="IR000000000000000000000000"
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">نام و نام خانوادگی صاحب کارت *</label>
            <input
              required
              value={cfg.cardHolderName}
              onChange={(e) => setCfg({ ...cfg, cardHolderName: e.target.value })}
              placeholder="مثلاً: جوادزاده (اسکانیاچی)"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">نام بانک</label>
            <input
              value={cfg.bankName}
              onChange={(e) => setCfg({ ...cfg, bankName: e.target.value })}
              placeholder="مثلاً: بانک ملی ایران"
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">متن راهنمای واریز برای مشتری (فارسی)</label>
            <textarea
              rows={2}
              value={cfg.instructionsFa}
              onChange={(e) => setCfg({ ...cfg, instructionsFa: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        {/* Expandable Online Payment Gateway Self-Configuration */}
        {Boolean(cfg.gatewayEnabled) && (
          <div className="mt-4 rounded-2xl border border-blue-200 bg-scania-ice/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong className="block text-xs font-black text-scania-navy">
                  تنظیمات اتصال مستقیم درگاه پرداخت آنلاین (بدون نیاز به برنامه‌نویس)
                </strong>
                <span className="text-[11px] text-ink-muted">
                  به‌محض دریافت کد پذیرنده (Merchant ID) از زرین‌پال یا بانک، اینجا وارد و ذخیره کنید.
                </span>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-scania-navy">
                <input
                  type="checkbox"
                  checked={Boolean(cfg.gatewaySandbox)}
                  onChange={(e) => setCfg({ ...cfg, gatewaySandbox: e.target.checked })}
                />
                حالت آزمایشی (Sandbox)
              </label>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-ink-soft">ارائه‌دهنده درگاه پرداخت</label>
                <select
                  value={cfg.gatewayProvider || 'ZARINPAL'}
                  onChange={(e) =>
                    setCfg({
                      ...cfg,
                      gatewayProvider: e.target.value as 'ZARINPAL' | 'SAMAN' | 'IDPAY' | 'OTHER',
                    })
                  }
                  className={inputCls}
                >
                  <option value="ZARINPAL">زرین‌پال (Zarinpal)</option>
                  <option value="SAMAN">بانک سامان / سپ (SEP)</option>
                  <option value="IDPAY">آیدی‌پی (IDPay)</option>
                  <option value="OTHER">سایر درگاه‌های بانکی</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-ink-soft">کد پذیرنده / Merchant ID *</label>
                <input
                  dir="ltr"
                  value={cfg.gatewayMerchantId || ''}
                  onChange={(e) => setCfg({ ...cfg, gatewayMerchantId: e.target.value })}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  className={`${inputCls} font-mono`}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-ink-soft">توکن API / کلید مخفی (اختیاری)</label>
                <input
                  dir="ltr"
                  type="password"
                  value={cfg.gatewayToken || ''}
                  onChange={(e) => setCfg({ ...cfg, gatewayToken: e.target.value })}
                  placeholder="API Key / Secret Token"
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Freight / Shipping Cost & Collect Notice Configuration */}
      <form onSubmit={handleSaveShipping} className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black">تنظیم هزینه باربری و پیام پس‌کرایه ارسال (تیپاکس و پست پیشتاز)</h2>
            <p className="text-[11px] text-ink-muted">
              هزینه باربری به‌صورت خودکار به جمع فاکتور سبد خرید اضافه می‌شود؛ برای تیپاکس و پست پیشتاز، پیام پس‌کرایه فوراً به مشتری نمایش داده می‌شود.
            </p>
          </div>
          <button type="submit" disabled={savingShip} className="rounded-full bg-scania-blue px-5 py-2 text-xs font-extrabold text-white">
            {savingShip ? 'در حال ذخیره...' : 'ذخیره تنظیمات باربری و ارسال'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">هزینه ثابت ارسال با باربری (تومان) *</label>
            <input
              required
              dir="ltr"
              type="number"
              min={0}
              step={10000}
              value={shipCfg.barbaryCostToman ?? 600000}
              onChange={(e) => setShipCfg({ ...shipCfg, barbaryCostToman: Number(e.target.value) || 0 })}
              className={`${inputCls} font-mono font-bold`}
            />
            <span className="mt-1 block text-[10px] text-ink-muted">
              معادل {Number(shipCfg.barbaryCostToman ?? 0).toLocaleString('fa-IR')} تومان (بلافاصله در سبد خرید اعمال می‌شود)
            </span>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">متن راهنمای تحویل حضوری (انبار طرق مشهد)</label>
            <input
              value={shipCfg.pickupNoticeFa || ''}
              onChange={(e) => setShipCfg({ ...shipCfg, pickupNoticeFa: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">پیام هشدار پس‌کرایه هنگام انتخاب تیپاکس یا پست پیشتاز</label>
            <textarea
              rows={2}
              value={shipCfg.collectNoticeFa || ''}
              onChange={(e) => setShipCfg({ ...shipCfg, collectNoticeFa: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </form>

      {/* Customer Uploaded Receipts Approval Queue */}
      <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-black">رسیدهای کارت‌به‌کارت و تأیید نهایی پرداخت ({c2cOrders.length})</h2>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-800">
            در انتظار بررسی: {orders.filter((o) => o.status === 'AWAITING_RECEIPT_REVIEW').length}
          </span>
        </div>

        {c2cOrders.length === 0 ? (
          <p className="py-8 text-center text-xs text-ink-muted">هنوز سفارش کارت‌به‌کارتی ثبت نشده است.</p>
        ) : (
          <div className="divide-y divide-line">
            {c2cOrders.map((o) => {
              const latestPayment = o.payments?.[0];
              const receiptUrl = latestPayment?.receiptImageUrl;
              const amount = Number(o.payableToman ?? o.subtotalToman - o.discountToman);

              return (
                <div key={o.id} className="flex flex-col justify-between gap-4 py-4 lg:flex-row lg:items-center">
                  <div className="flex items-start gap-3">
                    {receiptUrl ? (
                      <a href={receiptUrl} target="_blank" rel="noreferrer" className="group relative shrink-0">
                        <img
                          src={receiptUrl}
                          alt={`رسید ${o.orderNumber}`}
                          className="h-20 w-20 rounded-xl border-2 border-blue-200 object-cover shadow-soft transition group-hover:scale-105"
                        />
                        <span className="absolute bottom-1 left-1 rounded bg-scania-deep/85 px-1.5 py-0.5 text-[9px] font-bold text-white">
                          بزرگ‌نمایی
                        </span>
                      </a>
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-dashed border-line bg-surface-canvas text-center text-[10px] text-ink-muted">
                        بدون تصویر رسید
                      </div>
                    )}

                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="font-mono text-sm text-scania-blue">{o.orderNumber}</strong>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            o.status === 'PAID'
                              ? 'bg-emerald-100 text-emerald-800'
                              : o.status === 'AWAITING_RECEIPT_REVIEW'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-surface-canvas text-ink-muted'
                          }`}
                        >
                          {o.status === 'AWAITING_RECEIPT_REVIEW'
                            ? 'در انتظار تأیید رسید'
                            : o.status === 'PAID'
                              ? 'تأیید نهایی شده'
                              : o.status}
                        </span>
                      </div>
                      <div>
                        <strong>{o.user.fullName}</strong> ·{' '}
                        <a href={`tel:${o.user.phone}`} dir="ltr" className="font-mono text-scania-blue hover:underline">
                          {o.user.phone}
                        </a>
                      </div>
                      <div className="font-bold text-scania-navy tabular-nums">
                        مبلغ واریزی: {amount.toLocaleString('fa-IR')} تومان
                        {latestPayment?.refId ? ` · کد پیگیری: ${latestPayment.refId}` : ''}
                      </div>
                      <div className="text-[11px] text-ink-muted">
                        {o.items.map((i) => `${i.titleFa} ×${i.quantity}`).join(' · ')}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={notes[o.id] || ''}
                      onChange={(e) => setNotes({ ...notes, [o.id]: e.target.value })}
                      placeholder="یادداشت مدیر (اختیاری)..."
                      className="w-44 rounded-xl border border-line bg-white px-3 py-1.5 text-xs text-ink"
                    />
                    <button
                      type="button"
                      disabled={busyId === o.id}
                      onClick={() => reviewReceipt(o.id, true)}
                      className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      تأیید نهایی پرداخت ✓
                    </button>
                    <button
                      type="button"
                      disabled={busyId === o.id}
                      onClick={() => reviewReceipt(o.id, false)}
                      className="rounded-xl bg-red-50 px-3.5 py-1.5 text-xs font-extrabold text-scania-red hover:bg-scania-red hover:text-white disabled:opacity-50"
                    >
                      رد رسید ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Wallet Card-to-Card Deposit Receipts Approval Queue */}
      <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-black">رسیدهای شارژ کیف پول کارت‌به‌کارت ({walletDeposits.length})</h2>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-800">
            در انتظار تأیید: {walletDeposits.filter((d) => d.status === 'INITIATED').length}
          </span>
        </div>

        {walletDeposits.length === 0 ? (
          <p className="py-6 text-center text-xs text-ink-muted">هنوز درخواست شارژ کارت‌به‌کارت کیف پول ثبت نشده است.</p>
        ) : (
          <div className="divide-y divide-line">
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

                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong>{d.user.fullName}</strong>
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
                        ({(Number(d.amountToman) * 10).toLocaleString('fa-IR')} ریال)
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
                      onClick={() => reviewWalletDeposit(d.id, true)}
                      className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      تأیید و شارژ کیف پول ✓
                    </button>
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() => reviewWalletDeposit(d.id, false)}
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
    </div>
  );
}

/* ============================================================================
 * 2. CONFIGURABLE LIVE USD REFERENCE SITE MANAGER
 * ============================================================================ */
export function AdminFxSourceManager({
  initialConfig,
  currentUsd,
  fxLogs,
  cardCls,
  onSaved,
  showToast,
}: {
  initialConfig: SiteSettingsMap['fxConfig'];
  currentUsd: number;
  fxLogs: FxLogItem[];
  cardCls: string;
  onSaved: () => void;
  showToast: (msg: string) => void;
}) {
  const [cfg, setCfg] = useState(initialConfig);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    rateToman?: number;
    rawValue?: number;
    matchedBy?: string;
    sourceHost?: string;
    error?: string;
  } | null>(null);

  useEffect(() => {
    setCfg(initialConfig);
  }, [initialConfig]);

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(`${API_BASE}/admin/fx/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          sourceUrl: cfg.sourceUrl,
          unit: cfg.unit,
          customRegex: cfg.customRegex,
        }),
      });
      const data = await res.json();
      setTestResult(data);
      if (data.ok) {
        showToast(`اتصال موفق! نرخ خوانده‌شده: ${Number(data.rateToman).toLocaleString('fa-IR')} تومان`);
      } else {
        showToast(data.error || 'خطا در خواندن قیمت از سایت');
      }
    } finally {
      setTesting(false);
    }
  }

  async function handleSaveAndSync(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/admin/fx/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(cfg),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'خطا در ذخیره تنظیمات سایت مرجع دلار');
        return;
      }
      if (data.syncResult?.usdRateToman) {
        showToast(
          `تنظیمات ذخیره و نرخ دلار به ${Number(data.syncResult.usdRateToman).toLocaleString('fa-IR')} تومان به‌روز شد!`,
        );
      } else {
        showToast(data.syncResult?.reason || 'تنظیمات ذخیره شد.');
      }
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  const presets = [
    { name: 'آلان‌چند (alanchand.com)', url: 'https://alanchand.com/currencies-price/usd', sourceName: 'alanchand.com', unit: 'TOMAN' as const },
    { name: 'شبکه اطلاع‌رسانی طلا و ارز (tgju.org)', url: 'https://www.tgju.org/profile/price_dollar_rl', sourceName: 'tgju.org', unit: 'RIAL' as const },
    { name: 'بن‌بست (bonbast.com)', url: 'https://www.bonbast.com/', sourceName: 'bonbast.com', unit: 'TOMAN' as const },
  ];

  const inputCls = 'w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-scania-blue';

  return (
    <div className="space-y-6">
      <form onSubmit={handleSaveAndSync} className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h2 className="text-sm font-black">تنظیم سایت مرجع قیمت لحظه‌ای دلار (به‌روزرسانی خودکار هر ۱ ساعت)</h2>
            <p className="text-[11px] text-ink-muted">
              آدرس هر سایت مرجع قیمت دلار را بدهید تا سرور به‌صورت خودکار قیمت دلار را خوانده و در کل سایت و هدر نمایش دهد.
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 px-3.5 py-2 text-center border border-emerald-200">
            <span className="block text-[10px] font-bold text-emerald-700">نرخ فعال فعلی دلار</span>
            <strong className="font-mono text-base font-black text-emerald-800">
              {currentUsd.toLocaleString('fa-IR')} ت
            </strong>
          </div>
        </div>

        {/* Presets */}
        <div className="mb-4">
          <span className="mb-1.5 block text-[11px] font-bold text-ink-soft">انتخاب سریع سایت‌های معتبر (یا وارد کردن آدرس دلخواه پایین):</span>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.sourceName}
                type="button"
                onClick={() => setCfg({ ...cfg, sourceUrl: p.url, sourceName: p.sourceName, unit: p.unit, customRegex: '' })}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  cfg.sourceUrl === p.url
                    ? 'border-scania-blue bg-scania-blue text-white'
                    : 'border-line bg-surface-canvas text-scania-navy hover:border-scania-blue'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">آدرس دقیق صفحه‌ی قیمت دلار سایت مرجع (URL) *</label>
            <input
              required
              dir="ltr"
              value={cfg.sourceUrl}
              onChange={(e) => setCfg({ ...cfg, sourceUrl: e.target.value })}
              placeholder="https://alanchand.com/currencies-price/usd"
              className={`${inputCls} font-mono`}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">نام نمایشی منبع</label>
            <input
              dir="ltr"
              value={cfg.sourceName}
              onChange={(e) => setCfg({ ...cfg, sourceName: e.target.value })}
              placeholder="alanchand.com"
              className={`${inputCls} font-mono`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink-soft">واحد قیمت در سایت مرجع</label>
              <select
                value={cfg.unit}
                onChange={(e) => setCfg({ ...cfg, unit: e.target.value as 'TOMAN' | 'RIAL' })}
                className={inputCls}
              >
                <option value="TOMAN">تومان (مستقیم)</option>
                <option value="RIAL">ریال (تقسیم خودکار بر ۱۰)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink-soft">بازه به‌روزرسانی (دقیقه)</label>
              <input
                type="number"
                min={5}
                max={1440}
                value={cfg.intervalMinutes}
                onChange={(e) => setCfg({ ...cfg, intervalMinutes: Number(e.target.value) || 60 })}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">
              الگوی استخراج اختصاصی Regex (اختیاری — برای سایت‌های خاص، در حالت عادی خالی بگذارید)
            </label>
            <input
              dir="ltr"
              value={cfg.customRegex || ''}
              onChange={(e) => setCfg({ ...cfg, customRegex: e.target.value })}
              placeholder='مثلاً: data-live="c\.usd"[^>]*>\s*([۰-۹0-9,]+)'
              className={`${inputCls} font-mono`}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold sm:col-span-2">
            <input type="checkbox" checked={cfg.enabled !== false} onChange={(e) => setCfg({ ...cfg, enabled: e.target.checked })} />
            همگام‌سازی خودکار ساعتی فعال باشد
          </label>
        </div>

        {testResult && (
          <div
            className={`mt-4 rounded-xl border p-3.5 text-xs font-bold ${
              testResult.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-scania-red'
            }`}
          >
            {testResult.ok ? (
              <>
                ✓ خوانش موفق از <span className="font-mono">{testResult.sourceHost}</span> ({testResult.matchedBy}):
                <strong className="mx-1 font-mono text-sm">
                  {Number(testResult.rateToman).toLocaleString('fa-IR')} تومان
                </strong>
                (عدد خام: {testResult.rawValue})
              </>
            ) : (
              <>✕ {testResult.error}</>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={testing}
            onClick={handleTest}
            className="rounded-full border border-scania-blue bg-scania-ice px-5 py-2.5 text-xs font-extrabold text-scania-blue hover:bg-scania-blue hover:text-white"
          >
            {testing ? 'در حال تست اتصال...' : 'تست خواندن قیمت از این سایت'}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white shadow-soft hover:bg-scania-blueHover"
          >
            {saving ? 'در حال ذخیره و همگام‌سازی...' : 'ذخیره سایت مرجع و به‌روزرسانی فوری دلار'}
          </button>
        </div>
      </form>

      {/* Live FX Sync History */}
      <div className={`rounded-hero border p-5 shadow-soft ${cardCls}`}>
        <h3 className="mb-3 text-sm font-black">تاریخچه‌ی همگام‌سازی‌های اخیر نرخ دلار</h3>
        <div className="divide-y divide-line text-xs">
          {fxLogs.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <strong className="font-mono">{Number(l.newRate).toLocaleString('fa-IR')} تومان</strong>
                <span className="mx-2 text-ink-muted">({l.source})</span>
                {l.note && <span className="text-[11px] text-ink-soft">— {l.note}</span>}
              </div>
              <div className="flex items-center gap-2">
                <span className={l.rejected ? 'font-bold text-scania-red' : 'font-bold text-emerald-700'}>
                  {l.rejected ? 'ردشده' : 'اعمال‌شده'}
                </span>
                <span dir="ltr" className="font-mono text-[10px] text-ink-muted">
                  {new Date(l.createdAt).toLocaleString('fa-IR')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. TELEGRAM BOT & ALL-EVENTS NOTIFICATION MANAGER
 * ============================================================================ */
export function AdminTelegramBotManager({
  initialConfig,
  cardCls,
  onSaved,
  showToast,
}: {
  initialConfig: SiteSettingsMap['telegramBot'];
  cardCls: string;
  onSaved: () => void;
  showToast: (msg: string) => void;
}) {
  const [cfg, setCfg] = useState(initialConfig);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testInfo, setTestInfo] = useState<string | null>(null);

  useEffect(() => {
    setCfg(initialConfig);
  }, [initialConfig]);

  async function saveBot(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/admin/settings/telegramBot`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ value: cfg }),
      });
      if (res.ok) {
        showToast('تنظیمات ربات تلگرام و نوتیفیکیشن‌ها ذخیره شد.');
        onSaved();
      } else {
        showToast('خطا در ذخیره تنظیمات ربات تلگرام');
      }
    } finally {
      setSaving(false);
    }
  }

  async function sendTest() {
    setTesting(true);
    setTestInfo(null);
    try {
      const res = await fetch(`${API_BASE}/admin/telegram/test`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.ok) {
        setTestInfo(`✓ پیام تست با موفقیت به ${data.sentCount} مدیر در تلگرام ارسال شد!`);
        showToast('پیام تست به تلگرام ارسال شد!');
      } else {
        const msg = (data.errors || []).join(' | ') || 'ارسال پیام تست ناموفق بود.';
        setTestInfo(`✕ ${msg}`);
        showToast(msg);
      }
    } finally {
      setTesting(false);
    }
  }

  const inputCls = 'w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-scania-blue';

  return (
    <form onSubmit={saveBot} className={`rounded-hero border p-5 shadow-soft space-y-5 ${cardCls}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
        <div>
          <h2 className="text-sm font-black">تنظیمات ربات تلگرام مدیریت و اعلان‌های لحظه‌ای</h2>
          <p className="text-[11px] text-ink-muted">
            توکن ربات، آیدی ربات و شناسه‌ی عددی ادمین (Chat ID) را اینجا وارد کنید تا تمام سفارش‌ها، رسیدهای کارت‌به‌کارت (همراه با عکس رسید!) و فرم‌های سایت فوراً در تلگرام ارسال شوند.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 rounded-full bg-scania-ice px-3.5 py-1.5 text-xs font-extrabold text-scania-navy">
          <input type="checkbox" checked={cfg.enabled !== false} onChange={(e) => setCfg({ ...cfg, enabled: e.target.checked })} />
          ربات فعال باشد
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-bold text-ink-soft">توکن ربات تلگرام (Bot Token از @BotFather)</label>
          <input
            dir="ltr"
            value={cfg.botToken}
            onChange={(e) => setCfg({ ...cfg, botToken: e.target.value })}
            placeholder="7123456789:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            className={`${inputCls} font-mono`}
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-ink-soft">آیدی / نام کاربری ربات</label>
          <input
            dir="ltr"
            value={cfg.botUsername}
            onChange={(e) => setCfg({ ...cfg, botUsername: e.target.value })}
            placeholder="@scaniachi_bot"
            className={`${inputCls} font-mono`}
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-ink-soft">
            شناسه‌ی عددی ادمین‌ها / کانال (Admin Chat IDs — با ویرگول جدا کنید)
          </label>
          <input
            dir="ltr"
            value={cfg.adminChatIds}
            onChange={(e) => setCfg({ ...cfg, adminChatIds: e.target.value })}
            placeholder="مثلاً: 123456789, -1001987654321"
            className={`${inputCls} font-mono`}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-bold text-ink-soft">
            آدرس پروکسی API تلگرام — Cloudflare Worker URL (برای عبور از فیلترینگ سرور ایران؛ اختیاری)
          </label>
          <input
            dir="ltr"
            value={cfg.apiBaseUrl || ''}
            onChange={(e) => setCfg({ ...cfg, apiBaseUrl: e.target.value })}
            placeholder="مثلاً: https://scaniachi-tg.your-subdomain.workers.dev (خالی = https://api.telegram.org)"
            className={`${inputCls} font-mono`}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface-canvas p-4 space-y-2.5">
        <strong className="block text-xs font-black text-scania-navy">رویدادهایی که در ربات تلگرام ارسال شوند:</strong>
        <div className="grid grid-cols-1 gap-2.5 text-xs font-bold sm:grid-cols-2">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={cfg.notifyOnOrder !== false} onChange={(e) => setCfg({ ...cfg, notifyOnOrder: e.target.checked })} />
            ثبت سفارش جدید (اطلاعات مشتری، آدرس و اقلام)
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={cfg.notifyOnReceipt !== false} onChange={(e) => setCfg({ ...cfg, notifyOnReceipt: e.target.checked })} />
            بارگذاری رسید کارت‌به‌کارت (ارسال مستقیم تصویر رسید!)
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={cfg.notifyOnMissingPart !== false} onChange={(e) => setCfg({ ...cfg, notifyOnMissingPart: e.target.checked })} />
            ثبت فرم قطعه‌ی ناموجود (همراه با عکس قطعه)
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={cfg.notifyOnCooperation !== false} onChange={(e) => setCfg({ ...cfg, notifyOnCooperation: e.target.checked })} />
            ثبت فرم درخواست همکاری در فروش
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={cfg.notifyOnWithdrawal !== false} onChange={(e) => setCfg({ ...cfg, notifyOnWithdrawal: e.target.checked })} />
            ثبت درخواست برداشت از کیف پول (شبا)
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={cfg.notifyOnNewUser !== false} onChange={(e) => setCfg({ ...cfg, notifyOnNewUser: e.target.checked })} />
            ثبت‌نام کاربر جدید در سایت
          </label>
        </div>
      </div>

      {testInfo && (
        <div
          className={`rounded-xl border p-3 text-xs font-bold ${
            testInfo.startsWith('✓')
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-scania-red'
          }`}
        >
          {testInfo}
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        <button type="submit" disabled={saving} className="rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white shadow-soft">
          {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات ربات تلگرام'}
        </button>
        <button
          type="button"
          disabled={testing}
          onClick={sendTest}
          className="rounded-full border border-scania-blue bg-scania-ice px-5 py-2.5 text-xs font-extrabold text-scania-blue hover:bg-scania-blue hover:text-white"
        >
          {testing ? 'در حال ارسال...' : 'ارسال پیام تست به تلگرام'}
        </button>
      </div>
    </form>
  );
}

/* ============================================================================
 * 4. FARAZSMS / IPPANEL EDGE PATTERN SMS MANAGER (OTP, RESET PASSWORD, ORDERS)
 * ============================================================================ */
export function AdminSmsManager({
  initialConfig,
  cardCls,
  onSaved,
  showToast,
}: {
  initialConfig: SiteSettingsMap['smsConfig'];
  cardCls: string;
  onSaved: () => void;
  showToast: (msg: string) => void;
}) {
  const [cfg, setCfg] = useState(initialConfig);
  const [saving, setSaving] = useState(false);
  const [testPhone, setTestPhone] = useState('09153441442');
  const [testType, setTestType] = useState<'otp' | 'reset'>('otp');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  useEffect(() => {
    setCfg(initialConfig);
  }, [initialConfig]);

  async function saveSms(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/admin/settings/smsConfig`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ value: cfg }),
      });
      if (res.ok) {
        showToast('تنظیمات پنل پیامک فراز اس‌ام‌اس و کدهای پترن ذخیره شد.');
        onSaved();
      } else {
        showToast('خطا در ذخیره تنظیمات پیامک');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleTestSms() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(`${API_BASE}/admin/sms/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone: testPhone, type: testType }),
      });
      const data = await res.json();
      if (data.ok) {
        setTestResult('✓ پیامک تست پترن با موفقیت از طریق وب‌سرویس ارسال شد!');
        showToast('پیامک تست با موفقیت ارسال شد!');
      } else {
        setTestResult(`✕ ${data.error || 'ارسال پیامک تست ناموفق بود.'}`);
        showToast(data.error || 'ارسال پیامک تست ناموفق بود.');
      }
    } finally {
      setTesting(false);
    }
  }

  async function copyPattern(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('متن پترن کپی شد! مستقیم در panel.farazsms.com جایگذاری کنید.');
    } catch {
      showToast('کپی انجام نشد');
    }
  }

  const inputCls = 'w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-scania-blue';

  const patternSamples = [
    {
      title: '۱. پترن ورود و ثبت‌نام (OTP)',
      body: 'فروشگاه قطعات اسکانیاچی\nکد تایید ورود و عضویت شما: %code%\nhttps://scaniachi.ir',
    },
    {
      title: '۲. پترن فراموشی و بازیابی رمز عبور',
      body: 'فروشگاه قطعات اسکانیاچی\nکد بازیابی رمز عبور شما: %code%\nدر صورت عدم درخواست، این پیام را نادیده بگیرید.\nhttps://scaniachi.ir',
    },
    {
      title: '۳. پترن تأیید ثبت سفارش (اختیاری)',
      body: 'فروشگاه قطعات اسکانیاچی\nسفارش شما با شماره %order_number% به مبلغ %amount% تومان ثبت شد.\nپشتیبانی: 09153441442',
    },
  ];

  return (
    <div className="space-y-6">
      <form onSubmit={saveSms} className={`rounded-hero border p-5 shadow-soft space-y-5 ${cardCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
          <div>
            <h2 className="text-sm font-black">تنظیمات سامانه پیامکی و پترن‌ها (فراز اس‌ام‌اس / FarazSMS)</h2>
            <p className="text-[11px] text-ink-muted">
              کلید دسترسی وب‌سرویس (API Key) و کدهای پترن تأییدشده از پنل فراز اس‌ام‌اس را وارد کنید تا ورود پیامکی، ثبت‌نام و فراموشی رمز عبور به‌صورت آنی فعال شود.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-full bg-scania-ice px-3.5 py-1.5 text-xs font-extrabold text-scania-navy">
            <input
              type="checkbox"
              checked={Boolean(cfg.enabled)}
              onChange={(e) => setCfg({ ...cfg, enabled: e.target.checked })}
            />
            ارسال پیامک فعال باشد
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">سرویس‌دهنده پیامک</label>
            <select
              value={cfg.provider || 'FARAZSMS_EDGE'}
              onChange={(e) =>
                setCfg({
                  ...cfg,
                  provider: e.target.value as 'FARAZSMS_EDGE' | 'FARAZSMS_LEGACY' | 'KAVENEGAR',
                })
              }
              className={inputCls}
            >
              <option value="FARAZSMS_EDGE">فراز اس‌ام‌اس — پنل جدید (IPPanel Edge / panel.farazsms.com)</option>
              <option value="FARAZSMS_LEGACY">فراز اس‌ام‌اس — وب‌سرویس قدیم (api2.ippanel.com)</option>
              <option value="KAVENEGAR">کاوه‌نگار (Kavenegar)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">شماره خط ارسال‌کننده (خط خدماتی فراز اس‌ام‌اس)</label>
            <input
              dir="ltr"
              value={cfg.fromNumber || '+9890008361'}
              onChange={(e) => setCfg({ ...cfg, fromNumber: e.target.value })}
              placeholder="+9890008361"
              className={`${inputCls} font-mono font-bold`}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">
              کلید دسترسی وب‌سرویس (API Key — از منوی وب‌سرویس ← کلیدهای دسترسی در فراز اس‌ام‌اس) *
            </label>
            <input
              dir="ltr"
              value={cfg.apiKey || ''}
              onChange={(e) => setCfg({ ...cfg, apiKey: e.target.value })}
              placeholder="کلید API Key دریافت‌شده از panel.farazsms.com"
              className={`${inputCls} font-mono`}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">کد پترن ورود و ثبت‌نام (OTP Pattern Code) *</label>
            <input
              dir="ltr"
              value={cfg.otpPatternCode || ''}
              onChange={(e) => setCfg({ ...cfg, otpPatternCode: e.target.value })}
              placeholder="مثلاً: x7k9m2p4q1"
              className={`${inputCls} font-mono font-bold`}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">کد پترن فراموشی رمز عبور (اختیاری — خالی = پترن ورود)</label>
            <input
              dir="ltr"
              value={cfg.resetPatternCode || ''}
              onChange={(e) => setCfg({ ...cfg, resetPatternCode: e.target.value })}
              placeholder="مثلاً: r4p8n1w6z2"
              className={`${inputCls} font-mono font-bold`}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">کد پترن تأیید ثبت سفارش (اختیاری)</label>
            <input
              dir="ltr"
              value={cfg.orderPatternCode || ''}
              onChange={(e) => setCfg({ ...cfg, orderPatternCode: e.target.value })}
              placeholder="اختیاری (متغیرها: %order_number% و %amount%)"
              className={`${inputCls} font-mono`}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-ink-soft">نام متغیر کد در متن پترن (پیش‌فرض: code برای %code%)</label>
            <input
              dir="ltr"
              value={cfg.otpVarName || 'code'}
              onChange={(e) => setCfg({ ...cfg, otpVarName: e.target.value })}
              placeholder="code"
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white shadow-soft hover:bg-scania-blueHover"
        >
          {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات پیامک و پترن‌ها'}
        </button>
      </form>

      {/* Live Pattern Test Box */}
      <div className={`rounded-hero border p-5 shadow-soft space-y-3 ${cardCls}`}>
        <h3 className="text-sm font-black">تست زنده ارسال پیامک پترنی (پس از ذخیره تنظیمات بالا)</h3>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            dir="ltr"
            value={testPhone}
            onChange={(e) => setTestPhone(e.target.value)}
            placeholder="09153441442"
            className="w-48 rounded-xl border border-line bg-white px-3 py-2 font-mono text-xs text-ink"
          />
          <select
            value={testType}
            onChange={(e) => setTestType(e.target.value as 'otp' | 'reset')}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-ink"
          >
            <option value="otp">تست پترن ورود و ثبت‌نام</option>
            <option value="reset">تست پترن فراموشی رمز عبور</option>
          </select>
          <button
            type="button"
            disabled={testing}
            onClick={handleTestSms}
            className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {testing ? 'در حال ارسال تست...' : 'ارسال پیامک تست (کد 482916)'}
          </button>
        </div>
        {testResult && (
          <div
            className={`rounded-xl border p-3 text-xs font-bold ${
              testResult.startsWith('✓')
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-scania-red'
            }`}
          >
            {testResult}
          </div>
        )}
      </div>

      {/* Copy-Paste Pattern Templates for panel.farazsms.com/patterns/new */}
      <div className={`rounded-hero border p-5 shadow-soft space-y-3 ${cardCls}`}>
        <h3 className="text-sm font-black">متن‌های استاندارد آماده جهت ثبت در فراز اس‌ام‌اس (panel.farazsms.com)</h3>
        <p className="text-[11px] text-ink-muted">
          هنگام ثبت پترن جدید در فراز اس‌ام‌اس، فیلد «سامانه / وب‌سایت» را <span dir="ltr" className="font-mono font-bold text-scania-blue">https://scaniachi.ir</span> بگذارید و متن زیر را دقیقاً کپی کنید:
        </p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {patternSamples.map((p) => (
            <div key={p.title} className="flex flex-col justify-between rounded-2xl border border-line bg-surface-canvas p-3.5 text-xs">
              <div>
                <strong className="mb-2 block text-scania-navy">{p.title}</strong>
                <pre className="whitespace-pre-wrap rounded-xl border border-line bg-white p-2.5 font-sans text-[11px] leading-6 text-ink">
                  {p.body}
                </pre>
              </div>
              <button
                type="button"
                onClick={() => copyPattern(p.body)}
                className="mt-3 w-full rounded-xl bg-scania-ice py-1.5 text-[11px] font-extrabold text-scania-blue hover:bg-scania-blue hover:text-white"
              >
                کپی متن پترن
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
