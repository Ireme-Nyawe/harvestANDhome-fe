"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import type { Product } from "@/types/marketplace";

export type CartLine = { product: Product; quantity: number };
type CartState = { lines: CartLine[]; notice: string };
type CartContextValue = CartState & {
  itemCount: number;
  total: number;
  add: (product: Product) => boolean;
  setQuantity: (productId: string, quantity: number) => void;
  refreshProducts: (products: Product[]) => void;
  remove: (productId: string) => void;
  clear: () => void;
  dismissNotice: () => void;
};

const STORAGE_KEY = "harvest-home-cart";
const serverState: CartState = { lines: [], notice: "" };
let state: CartState = serverState;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function getServerSnapshot(): CartState {
  return serverState;
}

function publish(next: CartState) {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next.lines));
    } catch (cause) {
      console.error("Could not persist the shopping cart.", cause);
      next = { ...next, notice: "Cart changes are only saved in this tab. Keep it open until checkout." };
    }
  }
  state = next;
  listeners.forEach((listener) => listener());
}

function add(product: Product) {
  if (product.stock < 1) {
    publish({ ...state, notice: `${product.name} is currently out of stock.` });
    return false;
  }
  if (state.lines.some((line) => line.product.seller !== product.seller)) {
    publish({ ...state, notice: "Your cart is for one seller at a time. Place this order first, then start a separate order for another seller." });
    return false;
  }
  const found = state.lines.find((line) => line.product.id === product.id);
  if (found && found.quantity >= product.stock) {
    publish({ ...state, notice: `Only ${product.stock} ${product.name} available in stock.` });
    return false;
  }
  const lines = found
    ? state.lines.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line)
    : [...state.lines, { product, quantity: 1 }];
  publish({ lines, notice: "Added to your cart." });
  return true;
}

function setQuantity(productId: string, quantity: number) {
  const lines = quantity <= 0
    ? state.lines.filter((line) => line.product.id !== productId)
    : state.lines.map((line) => line.product.id === productId
      ? { ...line, quantity: Math.min(Math.floor(quantity), line.product.stock) }
      : line);
  publish({ ...state, lines: lines.filter((line) => line.quantity > 0), notice: "" });
}

function refreshProducts(products: Product[]) {
  const current = new Map(products.map((product) => [product.id, product]));
  const lines = state.lines.map((line) => {
    const product = current.get(line.product.id);
    return product ? { ...line, product, quantity: Math.min(line.quantity, product.stock) } : line;
  }).filter((line) => line.quantity > 0);
  publish({ ...state, lines, notice: "" });
}

function remove(productId: string) {
  publish({ ...state, lines: state.lines.filter((line) => line.product.id !== productId), notice: "" });
}

function clear() {
  publish({ lines: [], notice: "" });
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const cart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const parsed: unknown = JSON.parse(stored);
      if (!Array.isArray(parsed)) throw new Error("Saved cart data is not a list.");
      const validLines = parsed.filter(isCartLine);
      const seller = validLines[0]?.product.seller;
      const seen = new Set<string>();
      const lines = validLines.filter((line) => {
        if (line.product.seller !== seller || seen.has(line.product.id)) return false;
        seen.add(line.product.id);
        return true;
      });
      state = { lines, notice: "" };
      listeners.forEach((listener) => listener());
    } catch (cause) {
      console.error("Could not restore the saved cart.", cause);
    }
  }, []);

  const dismissNotice = useCallback(() => publish({ ...state, notice: "" }), []);
  const value = useMemo<CartContextValue>(() => ({
    ...cart,
    itemCount: cart.lines.reduce((sum, line) => sum + line.quantity, 0),
    total: cart.lines.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0),
    add,
    setQuantity,
    refreshProducts,
    remove,
    clear,
    dismissNotice,
  }), [cart, dismissNotice]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider.");
  return value;
}

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object" || !("product" in value) || !("quantity" in value)) return false;
  const product = value.product;
  return Boolean(
    product &&
    typeof product === "object" &&
    "id" in product && typeof product.id === "string" &&
    "seller" in product && typeof product.seller === "string" &&
    "name" in product && typeof product.name === "string" &&
    "price" in product && typeof product.price === "string" &&
    "stock" in product && typeof product.stock === "number" &&
    typeof value.quantity === "number" && Number.isInteger(value.quantity) && value.quantity > 0,
  );
}
