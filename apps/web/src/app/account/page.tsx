'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatMoney } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { API_BASE } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

interface WalletDepositRequest {
  id: string;
  amountToman: number;
  refId?: string | null;
  receiptImageUrl?: string | null;
  status: 'INITIATED' | 'VERIFIED' | 'FAILED' | 'REFUNDED';
  rawMetaJson?: { adminNote?: string | null } | null;
  createdAt: string;
}

interface WalletState {
  balanceToman: number;
  creditLimitToman: number;
  availableForPurchaseToman: number;
  loyaltyPoints: number;
  transactions: Array<{
    id: string;
    txType: string;
    amountToman: number;
    balanceAfterToman: number;
    reason: string;
    createdAt: string;
  }>;
  depositRequests?: WalletDepositRequest[];
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  status: string;
  subtotalToman: number;
  discountToman: number;
  trackingCode?: string | null;
  createdAt: string;
  items: Array<{ id: string; titleFa: string; partNumber: string; quantity: number }>;
}

interface CoopInfo {
  user?: {
    fullName: string;
    phone: string;
    role: string;
    isPartnerApproved: boolean;
    partnerCompanyName?: string | null;
  } | null;
  applications: Array<{
    id: string;
    companyName?: string | null;
    city?: string | null;
    activityType?: string | null;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    adminNote?: string | null;
    createdAt: string;
  }>;
}

export default function AccountPage() {
  const router = useRouter();
  const { currency, locale, isEn, settings, fx, user, logout, showToast } = useStore();
  const [tab, setTab] = useState<'orders' | 'wallet' | 'cooperation' | 'loyalty'>('orders');
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [coop, setCoop] = useState<CoopInfo | null>(null);
  const [unauth, setUnauth] = useState(false);

  // Card-to-Card Wallet Top-Up State
  const [depositAmount, setDepositAmount] = useState('1000000');
  const [depositRefCode, setDepositRefCode] = useState('');
  const [depositReceiptUrl, setDepositReceiptUrl] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [submittingDeposit, setSubmittingDeposit] = useState(false);

  const [withdrawForm, setWithdrawForm] = useState({ amountToman: '500000', iban: '', accountHolder: '' });

  const c2c = settings.cardToCard;
  const displayName = user?.fullName || coop?.user?.fullName || (isEn ? 'Valued Customer' : 'کاربر گرامی');
  const depositTomanNum = Math.max(0, Number(depositAmount) || 0);
  const withdrawTomanNum = Math.max(0, Number(withdrawForm.amountToman) || 0);

  async function handleLogoutClick() {
    await logout();
    showToast(isEn ? 'Signed out successfully.' : 'با موفقیت از حساب کاربری خارج شدید.');
    router.push('/');
  }

  async function copyCardText(val: string, label: string) {
    try {
      await navigator.clipboard.writeText(val);
      showToast(isEn ? `${label} copied!` : `${label} کپی شد!`);
    } catch {
      showToast(val);
    }
  }

  async function handleDepositReceiptUpload(file: File) {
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
      setDepositReceiptUrl(data.url);
      showToast('اسکرین‌شات رسید بارگذاری شد؛ اکنون دکمه‌ی ارسال رسید را بزنید.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در آپلود رسید');
    } finally {
      setUploadingReceipt(false);
    }
  }

  async function loadAccount() {
    try {
      const [wRes, oRes, cRes] = await Promise.all([
        fetch(`${API_BASE}/wallet/me`, { credentials: 'include' }),
        fetch(`${API_BASE}/orders/my`, { credentials: 'include' }),
        fetch(`${API_BASE}/cms/cooperation/my`, { credentials: 'include' }),
      ]);
      if (wRes.status === 401 || oRes.status === 401) {
        setUnauth(true);
        return;
      }
      setUnauth(false);
      if (wRes.ok) setWallet(await wRes.json());
      if (oRes.ok) setOrders(await oRes.json());
      if (cRes.ok) setCoop(await cRes.json());
    } catch {
      setUnauth(true);
    }
  }

  useEffect(() => {
    loadAccount();
  }, []);

  async function handleDeposit(e: React.FormEvent) {
    e.preventDefault();
    if (!depositReceiptUrl) {
      showToast('لطفاً ابتدا اسکرین‌شات رسید کارت‌به‌کارت را بارگذاری کنید.');
      return;
    }
    setSubmittingDeposit(true);
    try {
      const res = await fetch(`${API_BASE}/wallet/deposit/card-to-card`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          amountToman: Number(depositAmount),
          receiptImageUrl: depositReceiptUrl,
          refCode: depositRefCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message);
      setDepositRefCode('');
      setDepositReceiptUrl('');
      showToast('رسید شارژ کیف پول ثبت شد و پس از تأیید مدیریت بلافاصله به موجودی شما اضافه می‌شود.');
      loadAccount();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ثبت رسید شارژ کیف پول');
    } finally {
      setSubmittingDeposit(false);
    }
  }

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/wallet/withdrawals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          amountToman: Number(withdrawForm.amountToman),
          iban: withdrawForm.iban,
          accountHolder: withdrawForm.accountHolder,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message);
      showToast('درخواست برداشت ثبت و مبلغ تا بررسی مدیر مسدود شد.');
      loadAccount();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ثبت برداشت');
    }
  }

  if (unauth) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="rounded-hero border border-line bg-white p-8 shadow-soft">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-scania-ice text-scania-blue">
            <AppIcon name="user" size={28} />
          </div>
          <h1 className="mb-2 text-lg font-black text-scania-navy">پنل کاربری و همکاران اسکانیاچی</h1>
          <p className="mb-5 text-xs leading-6 text-ink-muted">
            برای مشاهده‌ی سفارش‌ها، فاکتور، کیف پول، قیمت همکاری تعمیرگاه‌ها و امتیاز باشگاه مشتریان وارد حساب خود شوید.
          </p>
          <Link
            href="/auth"
            className="inline-block rounded-full bg-scania-blue px-6 py-2.5 text-xs font-extrabold text-white hover:bg-scania-blueHover"
          >
            {isEn ? 'Login / Register' : 'ورود یا ثبت‌نام در اسکانیاچی'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-scania-navy">
            {isEn ? `Welcome, ${displayName}` : `خوش آمدید، ${displayName}`}
          </h1>
          <p className="text-xs text-ink-muted">
            {isEn
              ? 'Manage your orders, invoices, wallet balance, and loyalty points'
              : 'مدیریت سفارش‌ها، فاکتورهای چاپ‌پذیر، کیف پول و امتیاز باشگاه مشتریان'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogoutClick}
          className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-scania-redSoft px-4 py-2 text-xs font-extrabold text-scania-red shadow-xs transition hover:bg-scania-red hover:text-white"
        >
          <AppIcon name="logout" size={15} />
          <span>{isEn ? 'Sign Out' : 'خروج از حساب کاربری'}</span>
        </button>
      </div>

      {/* KPI Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-panel border border-line bg-white p-5 shadow-soft">
          <span className="text-xs text-ink-muted">موجودی نقدی کیف پول</span>
          <strong className="mt-1 block text-xl font-black text-scania-navy tabular-nums">
            {formatMoney(wallet?.balanceToman ?? 0, currency, fx, locale)}
          </strong>
          <span className="mt-1 block text-[11px] font-bold text-ink-muted tabular-nums">
            معادل {(Number(wallet?.balanceToman ?? 0) * 10).toLocaleString('fa-IR')} ریال
          </span>
        </div>
        <div className="rounded-panel border border-blue-200 bg-scania-ice p-5 shadow-soft">
          <span className="text-xs text-scania-blue">{isEn ? 'Cooperation Status' : 'وضعیت همکاری در فروش'}</span>
          <strong className="mt-1 block text-xl font-black text-scania-navy">
            {coop?.user?.isPartnerApproved
              ? isEn ? 'Active Partner' : 'همکار تأییدشده'
              : isEn ? 'Standard User' : 'کاربر عادی'}
          </strong>
        </div>
        <div className="rounded-panel border border-line bg-white p-5 shadow-soft">
          <span className="text-xs text-ink-muted">امتیاز باشگاه مشتریان</span>
          <strong className="mt-1 block text-xl font-black text-emerald-700 tabular-nums">
            {(wallet?.loyaltyPoints ?? 0).toLocaleString('fa-IR')} امتیاز
          </strong>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          { id: 'orders', label: isEn ? 'Orders & Invoices' : 'سفارش‌ها و فاکتور' },
          { id: 'wallet', label: isEn ? 'Wallet & Withdrawals' : 'کیف پول و برداشت' },
          { id: 'cooperation', label: isEn ? 'Cooperation Panel' : 'پنل همکاری در فروش' },
          { id: 'loyalty', label: isEn ? 'Loyalty Club' : 'باشگاه مشتریان' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
              tab === t.id ? 'bg-scania-blue text-white' : 'border border-line bg-white text-ink-soft'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="rounded-panel border border-line bg-white p-5 shadow-soft">
          {orders.length === 0 ? (
            <p className="text-xs text-ink-muted">هنوز سفارشی ثبت نکرده‌اید.</p>
          ) : (
            <div className="divide-y divide-line">
              {orders.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <strong className="font-mono text-sm text-scania-navy">{o.orderNumber}</strong>
                    <div className="mt-1 text-xs text-ink-soft">
                      {o.items.map((i) => `${i.titleFa} (×${i.quantity})`).join(' · ')}
                    </div>
                    {o.trackingCode && (
                      <span className="mt-1 inline-block rounded bg-scania-ice px-2 py-0.5 font-mono text-[11px] font-bold text-scania-blue">
                        بارنامه/رهگیری: {o.trackingCode}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <strong className="text-sm font-black text-scania-navy tabular-nums">
                      {formatMoney(o.subtotalToman - o.discountToman, currency, fx, locale)}
                    </strong>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="rounded-full border border-line px-3 py-1.5 text-xs font-bold text-scania-navy hover:border-scania-blue"
                    >
                      چاپ فاکتور
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'wallet' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Card-to-Card Wallet Top-Up Form (Exact Checkout Experience) */}
          <form onSubmit={handleDeposit} className="space-y-3 rounded-panel border border-line bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-scania-navy">شارژ کیف پول (کارت‌به‌کارت)</h2>
              <span className="rounded-full bg-scania-ice px-2.5 py-0.5 text-[10px] font-extrabold text-scania-blue">
                تأیید سریع مدیریت
              </span>
            </div>

            {/* Destination Bank Card Box */}
            <div className="rounded-xl border border-blue-200 bg-scania-ice/70 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-soft">شماره‌کارت مقصد ({c2c?.bankName || 'بانک ملی'}):</span>
                <button
                  type="button"
                  onClick={() => copyCardText(c2c?.cardNumber || '', 'شماره‌کارت')}
                  className="rounded-lg bg-white px-2.5 py-1 text-[10px] font-extrabold text-scania-blue shadow-xs hover:bg-scania-blue hover:text-white"
                >
                  کپی شماره کارت
                </button>
              </div>
              <div dir="ltr" className="font-mono text-base font-black tracking-wider text-scania-navy">
                {c2c?.cardNumber || '6037-9975-0000-0000'}
              </div>
              <div className="text-[11px] font-bold text-ink-soft">
                به‌نام: <strong className="text-scania-navy">{c2c?.cardHolderName || 'اسکانیاچی'}</strong>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink-soft">مبلغ واریزی (به تومان) *</label>
              <input
                required
                dir="ltr"
                type="number"
                min={100000}
                step={50000}
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 font-mono text-sm font-bold text-scania-navy outline-none focus:border-scania-blue focus:bg-white"
              />
              <div className="mt-1 flex flex-wrap items-center justify-between gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800 tabular-nums">
                <span>تومان: {depositTomanNum.toLocaleString('fa-IR')} تومان</span>
                <span>معادل ریال: {(depositTomanNum * 10).toLocaleString('fa-IR')} ریال</span>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink-soft">
                ۴ رقم آخر کارت واریزی یا کد پیگیری بانکی *
              </label>
              <input
                required
                dir="ltr"
                value={depositRefCode}
                onChange={(e) => setDepositRefCode(e.target.value)}
                placeholder="مثلاً: 4812 یا کد پیگیری رسید"
                className="w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2 font-mono text-xs outline-none focus:border-scania-blue focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink-soft">
                تصویر / اسکرین‌شات رسید واریز (JPG / PNG) *
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-surface-canvas p-3 text-center transition hover:border-scania-blue hover:bg-scania-ice/50">
                {depositReceiptUrl ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={depositReceiptUrl}
                      alt="رسید شارژ کیف پول"
                      className="h-16 w-16 rounded-lg border border-line object-cover"
                    />
                    <span className="text-xs font-extrabold text-emerald-700">✓ تصویر رسید آماده ارسال (برای تغییر کلیک کنید)</span>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-scania-blue">
                    {uploadingReceipt ? 'در حال آپلود تصویر رسید...' : '📷 انتخاب و آپلود اسکرین‌شات رسید کارت‌به‌کارت'}
                  </span>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleDepositReceiptUpload(e.target.files[0])}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submittingDeposit || uploadingReceipt}
              className="w-full rounded-full bg-scania-blue py-2.5 text-xs font-extrabold text-white shadow-soft transition hover:bg-scania-blueHover disabled:opacity-50"
            >
              {submittingDeposit ? 'در حال ثبت درخواست شارژ...' : 'ثبت رسید و ارسال برای شارژ کیف پول'}
            </button>
          </form>

          <form onSubmit={handleWithdraw} className="space-y-2.5 rounded-panel border border-line bg-white p-5 shadow-soft">
            <h2 className="text-sm font-black text-scania-navy">درخواست برداشت به شبا (IBAN)</h2>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-ink-soft">مبلغ برداشت (به تومان)</label>
              <input
                required
                dir="ltr"
                placeholder="مبلغ برداشت (تومان)"
                type="number"
                min={200000}
                value={withdrawForm.amountToman}
                onChange={(e) => setWithdrawForm({ ...withdrawForm, amountToman: e.target.value })}
                className="w-full rounded-xl border border-line bg-surface-canvas px-3 py-2 font-mono text-xs"
              />
              <div className="mt-1 flex flex-wrap justify-between text-[10px] font-bold text-ink-muted tabular-nums">
                <span>{withdrawTomanNum.toLocaleString('fa-IR')} تومان</span>
                <span>معادل {(withdrawTomanNum * 10).toLocaleString('fa-IR')} ریال</span>
              </div>
            </div>
            <input required dir="ltr" placeholder="IR000000000000000000000000" value={withdrawForm.iban} onChange={(e) => setWithdrawForm({ ...withdrawForm, iban: e.target.value })} className="w-full rounded-xl border border-line bg-surface-canvas px-3 py-2 text-left font-mono text-xs" />
            <input required placeholder="نام صاحب حساب" value={withdrawForm.accountHolder} onChange={(e) => setWithdrawForm({ ...withdrawForm, accountHolder: e.target.value })} className="w-full rounded-xl border border-line bg-surface-canvas px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-full bg-scania-navy py-2.5 text-xs font-extrabold text-white">
              ثبت درخواست برداشت
            </button>

            {/* User's Card-to-Card Deposit Requests History */}
            {wallet?.depositRequests && wallet.depositRequests.length > 0 && (
              <div className="mt-4 border-t border-line pt-4">
                <h3 className="mb-2 text-xs font-black text-scania-navy">درخواست‌های شارژ کارت‌به‌کارت من</h3>
                <div className="space-y-2 text-[11px]">
                  {wallet.depositRequests.map((d) => (
                    <div key={d.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-canvas p-2.5">
                      <div>
                        <strong className="font-mono text-scania-navy">
                          {Number(d.amountToman).toLocaleString('fa-IR')} تومان
                        </strong>
                        <span className="block text-[10px] text-ink-muted">
                          کارت/پیگیری: {d.refId || '—'} · {new Date(d.createdAt).toLocaleDateString('fa-IR')}
                        </span>
                      </div>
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
                  ))}
                </div>
              </div>
            )}
          </form>

          <div className="rounded-panel border border-line bg-white p-5 shadow-soft lg:col-span-2">
            <h2 className="mb-3 text-sm font-black text-scania-navy">دفتر حساب غیرقابل حذف (Wallet Ledger)</h2>
            {wallet?.transactions?.length ? (
              <div className="divide-y divide-line text-xs">
                {wallet.transactions.map((t) => (
                  <div key={t.id} className="flex items-center justify-between py-2.5">
                    <span>{t.reason}</span>
                    <strong className={`tabular-nums ${t.amountToman >= 0 ? 'text-emerald-700' : 'text-scania-red'}`}>
                      {t.amountToman >= 0 ? '+' : ''}
                      {t.amountToman.toLocaleString('fa-IR')} تومان
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-muted">تراکنشی در کیف پول ثبت نشده است.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'cooperation' && (
        <div className="space-y-5 rounded-panel border border-line bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <h2 className="text-base font-black text-scania-navy">
                {isEn ? 'Sales Cooperation & Partner Panel' : 'پنل اختصاصی همکاری در فروش اسکانیاچی'}
              </h2>
              <p className="mt-1 text-xs leading-6 text-ink-soft">
                {isEn ? settings.cooperationPage.panelWelcomeEn : settings.cooperationPage.panelWelcomeFa}
              </p>
            </div>
            <span
              className={`rounded-full px-3.5 py-1 text-xs font-extrabold ${
                coop?.user?.isPartnerApproved
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {coop?.user?.isPartnerApproved
                ? isEn ? 'Approved Partner' : 'همکار تأییدشده'
                : isEn ? 'Standard Account' : 'کاربر عادی / در انتظار تأیید'}
            </span>
          </div>

          {coop?.applications?.length ? (
            <div className="space-y-2.5">
              <h3 className="text-xs font-black text-scania-navy">
                {isEn ? 'Your Cooperation Applications' : 'سوابق درخواست همکاری شما'}
              </h3>
              {coop.applications.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-canvas p-3.5 text-xs">
                  <div>
                    <strong>{a.companyName || a.activityType || 'درخواست همکاری'}</strong>
                    {a.city && <span className="mx-2 text-ink-muted">· {a.city}</span>}
                    {a.adminNote && <div className="mt-1 text-[11px] text-ink-soft">یادداشت مدیریت: {a.adminNote}</div>}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      a.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : a.status === 'REJECTED'
                          ? 'bg-red-100 text-scania-red'
                          : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {a.status === 'APPROVED' ? 'تأییدشده' : a.status === 'REJECTED' ? 'ردشده' : 'در حال بررسی'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-blue-200 bg-scania-ice p-4 text-xs">
              <p className="mb-3 leading-6 text-scania-navy">
                {isEn
                  ? 'You have not submitted a cooperation request yet. Apply now to unlock partner benefits.'
                  : 'هنوز درخواست همکاری در فروش ثبت نکرده‌اید. می‌توانید همین الان فرم همکاری را تکمیل کنید.'}
              </p>
              <Link
                href="/cooperation"
                className="inline-flex rounded-full bg-scania-blue px-4 py-2 font-extrabold text-white"
              >
                {isEn ? 'Apply for Cooperation' : 'ثبت درخواست همکاری در فروش'}
              </Link>
            </div>
          )}
        </div>
      )}

      {tab === 'loyalty' && (
        <div className="rounded-panel border border-line bg-white p-6 shadow-soft">
          <h2 className="mb-2 text-base font-black text-scania-navy">باشگاه مشتریان اسکانیاچی</h2>
          <p className="text-xs leading-7 text-ink-soft">
            به ازای هر ۱٬۰۰۰٬۰۰۰ تومان خرید موفق، ۱ امتیاز به حساب شما افزوده می‌شود. امتیازهای انباشته‌شده قابل تبدیل به اعتبار خرید یا کد تخفیف اختصاصی هستند.
          </p>
        </div>
      )}
    </div>
  );
}
