'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatMoney } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { API_BASE } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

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
  const { currency, locale, isEn, settings, fx, showToast } = useStore();
  const [tab, setTab] = useState<'orders' | 'wallet' | 'cooperation' | 'loyalty'>('orders');
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [coop, setCoop] = useState<CoopInfo | null>(null);
  const [unauth, setUnauth] = useState(false);
  const [depositAmount, setDepositAmount] = useState('5000000');
  const [withdrawForm, setWithdrawForm] = useState({ amountToman: '500000', iban: '', accountHolder: '' });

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
    try {
      const res = await fetch(`${API_BASE}/wallet/deposit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ amountToman: Number(depositAmount) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      showToast(`درخواست شارژ کیف پول ایجاد شد (کد: ${data.authority})`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در شارژ کیف پول');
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
          <h1 className="text-2xl font-black text-scania-navy">پنل مشتری و همکار اسکانیاچی</h1>
          <p className="text-xs text-ink-muted">مدیریت سفارش‌ها، فاکتورهای چاپ‌پذیر، کیف پول و امتیاز باشگاه مشتریان</p>
        </div>
        <Link href="/admin" className="rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-scania-navy hover:border-scania-blue">
          ورود به پنل مدیریت ←
        </Link>
      </div>

      {/* KPI Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-panel border border-line bg-white p-5 shadow-soft">
          <span className="text-xs text-ink-muted">موجودی نقدی کیف پول</span>
          <strong className="mt-1 block text-xl font-black text-scania-navy tabular-nums">
            {formatMoney(wallet?.balanceToman ?? 0, currency, fx, locale)}
          </strong>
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
          <form onSubmit={handleDeposit} className="rounded-panel border border-line bg-white p-5 shadow-soft">
            <h2 className="mb-3 text-sm font-black text-scania-navy">شارژ آنلاین کیف پول</h2>
            <input
              type="number"
              min={100000}
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              className="mb-3 w-full rounded-xl border border-line bg-surface-canvas px-3.5 py-2.5 font-mono text-sm outline-none focus:border-scania-blue"
            />
            <button type="submit" className="w-full rounded-full bg-scania-blue py-2.5 text-xs font-extrabold text-white">
              شارژ از درگاه بانکی
            </button>
          </form>

          <form onSubmit={handleWithdraw} className="space-y-2.5 rounded-panel border border-line bg-white p-5 shadow-soft">
            <h2 className="text-sm font-black text-scania-navy">درخواست برداشت به شبا (IBAN)</h2>
            <input required placeholder="مبلغ برداشت (تومان)" type="number" value={withdrawForm.amountToman} onChange={(e) => setWithdrawForm({ ...withdrawForm, amountToman: e.target.value })} className="w-full rounded-xl border border-line bg-surface-canvas px-3 py-2 text-xs" />
            <input required dir="ltr" placeholder="IR000000000000000000000000" value={withdrawForm.iban} onChange={(e) => setWithdrawForm({ ...withdrawForm, iban: e.target.value })} className="w-full rounded-xl border border-line bg-surface-canvas px-3 py-2 text-left font-mono text-xs" />
            <input required placeholder="نام صاحب حساب" value={withdrawForm.accountHolder} onChange={(e) => setWithdrawForm({ ...withdrawForm, accountHolder: e.target.value })} className="w-full rounded-xl border border-line bg-surface-canvas px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-full bg-scania-navy py-2.5 text-xs font-extrabold text-white">
              ثبت درخواست برداشت
            </button>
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
