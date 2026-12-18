"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import type { CartItem, Product, ProductVariant } from "@/types";

const CART_STORAGE_KEY = "gezgin_cart_v1";

export interface FlyRequest {
  key: number;
  imageUrl: string;
  rect: { left: number; top: number; width: number; height: number };
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickOrderItem: CartItem | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickOrder: (product: Product, quantity?: number) => void;
  closeQuickOrder: () => void;
  addToCart: (
    product: Product,
    quantity?: number,
    showToast?: boolean,
    variant?: ProductVariant
  ) => void;
  /** Adds to cart, plays the pick-and-drop gift box animation, then opens the cart drawer */
  addToCartAnimated: (
    product: Product,
    quantity?: number,
    sourceEl?: HTMLElement | null,
    fallbackEl?: HTMLElement | null,
    variant?: ProductVariant
  ) => void;
  flyRequest: FlyRequest | null;
  finishFly: () => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickOrderItem, setQuickOrderItem] = useState<CartItem | null>(null);
  const [flyRequest, setFlyRequest] = useState<FlyRequest | null>(null);
  const flyActiveRef = useRef(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  const addToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      showToast = true,
      variant?: ProductVariant
    ) => {
      const chosenVolume = variant?.volume || product.volume;
      const chosenPrice = Number(variant?.price ?? product.price);
      const itemKey = `${product.id}::${chosenVolume}`;

      setItems((prev) => {
        const existing = prev.find((i) => i.productId === itemKey);
        if (existing) {
          return prev.map((i) =>
            i.productId === itemKey
              ? { ...i, quantity: i.quantity + quantity, price: chosenPrice }
              : i
          );
        }
        return [
          ...prev,
          {
            productId: itemKey,
            slug: product.slug,
            name: product.name,
            tagline: product.tagline,
            price: chosenPrice,
            volume: chosenVolume,
            image_url: product.image_url,
            quantity,
          },
        ];
      });

      if (showToast) {
        toast.success(`${product.name} (${chosenVolume}) added to your bag`, {
          description: `Quantity: ${quantity}`,
          action: {
            label: "View Bag",
            onClick: () => setIsCartOpen(true),
          },
        });
      }
    },
    []
  );

  const addToCartAnimated = useCallback(
    (
      product: Product,
      quantity = 1,
      sourceEl?: HTMLElement | null,
      fallbackEl?: HTMLElement | null,
      variant?: ProductVariant
    ) => {
      // Cart state updates instantly, so rapid taps never lose items
      addToCart(product, quantity, false, variant);

      if (typeof window === "undefined") return;

      // An animation is already running: just confirm with a toast
      if (flyActiveRef.current) {
        toast.success(`${product.name} added to your bag`);
        return;
      }

      const reduceMotion = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reduceMotion) {
        setIsCartOpen(true);
        return;
      }

      const vh = window.innerHeight;
      const source = [sourceEl, fallbackEl].find((el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.bottom > 64 && r.top < vh - 40;
      });

      if (!source) {
        setIsCartOpen(true);
        return;
      }

      const r = source.getBoundingClientRect();
      flyActiveRef.current = true;
      setFlyRequest({
        key: Date.now(),
        imageUrl: product.image_url || "/images/razmir.jpg",
        rect: { left: r.left, top: r.top, width: r.width, height: r.height },
      });
    },
    [addToCart]
  );

  const finishFly = useCallback(() => {
    flyActiveRef.current = false;
    setFlyRequest(null);
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.productId === productId);
      if (target) {
        toast.info(`${target.name} removed from your bag`);
      }
      return prev.filter((i) => i.productId !== productId);
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const openQuickOrder = useCallback((product: Product, quantity = 1) => {
    setQuickOrderItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      tagline: product.tagline,
      price: Number(product.price),
      volume: product.volume,
      image_url: product.image_url,
      quantity,
    });
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotal,
      isCartOpen,
      isSearchOpen,
      quickOrderItem,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      openQuickOrder,
      closeQuickOrder: () => setQuickOrderItem(null),
      addToCart,
      addToCartAnimated,
      flyRequest,
      finishFly,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      totalItems,
      subtotal,
      isCartOpen,
      isSearchOpen,
      quickOrderItem,
      openQuickOrder,
      addToCart,
      addToCartAnimated,
      flyRequest,
      finishFly,
      removeFromCart,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
