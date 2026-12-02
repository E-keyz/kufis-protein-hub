import { useEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import Header, { AnnouncementBar } from "./Header";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import WhatsAppFloat from "./WhatsAppFloat";
import { useScrollReveal } from "../lib/motion";
import { installWhatsAppTracking } from "../lib/track";

/**
 * Scrolls to #sections on links like "/#shop", and to the top on a new page.
 * Quiet URL updates (typing in search, picking a filter) use "replace" and don't scroll.
 */
function ScrollManager() {
  const { key, hash } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (type === "REPLACE") return;
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    let tries = 0;
    const id = setInterval(() => {
      const el = document.getElementById(hash.slice(1));
      if (el || ++tries > 20) {
        clearInterval(id);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
    return () => clearInterval(id);
  }, [key]);
  return null;
}

export default function ShopLayout() {
  const { pathname } = useLocation();
  useScrollReveal(pathname);
  useEffect(() => installWhatsAppTracking(), []);
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <ScrollManager />
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloat />
    </div>
  );
}
