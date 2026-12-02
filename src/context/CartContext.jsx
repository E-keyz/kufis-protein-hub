import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const KEY = "kufis-cart";

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    // Carts saved before per-kg pricing existed: work it out from the unit.
    return saved.map((i) => (i.sold_by ? i : { ...i, sold_by: /^\s*(per\s+)?1?\s*kg\s*$/i.test(i.unit || "") ? "kg" : "unit" }));
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(load); // { id, slug, name, price, unit, image, qty }
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(0); // bumps the cart icon when something is added

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  function addItem(product, qty = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i));
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          unit: product.unit,
          sold_by: product.sold_by,
          weight_min: product.weight_min,
          weight_max: product.weight_max,
          lead_time: product.lead_time,
          image: product.images?.[0] || "",
          qty,
        },
      ];
    });
    setPulse((n) => n + 1);
  }

  const removeItem = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  const updateQty = (id, qty) =>
    setItems((prev) => (qty < 1 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i))));
  const clear = () => setItems([]);

  // Per-kg lines count as one item each (2 kg of beef is one thing in the cart, not two).
  const count = useMemo(() => items.reduce((sum, i) => sum + (i.sold_by === "kg" ? 1 : i.qty), 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.qty * i.price, 0), [items]);

  const value = { items, addItem, removeItem, updateQty, clear, count, subtotal, open, setOpen, pulse };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
