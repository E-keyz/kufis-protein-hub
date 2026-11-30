// Reads and writes customer testimonials for the home page and the admin panel.
// Live: Supabase. Practice mode (your computer, Supabase not connected): this browser's storage.
import { supabase, isDemo } from "./supabase";

const DEMO_KEY = "kufis-demo-testimonials";

// Practice-mode examples only, so the section has something to show while you try the admin.
// They never appear on the live site: real testimonials are added from the admin panel.
const PRACTICE = [
  { name: "Aisha", area: "Nassarawa GRA", rating: 5, quote: "The prawns came properly frozen and cleaned. I didn't have to do anything but cook." },
  { name: "Hauwa", area: "Tarauni", rating: 5, quote: "I order my month's chicken and turkey in one go now. Delivery was on time and well packed." },
  { name: "Chidinma", area: "Sabon Gari", rating: 4, quote: "Ordering on WhatsApp is so easy. They confirmed my order in minutes." },
].map((t, i) => ({
  id: `practice-${i + 1}`,
  is_published: true,
  created_at: new Date(Date.now() - i * 3600000).toISOString(),
  ...t,
}));

function demoRead() {
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_KEY) || "null");
    if (Array.isArray(saved)) return saved;
  } catch {
    /* ignore */
  }
  localStorage.setItem(DEMO_KEY, JSON.stringify(PRACTICE));
  return [...PRACTICE];
}
const demoWrite = (rows) => localStorage.setItem(DEMO_KEY, JSON.stringify(rows));
const newest = (rows) => [...rows].sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));

const normalize = (r) => ({
  id: r.id,
  name: r.name || "",
  area: r.area || "",
  quote: r.quote || "",
  rating: Math.min(5, Math.max(1, Number(r.rating) || 5)),
  is_published: r.is_published !== false,
  created_at: r.created_at,
  updated_at: r.updated_at,
});

/** What visitors see on the home page. */
export async function fetchPublishedTestimonials() {
  if (isDemo) return newest(demoRead()).filter((t) => t.is_published).map(normalize);
  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(normalize);
}

/** Admin: every testimonial, including hidden ones. */
export async function fetchAllTestimonials() {
  if (isDemo) return newest(demoRead()).map(normalize);
  const { data, error } = await supabase.from("testimonials").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(normalize);
}

/** Creates (no id) or updates (with id) a testimonial. Returns the saved row. */
export async function saveTestimonial(t) {
  const row = {
    name: t.name.trim(),
    area: t.area.trim() || null,
    quote: t.quote.trim(),
    rating: t.rating,
    is_published: t.is_published,
  };
  if (isDemo) {
    const rows = demoRead();
    const now = new Date().toISOString();
    if (t.id) {
      const saved = { ...rows.find((r) => r.id === t.id), ...row, updated_at: now };
      demoWrite(rows.map((r) => (r.id === t.id ? saved : r)));
      return normalize(saved);
    }
    const saved = { ...row, id: crypto.randomUUID(), created_at: now, updated_at: now };
    demoWrite([saved, ...rows]);
    return normalize(saved);
  }
  const query = t.id
    ? supabase.from("testimonials").update(row).eq("id", t.id).select().single()
    : supabase.from("testimonials").insert(row).select().single();
  const { data, error } = await query;
  if (error) throw error;
  return normalize(data);
}

export async function setTestimonialPublished(id, is_published) {
  if (isDemo) {
    demoWrite(demoRead().map((r) => (r.id === id ? { ...r, is_published } : r)));
    return;
  }
  const { error } = await supabase.from("testimonials").update({ is_published }).eq("id", id);
  if (error) throw error;
}

export async function deleteTestimonial(id) {
  if (isDemo) {
    demoWrite(demoRead().filter((r) => r.id !== id));
    return;
  }
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) throw error;
}
