// Counts WhatsApp button clicks so the owner can see them on the admin dashboard.
// Live: one row per click in Supabase (visitors can only add, never read).
// Practice mode: kept in this browser.
import { supabase, isDemo, isSupabaseConfigured } from "./supabase";

const DEMO_KEY = "kufis-demo-wa-clicks";

/** Friendly names for the buttons, shown on the dashboard. */
export const SOURCE_LABEL = {
  checkout: "Checkout: send order",
  product: "Product page: order just this",
  "product-soldout": "Product page: ask when back",
  header: "Header button",
  float: "Floating chat button",
  footer: "Footer button",
  hero: "Carousel: build your package",
  bank: "Protein Bank: order your package",
  bulk: "Bulk orders",
  about: "About us: chat with us",
  search: "Search: ask about an item",
  error: "Shop error: order on WhatsApp",
  other: "Other",
};

export function trackWhatsAppClick(source = "other", productSlug = null) {
  const row = {
    source: String(source).slice(0, 40),
    path: window.location.pathname.slice(0, 200),
    product_slug: productSlug ? String(productSlug).slice(0, 120) : null,
  };
  try {
    if (isDemo) {
      const list = JSON.parse(localStorage.getItem(DEMO_KEY) || "[]");
      list.push({ ...row, created_at: new Date().toISOString() });
      localStorage.setItem(DEMO_KEY, JSON.stringify(list.slice(-5000)));
      return;
    }
    if (!isSupabaseConfigured) return;
    // Fire and forget: a failed count must never get in the way of the customer's message.
    supabase.from("whatsapp_clicks").insert(row).then(() => {}, () => {});
  } catch {
    /* ignore */
  }
}

/**
 * Counts clicks on any WhatsApp link on the shop. Tag a link with data-wa="header" (and
 * data-wa-product="slug") to say which button it was; untagged links count as "other".
 */
export function installWhatsAppTracking() {
  const onClick = (e) => {
    const a = e.target.closest?.('a[href^="https://wa.me/"]');
    if (!a || a.dataset.waManual) return;
    trackWhatsAppClick(a.dataset.wa || "other", a.dataset.waProduct || null);
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

/** Admin: clicks in the last `days` days, plus the all-time total. */
export async function fetchWhatsAppClicks(days = 30) {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  if (isDemo) {
    const list = JSON.parse(localStorage.getItem(DEMO_KEY) || "[]");
    return { rows: list.filter((r) => r.created_at >= since), total: list.length };
  }
  const [recent, all] = await Promise.all([
    supabase.from("whatsapp_clicks").select("created_at, source, product_slug").gte("created_at", since).order("created_at", { ascending: false }).limit(10000),
    supabase.from("whatsapp_clicks").select("id", { count: "exact", head: true }),
  ]);
  if (recent.error) throw recent.error;
  if (all.error) throw all.error;
  return { rows: recent.data || [], total: all.count ?? (recent.data || []).length };
}
