'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { API_BASE } from '@/lib/api/client';
import { AppIcon } from '@/components/icons';

function PaymentVerifierInner() {
  const sp = useSearchParams();
  const authority = sp.get('authority') || '';
  const orderNumber = sp.get('order') || '';
  const [result, setResult] = useState<{ ok: boolean; msg: string; refId?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function verify(statusParam: 'OK' | 'NOK') {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/payments/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authority, status: statusParam }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setResult({ ok: true, msg: `سفارش ${data.orderNumber} با موفقیت پرداخت و تأیید شد!`, refId: data.refId });
    } catch (err) {
      setResult({ ok: false, msg: err instanceof Error ? err.message : 'پرداخت ناموفق بود.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 text-center">
      <div className="rounded-hero border border-line bg-white p-7 shadow-card">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-scania-ice text-scania-blue">
          <AppIcon name="shield" size={28} />
        </div>
        <h1 className="mb-2 text-xl font-black text-scania-navy">درگاه پرداخت امن اسکانیاچی</h1>
        <p className="mb-5 text-xs text-ink-muted">
          سفارش <strong className="font-mono text-scania-blue">{orderNumber || '—'}</strong> · شناسه‌ی تراکنش:{' '}
          <span className="font-mono">{authority || '—'}</span>
        </p>

        {result ? (
          <div className={`rounded-xl p-4 text-sm font-bold ${result.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-scania-redSoft text-scania-red'}`}>
            {result.msg}
            {result.refId && <div className="mt-1 font-mono text-xs">RefID: {result.refId}</div>}
            <div className="mt-4">
              <Link href="/account" className="inline-flex rounded-full bg-scania-blue px-5 py-2 text-xs text-white">
                مشاهده در پنل کاربری
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={loading || !authority}
              onClick={() => verify('OK')}
              className="flex-1 rounded-full bg-emerald-600 py-3 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              تکمیل پرداخت موفق (تایید سمت سرور)
            </button>
            <button
              type="button"
              disabled={loading || !authority}
              onClick={() => verify('NOK')}
              className="rounded-full border border-line px-5 py-3 text-xs font-bold text-scania-red hover:bg-scania-redSoft"
            >
              انصراف
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPaymentPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs">در حال بارگذاری درگاه...</div>}>
      <PaymentVerifierInner />
    </Suspense>
  );
}
