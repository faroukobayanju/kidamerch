import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { getProduct, type Product } from "@/data/products";
import { supabase } from "@/lib/supabase";
import { useCustomerAuth } from "@/lib/customer-auth";

export type CartLine = { id: string; variant: string | null; qty: number };

type StoreValue = {
  cart: CartLine[];
  wishlist: string[];
  cartCount: number;
  subtotal: number;
  /** Same as subtotal — shipping is quoted per location over WhatsApp. */
  total: number;
  lines: { line: CartLine; product: Product }[];
  addToCart: (product: Product, variant?: string | null, qty?: number) => void;
  setQty: (id: string, variant: string | null, qty: number) => void;
  removeLine: (id: string, variant: string | null) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isWished: (id: string) => boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  bump: number;
};

const StoreContext = createContext<StoreValue | null>(null);

const CART_KEY = "kida.cart";
const WISH_KEY = "kida.wishlist";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const { user } = useCustomerAuth();
  const [accountLoadedFor, setAccountLoadedFor] = useState<string | null>("guest");

  useEffect(() => {
    try {
      const c = localStorage.getItem(CART_KEY);
      const w = localStorage.getItem(WISH_KEY);
      if (c) setCart(JSON.parse(c));
      if (w) setWishlist(JSON.parse(w));
    } catch {
      /* ignore malformed storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    let active = true;
    if (!user) {
      try {
        const savedCart = localStorage.getItem(CART_KEY);
        const savedWishlist = localStorage.getItem(WISH_KEY);
        setCart(savedCart ? JSON.parse(savedCart) as CartLine[] : []);
        setWishlist(savedWishlist ? JSON.parse(savedWishlist) as string[] : []);
      } catch { /* ignore malformed guest storage */ }
      setAccountLoadedFor("guest");
      return () => { active = false; };
    }
    setAccountLoadedFor(null);
    if (!supabase) return () => { active = false; };
    void supabase.from("customer_profiles").select("cart, wishlist").eq("id", user.id).maybeSingle().then(({ data, error }) => {
      if (!active) return;
      if (error) console.error("[customer] Could not load saved bag:", error.message);
      if (data) {
        setCart(Array.isArray(data.cart) ? data.cart as CartLine[] : []);
        setWishlist(Array.isArray(data.wishlist) ? data.wishlist as string[] : []);
      }
      setAccountLoadedFor(user.id);
    });
    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) localStorage.setItem(CART_KEY, JSON.stringify(cart));
    if (user && accountLoadedFor === user.id && supabase) void supabase.from("customer_profiles").update({ cart }).eq("id", user.id);
  }, [cart, hydrated, user, accountLoadedFor]);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    if (user && accountLoadedFor === user.id && supabase) void supabase.from("customer_profiles").update({ wishlist }).eq("id", user.id);
  }, [wishlist, hydrated, user, accountLoadedFor]);

  const addToCart = useCallback((product: Product, variant: string | null = null, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.id === product.id && l.variant === variant);
      if (existing) {
        return prev.map((l) =>
          l.id === product.id && l.variant === variant ? { ...l, qty: l.qty + qty } : l,
        );
      }
      return [...prev, { id: product.id, variant, qty }];
    });
    setBump((b) => b + 1);
    toast.success("Added to cart", {
      description: `${product.name}${variant ? ` · ${variant}` : ""}`,
    });
  }, []);

  const setQty = useCallback((id: string, variant: string | null, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((l) => !(l.id === id && l.variant === variant))
        : prev.map((l) => (l.id === id && l.variant === variant ? { ...l, qty } : l)),
    );
  }, []);

  const removeLine = useCallback((id: string, variant: string | null) => {
    setCart((prev) => prev.filter((l) => !(l.id === id && l.variant === variant)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((product: Product) => {
    setWishlist((prev) => {
      if (prev.includes(product.id)) {
        toast("Removed from wishlist", { description: product.name });
        return prev.filter((x) => x !== product.id);
      }
      toast.success(user ? "Added to wishlist" : "Saved on this device", {
        description: user ? product.name : "Create an account to sync your wishlist across devices.",
      });
      return [...prev, product.id];
    });
  }, [user]);

  const isWished = useCallback((id: string) => wishlist.includes(id), [wishlist]);

  const value = useMemo<StoreValue>(() => {
    const lines = cart
      .map((line) => {
        const product = getProduct(line.id);
        return product ? { line, product } : null;
      })
      .filter(Boolean) as { line: CartLine; product: Product }[];

    const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.line.qty, 0);

    return {
      cart,
      wishlist,
      cartCount: cart.reduce((n, l) => n + l.qty, 0),
      lines,
      subtotal,
      total: subtotal,
      addToCart,
      setQty,
      removeLine,
      clearCart,
      toggleWishlist,
      isWished,
      cartOpen,
      setCartOpen,
      bump,
    };
  }, [
    cart,
    wishlist,
    addToCart,
    setQty,
    removeLine,
    clearCart,
    toggleWishlist,
    isWished,
    cartOpen,
    bump,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
