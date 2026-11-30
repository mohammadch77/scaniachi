'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatMoney } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';
import { API_BASE } from '@/lib/api/client';

export default function CartPage() {
  const {
    cart,
    cartSubtotalToman,
    currency,
    locale,
    fx,
    updateQty,
    removeFromCart,
    clearCart,
    setAuthModalOpen,
    showToast,
  } = useStore();

  const [shippingCode, setShippingCode] = useState('barbary');
  const [paymentMethod, setPaymentMethod] = useState<'GATEWAY' | 'BANK_TRANSFER'>('GATEWAY');
  const [couponCode, setCouponCode] = useState('');
  const [discountToman, setDiscountToman] = useState(0);
  const [address, setAddress] = useState({
    recipientName: '',
    recipientPhone: '',
    province: '',
    city: '',
    fullAddress: '',
    preferredCarrier: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode.trim(), subtotalToman: cartSubtotalToman }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setDiscountToman(Number(data.discountToman));
      showToast(`کد تخفیف ${data.code} اعمال شد!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'کد تخفیف معتبر نیست');
    }
  }

  async function submitCheckout(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/orders/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
          shippingMethodCode: shippingCode,
          paymentMethod,
          address,
          couponCode: couponCode.trim() || undefined,
        }),
      });
      if (res.status === 401) {
        setAuthModalOpen(true);
        showToast('برای ثبت نهایی سفارش ابتدا با شماره موبایل وارد شوید.');
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message);
      setOrderNumber(data.order.orderNumber);
      clearCart();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ثبت سفارش');
    } finally {
      setSubmitting(false);
    }
  }

  if (orderNumber) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="rounded-hero border border-emerald-200 bg-white p-8 shadow-soft">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <AppIcon name="check" size={28} />
          </div>
          <h1 className="mb-2 text-xl font-black text-scania-navy">سفارش شما با موفقیت ثبت شد!</h1>
          <p className="mb-4 text-sm text-ink-soft">
            شماره‌ی پیگیری سفارش: <strong className="font-mono text-scania-blue">{orderNumber}</strong>
          </p>
          <Link href="/" className="inline-flex rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white">
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  const payable = Math.max(0, cartSubtotalToman - discountToman);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7">
      <h1 className="mb-6 text-2xl font-black text-scania-navy">سبد خرید و تسویه‌حساب</h1>

      {cart.length === 0 ? (
        <div className="rounded-hero border border-line bg-white p-12 text-center shadow-soft">
          <p className="mb-4 text-sm font-bold text-ink-soft">سبد خرید شما در حال حاضر خالی است.</p>
          <Link href="/category/all" className="inline-flex rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white">
            مشاهده‌ی قطعات اسکانیا
          </Link>
        </div>
      ) : (
        <form onSubmit={submitCheckout} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-panel border border-line bg-white p-5 shadow-soft">
              <h2 className="mb-4 text-sm font-black text-scania-navy">اقلام سبد خرید</h2>
              <div className="divide-y divide-line">
                {cart.map((entry) => (
                  <div key={entry.product.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <Link href={`/product/${entry.product.slug}`} className="text-sm font-extrabold text-scania-navy hover:text-scania-blue">
                        {entry.product.titleFa}
                      </Link>
                      <span className="mt-0.5 block font-mono text-[11px] text-ink-muted">
                        OEM: {entry.product.partNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center rounded-full border border-line px-2 py-0.5">
                        <button type="button" onClick={() => updateQty(entry.product.id, entry.quantity - 1)} className="px-2 font-black">−</button>
                        <span className="px-2 text-xs font-black tabular-nums">{entry.quantity}</span>
                        <button type="button" onClick={() => updateQty(entry.product.id, entry.quantity + 1)} className="px-2 font-black">+</button>
                      </div>
                      <strong className="min-w-[110px] text-left text-sm font-black text-scania-navy tabular-nums">
                        {formatMoney(entry.product.priceToman * entry.quantity, currency, fx, locale)}
                      </strong>
                      <button
                        type="button"
                        onClick={() => removeFromCart(entry.product.id)}
                        className="text-ink-muted hover:text-scania-red"
                        aria-label="حذف"
                      >
                        <AppIcon name="trash" size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-panel border border-line bg-white p-5 shadow-soft">
              <h2 className="mb-4 text-sm font-black text-scania-navy">نشانی تحویل و روش ارسال</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input required placeholder="نام تحویل‌گیرنده *" value={address.recipientName} onChange={(e) => setAddress({ ...address, recipientName: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-xs outline-none focus:border-scania-blue focus:bg-white" />
                <input required dir="ltr" placeholder="شماره موبایل گیرنده *" value={address.recipientPhone} onChange={(e) => setAddress({ ...address, recipientPhone: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-left font-mono text-xs outline-none focus:border-scania-blue focus:bg-white" />
                <input required placeholder="استان *" value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-xs outline-none focus:border-scania-blue focus:bg-white" />
                <input required placeholder="شهر *" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-xs outline-none focus:border-scania-blue focus:bg-white" />
                <input required placeholder="نشانی دقیق یا نام باربری مقصد *" value={address.fullAddress} onChange={(e) => setAddress({ ...address, fullAddress: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-xs outline-none focus:border-scania-blue focus:bg-white sm:col-span-2" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { code: 'barbary', label: 'باربری (پس‌کرایه)' },
                  { code: 'tipax', label: 'تیپاکس سریع' },
                  { code: 'post', label: 'پست پیشتاز' },
                  { code: 'pickup', label: 'تحویل حضوری' },
                ].map((m) => (
                  <button
                    key={m.code}
                    type="button"
                    onClick={() => setShippingCode(m.code)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                      shippingCode === m.code
                        ? 'border-scania-blue bg-scania-ice text-scania-blue'
                        : 'border-line bg-white text-ink-soft'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-panel border border-blue-200 bg-white p-5 shadow-card">
              <h2 className="mb-4 text-sm font-black text-scania-navy">خلاصه‌ی سفارش و پرداخت</h2>

              <div className="mb-4 flex gap-2">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="کد تخفیف (مثلاً SCANIACHI10)"
                  className="flex-1 rounded-xl border border-line bg-surface-canvas px-3 py-2 text-xs outline-none focus:border-scania-blue"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="rounded-xl bg-scania-navy px-3.5 py-2 text-xs font-bold text-white hover:bg-scania-blue"
                >
                  اعمال
                </button>
              </div>

              <div className="mb-4 space-y-2 border-y border-line py-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-muted">جمع اقلام</span>
                  <strong className="tabular-nums">{formatMoney(cartSubtotalToman, currency, fx, locale)}</strong>
                </div>
                {discountToman > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>تخفیف</span>
                    <strong className="tabular-nums">− {formatMoney(discountToman, currency, fx, locale)}</strong>
                  </div>
                )}
                <div className="flex justify-between pt-2 text-sm font-black text-scania-navy">
                  <span>مبلغ قابل پرداخت</span>
                  <span className="tabular-nums">{formatMoney(payable, currency, fx, locale)}</span>
                </div>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('GATEWAY')}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    paymentMethod === 'GATEWAY' ? 'border-scania-blue bg-scania-ice text-scania-blue' : 'border-line text-ink-soft'
                  }`}
                >
                  درگاه بانکی آنلاین
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('BANK_TRANSFER')}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    paymentMethod === 'BANK_TRANSFER' ? 'border-scania-blue bg-scania-ice text-scania-blue' : 'border-line text-ink-soft'
                  }`}
                >
                  کارت‌به‌کارت / فیش
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-scania-blue py-3 text-sm font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-60"
              >
                {submitting ? 'در حال ثبت سفارش...' : 'ثبت نهایی سفارش و پرداخت'}
              </button>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
