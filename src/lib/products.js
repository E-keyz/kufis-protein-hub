// One place that reads and writes products, for both the shop and the admin panel.
// Live: Supabase. Demo (your computer, Supabase not connected yet): this browser's storage.
import { supabase, isDemo, IMAGE_BUCKET } from "./supabase";
import { SEED_PRODUCTS } from "../data/products";

const DEMO_KEY = "kufis-demo-products";

function demoRead() {
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_KEY) || "null");
    if (Array.isArray(saved)) return saved;
  } catch {
    /* ignore broken storage */
  }
  localStorage.setItem(DEMO_KEY, JSON.stringify(SEED_PRODUCTS));
  return [...SEED_PRODUCTS];
}
function demoWrite(rows) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(rows));
  } catch {
    throw new Error("This browser's storage is full. Remove a few demo photos and try again.");
  }
}
const newest = (rows) => [...rows].sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));

/** Fills any missing fields so the UI never has to guard against nulls. */
export function normalize(row) {
  return {
    id: row.id,
    slug: row.slug || row.id,
    name: row.name || "",
    category: row.category || "",
    price: Number(row.price) || 0,
    // Older rows may only say "1kg": treat those as priced per kg.
    sold_by: row.sold_by || (/^\s*(per\s+)?1?\s*kg\s*$/i.test(row.unit || "") ? "kg" : "unit"),
    unit: String(row.unit || "").replace(/^\s*per\s+/i, ""),
    weight_min: row.weight_min != null ? Number(row.weight_min) : null,
    weight_max: row.weight_max != null ? Number(row.weight_max) : null,
    lead_time: row.lead_time || "today",
    badge: row.badge || "",
    description: row.description || "",
    origin: row.origin || "",
    nutrition: Array.isArray(row.nutrition) ? row.nutrition : [],
    images: row.images || [],
    status: row.status || "available",
    is_featured: Boolean(row.is_featured),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/** What shoppers see: available and sold-out products (hidden ones stay out). */
export async function fetchShopProducts() {
  if (isDemo) return newest(demoRead()).filter((p) => p.status !== "hidden").map(normalize);
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .in("status", ["available", "sold_out"])
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(normalize);
}

/** Admin: every product, including hidden ones. */
export async function fetchAllProducts() {
  if (isDemo) return newest(demoRead()).map(normalize);
  const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(normalize);
}

export async function fetchProduct(id) {
  if (isDemo) {
    const row = demoRead().find((p) => p.id === id);
    if (!row) throw new Error("This product no longer exists.");
    return normalize(row);
  }
  const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("This product no longer exists.");
  return normalize(data);
}

export async function slugTaken(slug, exceptId) {
  if (isDemo) return demoRead().some((p) => p.slug === slug && p.id !== exceptId);
  const { data } = await supabase.from("products").select("id").eq("slug", slug).neq("id", exceptId).limit(1);
  return Boolean(data && data.length);
}

/** Creates or replaces a product (matched on id). */
export async function saveProduct(product) {
  if (isDemo) {
    const rows = demoRead();
    const i = rows.findIndex((p) => p.id === product.id);
    const now = new Date().toISOString();
    if (i === -1) rows.push({ ...product, created_at: now, updated_at: now });
    else rows[i] = { ...rows[i], ...product, updated_at: now };
    demoWrite(rows);
    return;
  }
  const { error } = await supabase.from("products").upsert(product);
  if (error) throw error;
}

export async function updateProduct(id, changes) {
  if (isDemo) {
    demoWrite(demoRead().map((p) => (p.id === id ? { ...p, ...changes, updated_at: new Date().toISOString() } : p)));
    return;
  }
  const { error } = await supabase.from("products").update(changes).eq("id", id);
  if (error) throw error;
}

export async function deleteProduct(product) {
  if (isDemo) {
    demoWrite(demoRead().filter((p) => p.id !== product.id));
    return;
  }
  const { error } = await supabase.from("products").delete().eq("id", product.id);
  if (error) throw error;
  await deleteImages(product.images);
}

export function resetDemo() {
  localStorage.removeItem(DEMO_KEY);
}

/* ---------------- Photos ---------------- */

/** Shrinks a photo so uploads are quick and pages load fast on mobile data. */
async function compressImage(file, maxSize) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** Uploads one photo into the product's folder and returns its public address. */
export async function uploadImage(productId, file) {
  if (isDemo) {
    // Demo photos are kept small because they live in this browser's storage.
    const canvas = await compressImage(file, 700);
    return canvas.toDataURL("image/jpeg", 0.7);
  }
  const canvas = await compressImage(file, 1600);
  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read this photo"))), "image/jpeg", 0.8)
  );
  const path = `${productId}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw error;
  return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

function pathFromUrl(url) {
  const marker = `/${IMAGE_BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length).split("?")[0]);
}

/** Removes photos from storage. Ignores addresses that aren't ours (e.g. the starter photos). */
export async function deleteImages(urls) {
  if (isDemo || !urls?.length) return;
  const paths = urls.map(pathFromUrl).filter(Boolean);
  if (paths.length) await supabase.storage.from(IMAGE_BUCKET).remove(paths);
}
