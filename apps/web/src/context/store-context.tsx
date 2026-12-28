'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CurrencyCode, FxRatesSnapshot, LocaleCode } from '@scaniachi/shared';
import type { CategoryDto, ProductDto } from '@/lib/api/types';
import { API_BASE } from '@/lib/api/client';
import { mergeSiteSettings, type SiteSettingsMap } from '@/lib/site-settings';

export interface CartEntry {
  product: Pick<ProductDto, 'id' | 'slug' | 'titleFa' | 'titleEn' | 'titleAr' | 'partNumber' | 'priceToman' | 'stockQty'>;
  quantity: number;
}

export interface AuthUserProfile {
  id: string;
  phone: string;
  email?: string | null;
  fullName: string;
  role: string;
  isPartnerApproved: boolean;
  partnerCompanyName?: string | null;
  loyaltyPoints: number;
  walletBalanceToman: number;
  lastAddress?: {
    recipientName: string;
    recipientPhone: string;
    province: string;
    city: string;
    fullAddress: string;
    preferredCarrier?: string | null;
  } | null;
}

interface StoreContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  locale: LocaleCode;
  setLocale: (l: LocaleCode) => void;
  isEn: boolean;
  fx: FxRatesSnapshot;
  settings: SiteSettingsMap;
  categories: CategoryDto[];
  user: AuthUserProfile | null;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartEntry[];
  cartCount: number;
  cartSubtotalToman: number;
  addToCart: (product: CartEntry['product'], qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  children,
  initialFx,
  initialSettings,
  initialCategories,
}: {
  children: React.ReactNode;
  initialFx: FxRatesSnapshot;
  initialSettings?: SiteSettingsMap;
  initialCategories?: CategoryDto[];
}) {
  const [currency, setCurrency] = useState<CurrencyCode>('IRT');
  const [locale, setLocale] = useState<LocaleCode>('fa');
  const [fx, setFx] = useState<FxRatesSnapshot>(initialFx);
  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const refreshUser = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' });
      if (res.ok) {
        setUser((await res.json()) as AuthUserProfile);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  };

  const logout = async () => {
    try {
      await fetch(`${API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' });
    } catch {
      // Ignore network errors on logout
    }
    setUser(null);
  };

  useEffect(() => {
    fetch(`${API_BASE}/fx/rates`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.snapshot?.USD) setFx(d.snapshot);
      })
      .catch(() => {});
    refreshUser();
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('scaniachi_cart_v1');
      if (saved) setCart(JSON.parse(saved) as CartEntry[]);
      const savedLoc = localStorage.getItem('scaniachi_locale_v1');
      if (savedLoc === 'en' || savedLoc === 'fa') setLocale(savedLoc);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('scaniachi_cart_v1', JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('scaniachi_locale_v1', locale);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.dir = locale === 'en' ? 'ltr' : 'rtl';
    document.documentElement.lang = locale;
    document.title =
      locale === 'en'
        ? 'ScaniaChi | Genuine European Used Scania Truck Parts'
        : 'اسکانیاچی | فروشگاه تخصصی قطعات استوک اصلی اسکانیا';
  }, [locale]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((curr) => (curr === msg ? null : curr)), 2600);
  };

  const addToCart = (product: CartEntry['product'], qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(product.stockQty || 10, i.quantity + qty) }
            : i,
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    showToast(
      locale === 'en'
        ? `"${product.titleEn || product.titleFa}" added to cart.`
        : `«${product.titleFa}» به سبد خرید اضافه شد.`,
    );
  };

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i)),
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const settings = useMemo(() => mergeSiteSettings(initialSettings), [initialSettings]);
  const categories = initialCategories ?? [];

  const value = useMemo<StoreContextValue>(
    () => ({
      currency,
      setCurrency,
      locale,
      setLocale,
      isEn: locale === 'en',
      fx,
      settings,
      categories,
      user,
      refreshUser,
      logout,
      cart,
      cartCount: cart.reduce((acc, i) => acc + i.quantity, 0),
      cartSubtotalToman: cart.reduce((acc, i) => acc + i.product.priceToman * i.quantity, 0),
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      authModalOpen,
      setAuthModalOpen,
      toastMessage,
      showToast,
    }),
    [currency, locale, fx, settings, categories, user, cart, authModalOpen, toastMessage],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 left-5 z-50 rounded-xl bg-scania-navy px-4 py-3 text-sm font-bold text-white shadow-float md:bottom-6"
        >
          {toastMessage}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
