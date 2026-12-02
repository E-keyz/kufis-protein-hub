import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronLeft, ImagePlus, Loader2, Plus, Star, Trash2, X } from "lucide-react";
import { deleteImages, fetchProduct, saveProduct, slugTaken, uploadImage } from "../lib/products";
import { formatNaira, slugify } from "../lib/format";
import { CATEGORIES, STATUS_LABEL } from "../config";
import { LEAD_TIMES, leadLong, perKgGuide, perLabel, sizeLabel, unitWord } from "../lib/pricing";
import { Switch, useToast } from "./ui";

const UNITS = ["bird", "piece", "pack of 6", "pack of 7", "pack of 10", "tray", "carton"];
const BADGES = ["Fresh catch", "Prime cut", "Best seller", "New", "Party size"];
const NUTRITION = ["Calories", "Protein", "Fat", "Carbohydrates"].map((label) => ({ label, value: "" }));

// An unsaved new product is kept in this browser so a reload or closed tab never loses what was typed.
const DRAFT_KEY = "kufis-admin-new-product-draft";
const loadDraft = () => {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
  } catch {
    return null;
  }
};
const clearDraft = () => localStorage.removeItem(DRAFT_KEY);

const EMPTY = {
  name: "",
  category: CATEGORIES[0],
  price: "",
  sold_by: "kg",
  unit: "bird",
  weight_min: "",
  weight_max: "",
  lead_time: "today",
  badge: "",
  description: "",
  origin: "",
  nutrition: NUTRITION,
  images: [],
  status: "available",
  is_featured: false,
};

const card = "rounded-[28px] bg-white p-6 ring-1 ring-line sm:p-7";

export default function ProductForm() {
  const { id: editId } = useParams();
  const isEdit = Boolean(editId);
  const navigate = useNavigate();
  const toast = useToast();

  const [draft] = useState(() => (isEdit ? null : loadDraft()));
  const [productId] = useState(() => editId || draft?.id || crypto.randomUUID());
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(draft?.form || {}) }));
  const [original, setOriginal] = useState({ images: [], slug: null });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  // Photos uploaded in this visit that aren't saved to a product yet (cleaned up on cancel).
  const added = useRef(null);
  if (added.current === null) added.current = draft?.form?.images ? [...draft.form.images] : [];
  const restored = Boolean(draft?.form?.name || draft?.form?.images?.length);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (isEdit) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ id: productId, form }));
    } catch {
      /* storage full: skip the draft */
    }
  }, [isEdit, productId, form]);

  useEffect(() => {
    if (!editId) return;
    fetchProduct(editId)
      .then((p) => {
        setForm({
          name: p.name,
          category: p.category,
          price: String(p.price),
          sold_by: p.sold_by,
          unit: p.sold_by === "kg" ? "bird" : p.unit,
          weight_min: p.weight_min != null ? String(p.weight_min) : "",
          weight_max: p.weight_max != null ? String(p.weight_max) : "",
          lead_time: p.lead_time,
          badge: p.badge,
          description: p.description,
          origin: p.origin,
          nutrition: p.nutrition.length ? p.nutrition : NUTRITION,
          images: p.images,
          status: p.status,
          is_featured: p.is_featured,
        });
        setOriginal({ images: p.images, slug: p.slug });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [editId]);

  /* ----- photos ----- */
  const onFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    setError("");
    setUploading((n) => n + files.length);
    for (const file of files) {
      try {
        const url = await uploadImage(productId, file);
        added.current.push(url);
        setForm((f) => ({ ...f, images: [...f.images, url] }));
      } catch (e) {
        setError(`Couldn't upload ${file.name}: ${e.message}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };
  const move = (i, dir) =>
    setForm((f) => {
      const j = i + dir;
      if (j < 0 || j >= f.images.length) return f;
      const images = [...f.images];
      [images[i], images[j]] = [images[j], images[i]];
      return { ...f, images };
    });
  const makeCover = (i) => setForm((f) => ({ ...f, images: [f.images[i], ...f.images.filter((_, k) => k !== i)] }));
  const removeImage = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, k) => k !== i) }));

  /* ----- nutrition ----- */
  const setNutrition = (i, key, value) =>
    setForm((f) => ({ ...f, nutrition: f.nutrition.map((n, k) => (k === i ? { ...n, [key]: value } : n)) }));

  /* ----- save / cancel ----- */
  const cancel = async () => {
    const unsaved = added.current.filter((u) => !original.images.includes(u));
    if (unsaved.length) await deleteImages(unsaved);
    if (!isEdit) clearDraft();
    navigate("/admin");
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");
    if (uploading > 0) return setError("Wait for the photos to finish uploading.");
    if (!form.images.length) return setError("Add at least one photo so shoppers can see it.");
    const wMin = form.sold_by === "unit" && form.weight_min !== "" ? Number(form.weight_min) : null;
    const wMax = form.sold_by === "unit" && form.weight_max !== "" ? Number(form.weight_max) : null;
    if (wMin && wMax && wMax < wMin) return setError("The weight range is back to front: the second number should be the bigger one.");

    setSaving(true);
    try {
      let slug = original.slug;
      if (!slug) {
        slug = slugify(form.name) || productId.slice(0, 8);
        if (await slugTaken(slug, productId)) slug = `${slug}-${productId.slice(0, 4)}`;
      }
      await saveProduct({
        id: productId,
        slug,
        name: form.name.trim(),
        category: form.category,
        price: Number(form.price),
        sold_by: form.sold_by,
        unit: form.sold_by === "kg" ? "kg" : form.unit.trim().replace(/^per\s+/i, ""),
        weight_min: wMin,
        weight_max: wMax,
        lead_time: form.lead_time,
        badge: form.badge.trim() || null,
        description: form.description.trim() || null,
        origin: form.origin.trim() || null,
        nutrition: form.nutrition.filter((n) => n.label.trim() && n.value.trim()),
        images: form.images,
        status: form.status,
        is_featured: form.is_featured,
      });
      const removed = [...original.images, ...added.current].filter((u) => !form.images.includes(u));
      if (removed.length) await deleteImages(removed);
      if (!isEdit) clearDraft();
      toast(isEdit ? `Saved changes to ${form.name}` : `Added ${form.name} to the shop`);
      navigate("/admin");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="h-96 animate-pulse rounded-[28px] bg-white" />
      </div>
    );
  }

  const cover = form.images[0];
  // The form as the shop will read it, for the live labels and the preview card.
  const preview = {
    ...form,
    price: Number(form.price) || 0,
    unit: form.sold_by === "kg" ? "kg" : form.unit,
    weight_min: form.weight_min === "" ? null : Number(form.weight_min),
    weight_max: form.weight_max === "" ? null : Number(form.weight_max),
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <button onClick={cancel} className="inline-flex items-center gap-1 text-[15px] font-semibold text-ink-soft hover:text-navy">
        <ChevronLeft className="h-4 w-4" /> All products
      </button>
      <h1 className="mt-3 font-display text-4xl text-ink">{isEdit ? `Edit ${form.name || "product"}` : "Add a product"}</h1>
      {restored && !isEdit && (
        <p className="mt-2 text-sm font-medium text-navy">We restored your unsaved draft. Press Cancel to throw it away.</p>
      )}

      <form onSubmit={save} className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* Photos */}
          <section className={card}>
            <h2 className="font-display text-2xl text-ink">Photos</h2>
            <p className="mt-1 text-sm text-ink-soft">The first photo is the cover shoppers see. Large photos are shrunk automatically.</p>
            <div
              className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4"
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                onFiles(e.dataTransfer.files);
              }}
            >
              {form.images.map((src, i) => (
                <div key={src} className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-mist-soft ring-1 ring-line">
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  {i === 0 && <span className="absolute left-1/2 top-[22%] -translate-x-1/2 rounded-full bg-navy px-2.5 py-0.5 text-xs font-semibold text-white">Cover</span>}
                  <div className="absolute inset-x-2 bottom-2 flex justify-between rounded-full bg-ink/75 p-1 backdrop-blur">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="Move left" className="grid h-7 w-7 place-items-center rounded-full text-white hover:bg-white/20 disabled:opacity-30">
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => makeCover(i)} disabled={i === 0} title="Make cover" className="grid h-7 w-7 place-items-center rounded-full text-white hover:bg-white/20 disabled:opacity-30">
                      <Star className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === form.images.length - 1} title="Move right" className="grid h-7 w-7 place-items-center rounded-full text-white hover:bg-white/20 disabled:opacity-30">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => removeImage(i)} title="Remove photo" className="grid h-7 w-7 place-items-center rounded-full text-[#FFB4AC] hover:bg-white/20">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <label
                className={`grid aspect-[4/5] cursor-pointer place-items-center rounded-2xl border-2 border-dashed p-3 text-center text-sm font-semibold transition ${
                  dragOver ? "border-navy bg-mist-soft text-navy" : "border-mist-deep text-ink-soft hover:border-navy hover:text-navy"
                }`}
              >
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
                {uploading > 0 ? (
                  <span className="flex flex-col items-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin" /> Uploading {uploading}…
                  </span>
                ) : (
                  <span className="flex flex-col items-center gap-2">
                    <ImagePlus className="h-7 w-7" /> Add photos
                    <span className="text-xs font-normal text-ink-faint">or drop them here</span>
                  </span>
                )}
              </label>
            </div>
          </section>

          {/* Details */}
          <section className={`${card} grid gap-5 sm:grid-cols-2`}>
            <h2 className="font-display text-2xl text-ink sm:col-span-2">Details</h2>
            <div className="sm:col-span-2">
              <label htmlFor="name" className="label">Product name</label>
              <input id="name" required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Fresh Jumbo Prawns" className="field" />
            </div>
            <div className="sm:col-span-2">
              <span className="label">How is it priced?</span>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="How is it priced?">
                {[
                  { v: "kg", t: "Per kg", d: "e.g. beef, prawns, wings by weight" },
                  { v: "unit", t: "Per item or pack", d: "e.g. a whole bird, a pack of 7 wings" },
                ].map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    role="radio"
                    aria-checked={form.sold_by === o.v}
                    onClick={() => set("sold_by", o.v)}
                    className={`rounded-2xl px-4 py-3 text-left transition ${form.sold_by === o.v ? "bg-mist-soft ring-2 ring-navy" : "ring-1 ring-line hover:ring-navy"}`}
                  >
                    <span className="block font-semibold text-ink">{o.t}</span>
                    <span className="text-sm text-ink-soft">{o.d}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="price" className="label">Price (₦) {perLabel(preview)}</label>
              <input id="price" required type="number" min="0" step="50" inputMode="numeric" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="12000" className="field" />
              {form.price && <p className="mt-1 text-sm font-semibold text-navy">{formatNaira(form.price)} {perLabel(preview)}</p>}
            </div>
            {form.sold_by === "unit" && (
              <div>
                <label htmlFor="unit" className="label">Sold as</label>
                <input id="unit" required list="units" value={form.unit} onChange={(e) => set("unit", e.target.value)} placeholder="bird" className="field" />
                <datalist id="units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
                <p className="mt-1 text-xs text-ink-faint">Shoppers see &quot;{perLabel(preview)}&quot;.</p>
              </div>
            )}
            {form.sold_by === "unit" && (
              <div className="sm:col-span-2">
                <span className="label">Approximate weight per {unitWord(preview)} (kg)</span>
                <div className="flex items-center gap-2">
                  <input aria-label="Lightest, in kg" type="number" min="0" step="0.05" inputMode="decimal" value={form.weight_min} onChange={(e) => set("weight_min", e.target.value)} placeholder="1.6" className="field w-28" />
                  <span className="text-ink-soft">to</span>
                  <input aria-label="Heaviest, in kg" type="number" min="0" step="0.05" inputMode="decimal" value={form.weight_max} onChange={(e) => set("weight_max", e.target.value)} placeholder="1.8" className="field w-28" />
                  <span className="text-ink-soft">kg</span>
                </div>
                <p className="mt-1.5 text-sm text-ink-soft">
                  {sizeLabel(preview) ? (
                    <>
                      Shoppers see: <span className="font-semibold text-ink">{sizeLabel(preview)}</span>
                      {perKgGuide(preview) && <span className="ml-2 text-ink-faint">{perKgGuide(preview)}</span>}
                    </>
                  ) : (
                    "Optional, but it helps shoppers picture the size. Fill in one box if they are all about the same."
                  )}
                </p>
              </div>
            )}
            <div className="sm:col-span-2">
              <span className="label">When can customers get it?</span>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="When can customers get it?">
                {Object.entries(LEAD_TIMES).map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={form.lead_time === k}
                    onClick={() => set("lead_time", k)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      form.lead_time === k ? "bg-ink text-white" : "bg-shell text-ink-soft ring-1 ring-line hover:ring-navy"
                    }`}
                  >
                    {v.short}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-sm text-ink-soft">{leadLong(preview)} Pick a &quot;Ready in&quot; time for items you source after an order comes in.</p>
            </div>
            <div className="sm:col-span-2">
              <span className="label">Category</span>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => set("category", c)}
                    aria-pressed={form.category === c}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      form.category === c ? "bg-ink text-white" : "bg-shell text-ink-soft ring-1 ring-line hover:ring-navy"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="badge" className="label">Ribbon on the photo (optional)</label>
              <input id="badge" value={form.badge} onChange={(e) => set("badge", e.target.value)} placeholder="e.g. Fresh catch" maxLength={24} className="field" />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BADGES.map((b) => (
                  <button key={b} type="button" onClick={() => set("badge", form.badge === b ? "" : b)} className={`rounded-full px-3 py-1 text-xs font-semibold ${form.badge === b ? "bg-gold-soft text-[#6E4F16]" : "bg-shell text-ink-soft hover:text-navy"}`}>
                    {b}
                  </button>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="description" className="label">Description</label>
              <textarea id="description" rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What it is and how people like to cook it." className="field" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="origin" className="label">Where it comes from (optional)</label>
              <textarea id="origin" rows={2} value={form.origin} onChange={(e) => set("origin", e.target.value)} placeholder="Sourced from… delivered chilled within Kano State." className="field" />
            </div>
          </section>

          {/* Nutrition */}
          <section className={card}>
            <h2 className="font-display text-2xl text-ink">Nutrition per 100g</h2>
            <p className="mt-1 text-sm text-ink-soft">Optional. Empty rows aren't shown in the shop.</p>
            <div className="mt-5 space-y-2.5">
              {form.nutrition.map((n, i) => (
                <div key={i} className="flex gap-2">
                  <input aria-label="Nutrient" value={n.label} onChange={(e) => setNutrition(i, "label", e.target.value)} placeholder="Protein" className="field flex-1" />
                  <input aria-label="Amount" value={n.value} onChange={(e) => setNutrition(i, "value", e.target.value)} placeholder="24g" className="field w-32" />
                  <button type="button" onClick={() => set("nutrition", form.nutrition.filter((_, k) => k !== i))} className="grid w-11 shrink-0 place-items-center rounded-2xl text-ink-faint hover:bg-mist-soft hover:text-navy" aria-label="Remove row">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => set("nutrition", [...form.nutrition, { label: "", value: "" }])} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:underline">
              <Plus className="h-4 w-4" /> Add a row
            </button>
          </section>
        </div>

        {/* Side: visibility + live preview + save */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <section className={card}>
            <h2 className="font-display text-2xl text-ink">In the shop</h2>
            <div className="mt-4 grid gap-2" role="radiogroup" aria-label="Status">
              {Object.entries(STATUS_LABEL).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={form.status === k}
                  onClick={() => set("status", k)}
                  className={`rounded-2xl px-4 py-3 text-left transition ${form.status === k ? "bg-mist-soft ring-2 ring-navy" : "ring-1 ring-line hover:ring-navy"}`}
                >
                  <span className="block font-semibold text-ink">{v}</span>
                  <span className="text-sm text-ink-soft">
                    {k === "available" ? "Shoppers can order it." : k === "sold_out" ? "Shown, but can't be added to a basket." : "Taken off the shop until you switch it back."}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-5">
              <div>
                <p className="font-semibold text-ink">Feature on front page</p>
                <p className="text-sm text-ink-soft">Shown first in Today's market.</p>
              </div>
              <Switch checked={form.is_featured} onChange={(v) => set("is_featured", v)} label="Feature on front page" />
            </div>
          </section>

          <section className="rounded-[28px] bg-mist-soft p-6">
            <p className="text-sm font-semibold text-ink-soft">Preview</p>
            <div className="mx-auto mt-3 max-w-[220px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-arch bg-white ring-1 ring-line">
                {cover ? <img src={cover} alt="" className={`h-full w-full object-cover ${form.status !== "available" ? "grayscale-[50%] opacity-70" : ""}`} /> : <ImagePlus className="m-auto mt-[45%] h-8 w-8 text-mist-deep" />}
                {form.status === "sold_out" ? (
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-white">Sold out for now</span>
                ) : form.badge ? (
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-[#6E4F16]">{form.badge}</span>
                ) : null}
              </div>
              <p className="mt-3 text-sm text-ink-faint">{form.category}</p>
              <p className="font-display text-xl leading-tight text-ink">{form.name || "Product name"}</p>
              <p className="mt-1 text-sm">
                <span className="font-bold text-navy">{formatNaira(form.price)}</span>
                <span className="text-ink-soft"> {perLabel(preview)}</span>
              </p>
            </div>
          </section>

          {error && <p className="rounded-2xl bg-[#FCE4E1] p-4 text-sm font-medium text-[#A3261F]">{error}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={cancel} className="btn-ghost flex-1">
              Cancel
            </button>
            <button type="submit" disabled={saving || uploading > 0} className="btn-primary flex-[1.4]">
              {saving ? "Saving…" : isEdit ? "Save changes" : "Add to shop"}
            </button>
          </div>
          {isEdit && original.slug && form.status !== "hidden" && (
            <Link to={`/product/${original.slug}`} target="_blank" className="block text-center text-sm font-semibold text-ink-soft hover:text-navy">
              See it in the shop
            </Link>
          )}
        </aside>
      </form>
    </div>
  );
}
