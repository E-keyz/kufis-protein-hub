import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { ProductsProvider } from "./context/ProductsContext";
import ShopLayout from "./components/ShopLayout";
import Home from "./pages/Home";
import ProductPage from "./pages/ProductPage";
import Checkout from "./pages/Checkout";

// The admin panel is loaded only when someone opens /admin, so shoppers never download it.
const AdminLayout = lazy(() => import("./admin/AdminLayout"));
const AdminProducts = lazy(() => import("./admin/AdminProducts"));
const ProductForm = lazy(() => import("./admin/ProductForm"));
const AdminTestimonials = lazy(() => import("./admin/AdminTestimonials"));

function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <h1 className="font-display text-4xl text-ink">This page doesn't exist</h1>
      <p className="mt-3 text-ink-soft">The link may be old or mistyped.</p>
      <Link to="/" className="btn-primary mt-8">
        Go to the shop
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <ProductsProvider>
              <CartProvider>
                <ShopLayout />
              </CartProvider>
            </ProductsProvider>
          }
        >
          <Route path="/" element={<Home />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="/admin"
          element={
            <Suspense fallback={<div className="py-24 text-center text-ink-soft">Loading…</div>}>
              <AdminLayout />
            </Suspense>
          }
        >
          <Route index element={<AdminProducts />} />
          <Route path="new" element={<ProductForm />} />
          <Route path="edit/:id" element={<ProductForm key="edit" />} />
          <Route path="testimonials" element={<AdminTestimonials />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
