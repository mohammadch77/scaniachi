'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatMoney } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';
import { API_BASE } from '@/lib/api/client';

interface CreatedOrderState {
  id: string;
  orderNumber: string;
  payableToman: number;
  shippingCostToman: number;
  paymentMethod: string;
  receiptToken?: string;
}

export default function CartPage() {
  const {
    cart,
    cartSubtotalToman,
    currency,
    locale,
    isEn,
    fx,
    settings,
    user,
    updateQty,
    removeFromCart,
    clearCart,
    showToast,
  } = useStore();

  const c2c = settings.cardToCard;
  const shipCfg = settings.shippingConfig;
  const barbaryCost = Math.max(0, Number(shipCfg?.barbaryCostToman) || 0);
  const [shippingCode, setShippingCode] = useState<'barbary' | 'tipax' | 'post' | 'pickup'>('barbary');
  const [paymentMethod, setPaymentMethod] = useState<'BANK_TRANSFER' | 'GATEWAY'>(
    c2c?.enabled !== false ? 'BANK_TRANSFER' : 'GATEWAY',
  );
  const shippingFeeToman = shippingCode === 'barbary' ? barbaryCost : 0;
  const grandTotalToman = cartSubtotalToman + shippingFeeToman;
  const [address, setAddress] = useState({
    recipientName: '',
    recipientPhone: '',
    province: '',
    city: '',
    fullAddress: '',
    preferredCarrier: '',
  });

  // Auto-fill recipient details & last saved address when customer is logged in
  useEffect(() => {
    if (!user) return;
    setAddress((prev) => ({
      recipientName: prev.recipientName || user.lastAddress?.recipientName || user.fullName || '',
      recipientPhone: prev.recipientPhone || user.lastAddress?.recipientPhone || user.phone || '',
      province: prev.province || user.lastAddress?.province || '',
      city: prev.city || user.lastAddress?.city || '',
      fullAddress: prev.fullAddress || user.lastAddress?.fullAddress || '',
      preferredCarrier: prev.preferredCarrier || user.lastAddress?.preferredCarrier || '',
    }));
  }, [user]);
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderState | null>(null);

  // Card-to-Card Receipt Upload State
  const [receiptUrl, setReceiptUrl] = useState('');
  const [refCode, setRefCode] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [submittingReceipt, setSubmittingReceipt] = useState(false);
  const [receiptSubmitted, setReceiptSubmitted] = useState(false);

  async function copyText(val: string, label: string) {
    try {
      await navigator.clipboard.writeText(val);
      showToast(isEn ? `${label} copied!` : `${label} کپی شد!`);
    } catch {
      showToast(val);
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
          customerNote: customerNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message);
      setCreatedOrder({
        id: data.order.id,
        orderNumber: data.order.orderNumber,
        payableToman: Number(data.order.payableToman ?? grandTotalToman),
        shippingCostToman: Number(data.order.shippingCostToman ?? shippingFeeToman),
        paymentMethod,
        receiptToken: data.receiptToken,
      });
      clearCart();
      showToast(
        paymentMethod === 'BANK_TRANSFER'
          ? 'سفارش ثبت شد! اکنون تصویر رسید کارت‌به‌کارت را بارگذاری کنید.'
          : 'سفارش شما با موفقیت ثبت شد!',
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : isEn ? 'Checkout failed' : 'خطا در ثبت سفارش');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReceiptFile(file: File) {
    setUploadingReceipt(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_BASE}/uploads/receipt`, {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'آپلود تصویر رسید ناموفق بود');
      setReceiptUrl(data.url);
      showToast(isEn ? 'Receipt image uploaded.' : 'تصویر رسید بارگذاری شد؛ اکنون دکمه‌ی ثبت رسید را بزنید.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در آپلود رسید');
    } finally {
      setUploadingReceipt(false);
    }
  }

  async function handleConfirmReceipt(e: React.FormEvent) {
    e.preventDefault();
    if (!createdOrder || !receiptUrl) {
      showToast(isEn ? 'Please upload your transfer receipt image first.' : 'ابتدا تصویر رسید واریز را انتخاب و آپلود کنید.');
      return;
    }
    setSubmittingReceipt(true);
    try {
      const res = await fetch(`${API_BASE}/orders/${createdOrder.id}/receipt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          receiptImageUrl: receiptUrl,
          refCode: refCode.trim() || undefined,
          receiptToken: createdOrder.receiptToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'ثبت رسید ناموفق بود');
      setReceiptSubmitted(true);
      showToast('رسید پرداخت ثبت شد و بلافاصله برای مدیریت ارسال گردید!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ثبت رسید');
    } finally {
      setSubmittingReceipt(false);
    }
  }

  // Step 2: Order Placed -> Card-to-Card Transfer & Receipt Upload Screen
  if (createdOrder) {
    if (createdOrder.paymentMethod !== 'BANK_TRANSFER' || receiptSubmitted) {
      return (
        <div className="mx-auto max-w-xl px-4 py-12 text-center">
          <div className="rounded-hero border border-emerald-200 bg-white p-8 shadow-soft">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <AppIcon name="check" size={28} />
            </div>
            <h1 className="mb-2 text-xl font-black text-scania-navy">
              {receiptSubmitted
                ? isEn
                  ? 'Payment Receipt Submitted!'
                  : 'رسید کارت‌به‌کارت با موفقیت ثبت شد!'
                : isEn
                  ? 'Order Confirmed!'
                  : 'سفارش شما با موفقیت ثبت شد!'}
            </h1>
            <p className="mb-2 text-xs text-ink-soft">
              {isEn ? 'Order Number: ' : 'شماره‌ی پیگیری سفارش: '}
              <strong className="font-mono text-sm text-scania-blue">{createdOrder.orderNumber}</strong>
            </p>
            {receiptSubmitted && (
              <p className="mb-5 text-xs leading-6 text-emerald-700">
                {isEn
                  ? 'Your transfer receipt has been sent to ScaniaChi management for final approval. You can track status in your account.'
                  : 'تصویر رسید شما برای مدیریت اسکانیاچی (در پنل مدیریت و تلگرام) ارسال شد. پس از تأیید نهایی، پیامک و وضعیت سفارش در حساب کاربری شما به‌روزرسانی می‌شود.'}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/account" className="inline-block rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white">
                {isEn ? 'View Order in Account' : 'پیگیری سفارش در پنل کاربری'}
              </Link>
              <Link href="/category/all" className="inline-block rounded-full border border-line px-5 py-2.5 text-xs font-bold text-scania-navy">
                {isEn ? 'Back to Store' : 'بازگشت به فروشگاه'}
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-hero border border-blue-200 bg-white p-6 shadow-card sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-black text-emerald-700">
                <AppIcon name="check" size={12} />
                {isEn ? 'Order Registered — Awaiting Receipt' : 'سفارش ثبت شد — مرحله‌ی واریز و ارسال رسید'}
              </span>
              <h1 className="mt-2 text-lg font-black text-scania-navy sm:text-xl">
                {isEn ? 'Card-to-Card Payment & Receipt Upload' : 'پرداخت کارت‌به‌کارت و بارگذاری رسید'}
              </h1>
            </div>
            <div className="rounded-xl bg-scania-ice px-3.5 py-2 text-left">
              <span className="block text-[10px] text-ink-muted">{isEn ? 'Order #' : 'شماره سفارش'}</span>
              <strong dir="ltr" className="font-mono text-sm font-black text-scania-blue">
                {createdOrder.orderNumber}
              </strong>
            </div>
          </div>

          <p className="text-xs leading-6 text-ink-soft">
            {isEn ? c2c.instructionsEn : c2c.instructionsFa}
          </p>

          {/* Bank Card Visual Box */}
          <div className="rounded-2xl bg-gradient-to-l from-scania-deep via-scania-navy to-scania-blue p-5 text-white shadow-soft space-y-3">
            <div className="flex items-center justify-between text-xs text-blue-200">
              <span>{c2c.bankName || 'کارت بانکی اسکانیاچی'}</span>
              <span>{isEn ? 'Payable Amount' : 'مبلغ قابل واریز'}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <strong dir="ltr" className="font-mono text-lg font-black tracking-widest sm:text-xl">
                  {c2c.cardNumber}
                </strong>
                <button
                  type="button"
                  onClick={() => copyText(c2c.cardNumber.replace(/[-\s]/g, ''), isEn ? 'Card number' : 'شماره کارت')}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white hover:bg-white/25"
                >
                  <AppIcon name="copy" size={12} />
                  {isEn ? 'Copy' : 'کپی'}
                </button>
              </div>
              <strong className="rounded-full bg-white px-4 py-1.5 text-sm font-black text-scania-navy tabular-nums">
                {createdOrder.payableToman.toLocaleString(isEn ? 'en-US' : 'fa-IR')} {isEn ? 'Toman' : 'تومان'}
              </strong>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2.5 text-xs text-blue-100">
              <span>
                {isEn ? 'Account Holder: ' : 'به‌نام: '}
                <strong className="text-white">{c2c.cardHolderName}</strong>
              </span>
              {c2c.shabaNumber && (
                <span dir="ltr" className="font-mono text-[11px] text-blue-100">
                  {c2c.shabaNumber}
                </span>
              )}
            </div>
          </div>

          {/* Receipt Upload Form */}
          <form onSubmit={handleConfirmReceipt} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-black text-scania-navy">
                {isEn ? 'Upload Payment Receipt Image (JPG / PNG) *' : 'بارگذاری تصویر فیش / رسید واریز (اجباری) *'}
              </label>

              {receiptUrl && (
                <div className="mb-3 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                  <img src={receiptUrl} alt="Receipt" className="h-20 w-20 rounded-lg border border-white object-cover shadow-xs" />
                  <div className="text-xs">
                    <strong className="block text-emerald-800">{isEn ? 'Receipt uploaded!' : 'تصویر رسید با موفقیت آپلود شد!'}</strong>
                    <span className="text-[11px] text-emerald-700">
                      {isEn ? 'Click submit below to notify management.' : 'اکنون دکمه‌ی «ارسال رسید برای تأیید نهایی» را بزنید.'}
                    </span>
                  </div>
                </div>
              )}

              <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-scania-blue/60 bg-scania-ice/40 p-5 text-center transition hover:bg-scania-ice">
                <AppIcon name="plus" size={22} className="text-scania-blue" />
                <span className="text-xs font-extrabold text-scania-navy">
                  {uploadingReceipt
                    ? isEn
                      ? 'Uploading receipt...'
                      : 'در حال آپلود تصویر رسید...'
                    : receiptUrl
                      ? isEn
                        ? 'Change Receipt Image'
                        : 'تغییر تصویر رسید واریز'
                      : isEn
                        ? 'Click to select receipt screenshot / photo'
                        : 'برای انتخاب عکس یا اسکرین‌شات رسید واریز کلیک کنید'}
                </span>
                <span className="text-[10px] text-ink-muted">JPG / PNG / WebP · حداکثر ۵ مگابایت</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleReceiptFile(f);
                  }}
                />
              </label>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-scania-navy">
                {isEn ? 'Tracking / Last 4 Card Digits (Optional)' : 'شماره پیگیری یا ۴ رقم آخر کارت واریزکننده (اختیاری)'}
              </label>
              <input
                dir="ltr"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                placeholder="مثلاً: 4821 یا 987654321"
                className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-left font-mono text-xs outline-none focus:border-scania-blue focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={!receiptUrl || submittingReceipt}
              className="w-full rounded-full bg-emerald-600 py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {submittingReceipt
                ? isEn
                  ? 'Sending receipt...'
                  : 'در حال ارسال رسید برای مدیریت...'
                : isEn
                  ? 'Submit Receipt for Approval'
                  : 'ارسال نهایی رسید برای تأیید مدیریت'}
            </button>
          </form>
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
              <input placeholder={isEn ? 'Order Note (Optional)' : 'توضیحات تکمیلی سفارش یا نام باربری دلخواه (اختیاری)'} value={customerNote} onChange={(e) => setCustomerNote(e.target.value)} className="rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 text-xs outline-none focus:border-scania-blue focus:bg-white sm:col-span-2" />
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  {
                    code: 'barbary' as const,
                    label: isEn ? 'Freight Carrier (Barbari)' : 'باربری',
                    sub:
                      barbaryCost > 0
                        ? isEn
                          ? `+${barbaryCost.toLocaleString('en-US')} Toman`
                          : `+ ${barbaryCost.toLocaleString('fa-IR')} تومان (محاسبه در فاکتور)`
                        : isEn
                          ? 'Configured by admin'
                          : 'محاسبه در فاکتور',
                  },
                  {
                    code: 'tipax' as const,
                    label: isEn ? 'Tipax Express (1–2 Days)' : 'تیپاکس سریع',
                    sub: isEn ? 'Freight collect on delivery' : 'پس‌کرایه هنگام تحویل',
                  },
                  {
                    code: 'post' as const,
                    label: isEn ? 'Express Post' : 'پست پیشتاز',
                    sub: isEn ? 'Freight collect on delivery' : 'پس‌کرایه هنگام تحویل',
                  },
                  {
                    code: 'pickup' as const,
                    label: isEn ? 'In-Store Pickup' : 'تحویل حضوری',
                    sub: isEn ? 'Free pickup' : 'رایگان (مشهد - طرق)',
                  },
                ].map((m) => (
                  <label
                    key={m.code}
                    className={`flex cursor-pointer flex-col gap-0.5 rounded-xl border p-3 text-xs transition ${
                      shippingCode === m.code ? 'border-scania-blue bg-scania-ice text-scania-blue' : 'border-line'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-extrabold">
                      <input
                        type="radio"
                        name="ship"
                        checked={shippingCode === m.code}
                        onChange={() => setShippingCode(m.code)}
                      />
                      {m.label}
                    </span>
                    <span className="pr-5 text-[10px] font-bold text-ink-muted">{m.sub}</span>
                  </label>
                ))}
              </div>

              {(shippingCode === 'tipax' || shippingCode === 'post') && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-bold leading-6 text-amber-900">
                  {isEn ? shipCfg?.collectNoticeEn : shipCfg?.collectNoticeFa}
                </div>
              )}

              {shippingCode === 'pickup' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold leading-6 text-emerald-800">
                  {isEn ? shipCfg?.pickupNoticeEn : shipCfg?.pickupNoticeFa}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <label className={`flex flex-1 cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-bold ${paymentMethod === 'BANK_TRANSFER' ? 'border-scania-blue bg-scania-ice text-scania-blue' : 'border-line'}`}>
                  <input type="radio" name="pay" checked={paymentMethod === 'BANK_TRANSFER'} onChange={() => setPaymentMethod('BANK_TRANSFER')} />
                  <span>
                    {isEn ? 'Card-to-Card Transfer (Upload Receipt)' : 'پرداخت کارت‌به‌کارت (آپلود رسید و تأیید مدیریت)'}
                  </span>
                </label>
                {c2c?.gatewayEnabled && (
                  <label className={`flex flex-1 cursor-pointer items-center gap-2 rounded-xl border p-3 text-xs font-bold ${paymentMethod === 'GATEWAY' ? 'border-scania-blue bg-scania-ice text-scania-blue' : 'border-line'}`}>
                    <input type="radio" name="pay" checked={paymentMethod === 'GATEWAY'} onChange={() => setPaymentMethod('GATEWAY')} />
                    {isEn ? 'Online Bank Gateway' : 'پرداخت آنلاین بانکی'}
                  </label>
                )}
              </div>

              {paymentMethod === 'BANK_TRANSFER' && (
                <div className="rounded-xl border border-blue-200 bg-scania-ice/60 p-3 text-[11px] leading-6 text-scania-navy">
                  <strong>{isEn ? 'Card-to-Card Active: ' : 'پرداخت کارت‌به‌کارت فعال است: '}</strong>
                  {isEn
                    ? 'After clicking "Place Order", you will see the official bank card number and upload your payment receipt image.'
                    : `پس از زدن دکمه‌ی ثبت سفارش، شماره‌کارت رسمی (${c2c.bankName} — به‌نام ${c2c.cardHolderName}) نمایش داده می‌شود و تصویر رسید پرداخت را بارگذاری می‌کنید.`}
                </div>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-panel border border-blue-200 bg-white p-5 shadow-soft space-y-4">
            <h2 className="text-sm font-black text-scania-navy">{isEn ? 'Order Summary' : 'خلاصه‌ی سفارش'}</h2>
            <div className="space-y-2 border-b border-line pb-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">{isEn ? 'Parts Subtotal' : 'جمع کل قطعات'}</span>
                <strong className="font-bold text-scania-navy tabular-nums">
                  {formatMoney(cartSubtotalToman, currency, fx, locale)}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">{isEn ? 'Shipping Cost' : 'هزینه‌ی ارسال'}</span>
                <strong className="font-bold text-scania-blue tabular-nums">
                  {shippingFeeToman > 0
                    ? formatMoney(shippingFeeToman, currency, fx, locale)
                    : shippingCode === 'pickup'
                      ? isEn
                        ? 'Free'
                        : 'رایگان (تحویل حضوری)'
                      : isEn
                        ? 'Freight Collect'
                        : 'پس‌کرایه با دریافت‌کننده'}
                </strong>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-2">
                <span className="font-extrabold text-scania-navy">{isEn ? 'Total Payable' : 'مبلغ نهایی قابل پرداخت'}</span>
                <strong className="text-base font-black text-scania-navy tabular-nums">
                  {formatMoney(grandTotalToman, currency, fx, locale)}
                </strong>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-ink-soft">
              <span>{isEn ? 'Equivalent in USD' : 'معادل دلاری (نرخ لحظه‌ای)'}</span>
              <span className="font-mono font-bold text-scania-blue">
                ≈ {formatMoney(grandTotalToman, 'USD', fx, 'en')} USD
              </span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full rounded-full bg-scania-blue py-3.5 text-sm font-black text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
            >
              {submitting
                ? isEn
                  ? 'Submitting...'
                  : 'در حال ثبت سفارش...'
                : paymentMethod === 'BANK_TRANSFER'
                  ? isEn
                    ? 'Place Order & Upload Receipt'
                    : 'ثبت سفارش و مرحله‌ی کارت‌به‌کارت'
                  : isEn
                    ? 'Place Order'
                    : 'ثبت نهایی سفارش'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
