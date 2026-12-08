import { useEffect, useState } from "react";

export type ShopCartItem = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  weightGrams: number;
  priceToman: number;
  quantity: number;
};

const STORAGE_KEY = "pesteonline_shop_cart_v1";
const EVENT_NAME = "pesteonline:shop-cart-change";

function readCart(): ShopCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter((item) =>
      item && typeof item.variantId === "string" &&
      Number.isFinite(item.priceToman) && Number.isFinite(item.quantity)
    ) : [];
  } catch {
    return [];
  }
}

function writeCart(items: ShopCartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function useShopCart() {
  const [items, setItems] = useState<ShopCartItem[]>(readCart);

  useEffect(() => {
    const sync = () => setItems(readCart());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const addItem = (item: Omit<ShopCartItem, "quantity">) => {
    const current = readCart();
    const found = current.find((entry) => entry.variantId === item.variantId);
    writeCart(found
      ? current.map((entry) => entry.variantId === item.variantId
        ? { ...entry, quantity: entry.quantity + 1 } : entry)
      : [...current, { ...item, quantity: 1 }]);
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    const current = readCart();
    writeCart(quantity <= 0
      ? current.filter((entry) => entry.variantId !== variantId)
      : current.map((entry) => entry.variantId === variantId
        ? { ...entry, quantity: Math.min(99, quantity) } : entry));
  };

  const removeItem = (variantId: string) => {
    writeCart(readCart().filter((entry) => entry.variantId !== variantId));
  };

  const clearCart = () => writeCart([]);

  return {
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.priceToman * item.quantity, 0),
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}

export const formatToman = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value || 0);
