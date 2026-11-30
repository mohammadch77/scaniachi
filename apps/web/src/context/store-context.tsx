'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CurrencyCode, FxRatesSnapshot, LocaleCode } from '@scaniachi/shared';
import type { ProductDto } from '@/lib/api/types';

export interface CartEntry {
  product: Pick<ProductDto, 'id' | 'slug' | 'titleFa' | 'titleAr' | 'partNumber' | 'priceToman' | 'stockQty'>;
  quantity: number;
}

interface StoreContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  locale: LocaleCode;
  setLocale: (l: LocaleCode) => void;
  fx: FxRatesSnapshot;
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
}: {
  children: React.ReactNode;
  initialFx: FxRatesSnapshot;
}) {
  const [currency, setCurrency] = useState<CurrencyCode>('IRT');
  const [locale, setLocale] = useState<LocaleCode>('fa');
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('scaniachi_cart_v1');
      if (saved) setCart(JSON.parse(saved) as CartEntry[]);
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
    showToast(`«${product.titleFa}» به سبد خرید اضافه شد.`);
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

  const value = useMemo<StoreContextValue>(
    () => ({
      currency,
      setCurrency,
      locale,
      setLocale,
      fx: initialFx,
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
    [currency, locale, initialFx, cart, authModalOpen, toastMessage],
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
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
