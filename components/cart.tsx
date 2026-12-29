"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  key: string; // productId or productId:variationId
  productId: number;
  slug: string;
  name: string;
  variant?: string;
  price: number;
  image?: string;
  qty: number;
};

type Ctx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (l: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "zf-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) setLines(JSON.parse(s));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  const add = useCallback((l: Omit<CartLine, "qty">, qty = 1) => {
    const safeQty = Math.max(1, Math.min(999, Math.floor(Number(qty) || 1)));
    setLines((cur) => {
      const i = cur.findIndex((x) => x.key === l.key);
      if (i >= 0) {
        const n = [...cur];
        n[i] = { ...n[i], qty: Math.min(999, n[i].qty + safeQty) };
        return n;
      }
      return [...cur, { ...l, qty: safeQty }];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback(
    (key: string, qty: number) => {
      const n = Math.floor(Number(qty) || 0);
      setLines((cur) => (n <= 0 ? cur.filter((x) => x.key !== key) : cur.map((x) => (x.key === key ? { ...x, qty: Math.min(999, n) } : x))));
    },
    []
  );
  const remove = useCallback((key: string) => setLines((cur) => cur.filter((x) => x.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({
      lines,
      count: lines.reduce((a, b) => a + b.qty, 0),
      subtotal: lines.reduce((a, b) => a + b.qty * b.price, 0),
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
    }),
    [lines, open, add, setQty, remove, clear]
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
