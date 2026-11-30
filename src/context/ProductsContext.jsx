import { createContext, useContext, useEffect, useState } from "react";
import { fetchShopProducts } from "../lib/products";
import { isDemo, isSupabaseConfigured } from "../lib/supabase";

const ProductsContext = createContext(null);

/** Loads the shop's products once; every shop page reads from here. */
export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured && !isDemo) {
      setError("The shop isn't connected to its database yet.");
      setLoading(false);
      return;
    }
    fetchShopProducts()
      .then(setProducts)
      .catch((e) => setError(e.message || "Products couldn't be loaded."))
      .finally(() => setLoading(false));
  }, []);

  return <ProductsContext.Provider value={{ products, loading, error }}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error("useProducts must be used within a ProductsProvider");
  return ctx;
}
