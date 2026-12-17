'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatMoney } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';
import { API_BASE } from '@/lib/api/client';

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    cartSubtotalToman,
    currency,
    locale,
    isEn,
    fx,
    updateQty,
    removeFromCart,
    clearCart,
    showToast,
  } = useStore();

  const [shippingCode, setShippingCode] = useState('barbary');
  const [paymentMethod, setPaymentMethod] = useState<'GATEWAY' | 'BANK_TRANSFER'>('GATEWAY');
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
        }),
      });
      if (res.status === 401) {
        showToast(isEn ? 'Please sign in first to complete checkout.' : 'برای ثبت نهایی سفارش ابتدا وارد حساب کاربری شوید.');
        router.push('/auth');
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message);
      setOrderNumber(data.order.orderNumber);
      clearCart();
    } catch (err) {
      showToast(err instanceof Error ? err.message : isEn ? 'Checkout failed' : 'خطا در ثبت سفارش');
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
          <h1 className="mb-2 text-xl font-black text-scania-navy">
            {isEn ? 'Order Confirmed!' : 'سفارش شما با موفقیت ثبت شد!'}
          </h1>
          <p className="mb-4 text-xs text-ink-soft">
            {isEn ? 'Order Number: ' : 'شماره‌ی پیگیری سفارش: '}
            <strong className="font-mono text-scania-blue">{orderNumber}</strong>
          </p>
          <Link href="/account" className="inline-block rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white">
            {isEn ? 'View Order in Account' : 'مشاهده‌ی سفارش در پنل کاربری'}
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="rounded-hero border border-line bg-white p-8 shadow-soft">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-scania-ice text-scania-blue">
            <AppIcon name="cart" size={26} />
          </div>
          <h1 className="mb-2 text-lg font-black text-scania-navy">
            {isEn ? 'Your Shopping Cart is Empty' : 'سبد خرید شما خالی است'}
          </h1>
          <p className="mb-5 text-xs text-ink-muted">
            {isEn
              ? 'Browse genuine European used Scania parts and add them to your cart.'
              : 'قطعات استوک اصلی اسکانیا را مشاهده و به سبد خرید اضافه کنید.'}
          </p>
          <Link href="/category/all" className="inline-block rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white">
            {isEn ? 'Browse Parts Catalog' : 'مشاهده‌ی فروشگاه قطعات'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-7">
      <h1 className="mb-6 text-xl font-black text-scania-navy sm:text-2xl">
        {isEn ? 'Shopping Cart & Checkout' : 'سبد خرید و تکمیل سفارش'}
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="divide-y divide-line rounded-panel border border-line bg-white p-4 shadow-soft">
            {cart.map(({ product, quantity }) => (
              <div key={product.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1">
                <div className="min-w-0 flex-1">
                  <Link href={`/product/${product.slug}`} className="block text-sm font-black text-scania-navy hover:text-scania-blue">
                    {isEn && product.titleEn ? product.titleEn : product.titleFa}
                  </Link>
                  <span className="font-mono text-xs text-ink-muted">OEM: {product.partNumber}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-full border border-line bg-surface-canvas px-1.5 py-0.5">
                    <button type="button" onClick={() => updateQty(product.id, quantity - 1)} className="h-7 w-7 font-black">−</button>
                    <span className="w-7 text-center text-xs font-black tabular-nums">{quantity}</span>
                    <button type="button" onClick={() => updateQty(product.id, quantity + 1)} className="h-7 w-7 font-black">+</button>
                  </div>
                  <strong className="text-sm font-black text-scania-navy tabular-nums">
                    {formatMoney(product.priceToman * quantity, currency, fx, locale)}
                  </strong>
                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    className="text-xs font-bold text-scania-red hover:underline"
                  >
                    {isEn ? 'Remove' : 'حذف'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form id="checkout-form" onSubmit={submitCheckout} className="space-y-4 rounded-panel border border-line bg-white p-5 shadow-soft">
            <h2 className="text-sm font-black text-scania-navy">
              {isEn ? 'Recipient & Delivery Details' : 'مشخصات گیرنده و ارسال'}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required placeholder={isEn ? 'Recipient Full Name *' : 'نام و نام خانوادگی گیرنده *'} value={address.recipientName} onChange={(e) => setAddress({ ...address, recipientName: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-xs outline-none focus:border-scania-blue focus:bg-white" />
              <input required dir="ltr" placeholder={isEn ? 'Mobile Number *' : 'شماره موبایل *'} value={address.recipientPhone} onChange={(e) => setAddress({ ...address, recipientPhone: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-left font-mono text-xs outline-none focus:border-scania-blue focus:bg-white" />
              <input required placeholder={isEn ? 'Province *' : 'استان *'} value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-xs outline-none focus:border-scania-blue focus:bg-white" />
              <input required placeholder={isEn ? 'City *' : 'شهر *'} value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-xs outline-none focus:border-scania-blue focus:bg-white" />
              <textarea required rows={2} placeholder={isEn ? 'Full Delivery Address *' : 'نشانی کامل تحویل *'} value={address.fullAddress} onChange={(e) => setAddress({ ...address, fullAddress: e.target.value })} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-xs outline-none focus:border-scania-blue focus:bg-white sm:col-span-2" />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { code: 'barbary', label: isEn ? 'Freight Carrier (Collect)' : 'باربری (پس‌کرایه)' },
                { code: 'tipax', label: isEn ? 'Tipax Express (1–2 Days)' : 'تیپاکس سریع' },
                { code: 'post', label: isEn ? 'Express Post' : 'پست پیشتاز' },
                { code: 'pickup', label: isEn ? 'In-Store Pickup' : 'تحویل حضوری' },
              ].map((m) => (
                <label key={m.code} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-bold ${shippingCode === m.code ? 'border-scania-blue bg-scania-ice text-scania-blue' : 'border-line'}`}>
                  <input type="radio" name="ship" checked={shippingCode === m.code} onChange={() => setShippingCode(m.code)} />
                  {m.label}
                </label>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <label className={`flex flex-1 cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-bold ${paymentMethod === 'GATEWAY' ? 'border-scania-blue bg-scania-ice text-scania-blue' : 'border-line'}`}>
                <input type="radio" name="pay" checked={paymentMethod === 'GATEWAY'} onChange={() => setPaymentMethod('GATEWAY')} />
                {isEn ? 'Online Bank Gateway' : 'پرداخت آنلاین بانکی'}
              </label>
              <label className={`flex flex-1 cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-bold ${paymentMethod === 'BANK_TRANSFER' ? 'border-scania-blue bg-scania-ice text-scania-blue' : 'border-line'}`}>
                <input type="radio" name="pay" checked={paymentMethod === 'BANK_TRANSFER'} onChange={() => setPaymentMethod('BANK_TRANSFER')} />
                {isEn ? 'Bank Transfer / Receipt' : 'کارت‌به‌کارت / واریز'}
              </label>
            </div>
          </form>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-panel border border-blue-200 bg-white p-5 shadow-soft space-y-4">
            <h2 className="text-sm font-black text-scania-navy">{isEn ? 'Order Summary' : 'خلاصه‌ی سفارش'}</h2>
            <div className="flex items-center justify-between border-b border-line pb-3 text-xs">
              <span className="text-ink-muted">{isEn ? 'Subtotal' : 'جمع کل قطعات'}</span>
              <strong className="text-base font-black text-scania-navy tabular-nums">
                {formatMoney(cartSubtotalToman, currency, fx, locale)}
              </strong>
            </div>
            <div className="flex items-center justify-between text-xs text-ink-soft">
              <span>{isEn ? 'Equivalent in USD' : 'معادل دلاری (نرخ لحظه‌ای)'}</span>
              <span className="font-mono font-bold text-scania-blue">
                ≈ {formatMoney(cartSubtotalToman, 'USD', fx, 'en')} USD
              </span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
            >
              {submitting ? (isEn ? 'Submitting...' : 'در حال ثبت سفارش...') : (isEn ? 'Place Order' : 'ثبت نهایی سفارش')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
