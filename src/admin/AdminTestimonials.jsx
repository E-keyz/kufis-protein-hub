import { useCallback, useEffect, useRef, useState } from "react";
import { MessageSquareQuote, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { deleteTestimonial, fetchAllTestimonials, saveTestimonial, setTestimonialPublished } from "../lib/testimonials";
import { timeAgo } from "../lib/format";
import { ConfirmDialog, Switch, useToast } from "./ui";

const MAX_QUOTE = 400;
const EMPTY = { name: "", area: "", quote: "", rating: 5, is_published: true };

function Stars({ value, onChange, size = "h-5 w-5" }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  if (!onChange) {
    return (
      <span className="flex gap-0.5 text-gold" aria-label={`${value} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={`${size} ${i < value ? "fill-current" : "text-line"}`} />
        ))}
      </span>
    );
  }
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
      {Array.from({ length: 5 }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i + 1}
          aria-label={`${i + 1} star${i ? "s" : ""}`}
          onMouseEnter={() => setHover(i + 1)}
          onClick={() => onChange(i + 1)}
          className="rounded-md p-0.5 text-gold transition hover:scale-110"
        >
          <Star className={`h-7 w-7 ${i < shown ? "fill-current" : "text-line"}`} />
        </button>
      ))}
    </div>
  );
}

function Editor({ initial, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const first = useRef(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const isEdit = Boolean(initial.id);

  useEffect(() => {
    first.current?.focus();
    const onKey = (e) => e.key === "Escape" && !saving && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, saving]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const saved = await saveTestimonial(form);
      toast(isEdit ? `Saved ${saved.name}'s testimonial` : `Added ${saved.name}'s testimonial`);
      onSaved(saved, isEdit);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-labelledby="t-title">
      <div className="fixed inset-0 animate-fade bg-ink/40 backdrop-blur-[2px]" onClick={() => !saving && onClose()} />
      <form onSubmit={submit} className="relative w-full max-w-lg animate-pop rounded-[28px] bg-white p-7 shadow-2xl">
        <button type="button" onClick={onClose} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-ink-faint hover:bg-mist-soft" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
        <h2 id="t-title" className="font-display text-2xl text-ink">
          {isEdit ? "Edit testimonial" : "Add a testimonial"}
        </h2>
        <p className="mt-1 text-sm text-ink-soft">Copy what the customer said, with their permission. It shows on the home page.</p>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="t-quote" className="label">What they said</label>
            <textarea
              ref={first}
              id="t-quote"
              required
              rows={4}
              maxLength={MAX_QUOTE}
              value={form.quote}
              onChange={(e) => set("quote", e.target.value)}
              placeholder="The prawns came properly frozen and cleaned…"
              className="field"
            />
            <p className={`mt-1 text-right text-xs ${form.quote.length > MAX_QUOTE - 40 ? "text-red" : "text-ink-faint"}`}>
              {form.quote.length}/{MAX_QUOTE}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-name" className="label">Customer's name</label>
              <input id="t-name" required maxLength={40} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Aisha" className="field" />
            </div>
            <div>
              <label htmlFor="t-area" className="label">Area (optional)</label>
              <input id="t-area" maxLength={40} value={form.area} onChange={(e) => set("area", e.target.value)} placeholder="Nassarawa GRA" className="field" />
            </div>
          </div>
          <div>
            <span className="label">Rating</span>
            <Stars value={form.rating} onChange={(v) => set("rating", v)} />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-shell p-4">
            <div>
              <p className="font-semibold text-ink">Show on the website</p>
              <p className="text-sm text-ink-soft">Turn off to keep it saved but hidden.</p>
            </div>
            <Switch checked={form.is_published} onChange={(v) => set("is_published", v)} label="Show on the website" />
          </div>
        </div>

        {error && <p className="mt-4 rounded-2xl bg-[#FCE4E1] p-3 text-sm font-medium text-[#A3261F]">{error}</p>}
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button disabled={saving} className="btn-primary flex-[1.4]">
            {saving ? "Saving…" : isEdit ? "Save changes" : "Add testimonial"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AdminTestimonials() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null | testimonial (EMPTY for new)
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setRows(await fetchAllTestimonials());
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const togglePublished = async (row) => {
    const next = !row.is_published;
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, is_published: next } : r)));
    try {
      await setTestimonialPublished(row.id, next);
      toast(next ? `${row.name}'s testimonial is on the website` : `${row.name}'s testimonial is hidden`);
    } catch (e) {
      toast(`Couldn't save: ${e.message}`, "error");
      load();
    }
  };

  const onSaved = (saved, isEdit) => {
    setRows((prev) => (isEdit ? prev.map((r) => (r.id === saved.id ? saved : r)) : [saved, ...prev]));
    setEditing(null);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteTestimonial(toDelete.id);
      setRows((prev) => prev.filter((r) => r.id !== toDelete.id));
      toast(`Deleted ${toDelete.name}'s testimonial`);
      setToDelete(null);
    } catch (e) {
      toast(`Couldn't delete: ${e.message}`, "error");
    } finally {
      setDeleting(false);
    }
  };

  const shown = rows.filter((r) => r.is_published).length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-ink">Testimonials</h1>
          <p className="mt-1 text-ink-soft">
            {loading
              ? "Loading…"
              : rows.length
                ? `${shown} on the website, ${rows.length - shown} hidden. The newest 6 that are switched on appear on the home page.`
                : "Kind words from customers, shown on the home page."}
          </p>
        </div>
        <button onClick={() => setEditing(EMPTY)} className="btn-primary px-6 py-3.5">
          <Plus className="h-5 w-5" /> Add testimonial
        </button>
      </div>

      {error && <p className="mt-6 rounded-2xl bg-[#FCE4E1] p-4 text-[#A3261F]">Testimonials couldn't load: {error}</p>}

      {loading ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-3xl bg-white" />
          ))}
        </div>
      ) : rows.length === 0 && !error ? (
        <div className="mt-8 rounded-[32px] bg-white px-6 py-16 text-center ring-1 ring-line">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-mist-soft text-navy">
            <MessageSquareQuote className="h-7 w-7" />
          </span>
          <p className="mt-5 font-display text-3xl text-ink">No testimonials yet</p>
          <p className="mx-auto mt-2 max-w-md text-ink-soft">
            When a customer sends you a kind message, add it here. The section stays hidden on the website until you add the first one.
          </p>
          <button onClick={() => setEditing(EMPTY)} className="btn-primary mt-6">
            <Plus className="h-5 w-5" /> Add testimonial
          </button>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {rows.map((t) => (
            <li key={t.id} className={`flex flex-col rounded-3xl bg-white p-6 ring-1 ring-line transition ${t.is_published ? "" : "opacity-70"}`}>
              <div className="flex items-start justify-between gap-3">
                <Stars value={t.rating} size="h-[18px] w-[18px]" />
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${t.is_published ? "bg-[#E3F3EA] text-[#1F6B44]" : "bg-[#EDE7E9] text-ink-soft"}`}>
                  {t.is_published ? "On website" : "Hidden"}
                </span>
              </div>
              <blockquote className="mt-3 flex-1 leading-relaxed text-ink">“{t.quote}”</blockquote>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-navy font-display font-bold text-gold-bright">{t.name[0]?.toUpperCase()}</span>
                  <div className="leading-tight">
                    <p className="font-semibold text-ink">{t.name}</p>
                    <p className="text-sm text-ink-faint">
                      {t.area ? `${t.area}, ` : ""}added {timeAgo(t.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={t.is_published} onChange={() => togglePublished(t)} label={`Show ${t.name}'s testimonial on the website`} />
                  <button onClick={() => setEditing(t)} title="Edit" className="grid h-10 w-10 place-items-center rounded-full text-ink-soft ring-1 ring-line hover:text-navy hover:ring-navy">
                    <Pencil className="h-[18px] w-[18px]" />
                  </button>
                  <button onClick={() => setToDelete(t)} title="Delete" className="grid h-10 w-10 place-items-center rounded-full text-[#A3261F] ring-1 ring-[#F3C9C4] hover:bg-[#FCE4E1]">
                    <Trash2 className="h-[18px] w-[18px]" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && <Editor key={editing.id || "new"} initial={editing} onClose={() => setEditing(null)} onSaved={onSaved} />}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${toDelete?.name}'s testimonial?`}
        body="It will be removed from the website and from this list. This can't be undone. To take it down for a while instead, switch it off."
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setToDelete(null)}
      />
    </div>
  );
}
