import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Clock, ExternalLink, ImageOff, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { deleteProduct, fetchAllProducts, updateProduct } from "../lib/products";
import { formatNaira, timeAgo } from "../lib/format";
import { isSourcedToOrder, leadShort, perLabel, sizeLabel } from "../lib/pricing";
import { CATEGORIES, STATUS_LABEL } from "../config";
import { ConfirmDialog, STATUS_STYLE, useToast } from "./ui";
import WhatsAppClicks from "./WhatsAppClicks";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export default function AdminProducts() {
  const navigate = useNavigate();
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setRows(await fetchAllProducts());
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

  const patch = async (row, changes, message) => {
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, ...changes, updated_at: new Date().toISOString() } : r)));
    try {
      await updateProduct(row.id, changes);
      toast(message);
    } catch (e) {
      toast(`Couldn't save: ${e.message}`, "error");
      load();
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteProduct(toDelete);
      setRows((prev) => prev.filter((r) => r.id !== toDelete.id));
      toast(`Deleted ${toDelete.name}`);
      setToDelete(null);
    } catch (e) {
      toast(`Couldn't delete: ${e.message}`, "error");
    } finally {
      setDeleting(false);
    }
  };

  const counts = useMemo(
    () => ({
      all: rows.length,
      available: rows.filter((r) => r.status === "available").length,
      sold_out: rows.filter((r) => r.status === "sold_out").length,
      hidden: rows.filter((r) => r.status === "hidden").length,
    }),
    [rows]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((r) => status === "all" || r.status === status)
      .filter((r) => category === "all" || r.category === category)
      .filter((r) => !q || r.name.toLowerCase().includes(q));
  }, [rows, status, category, query]);

  const TILES = [
    { key: "all", label: "All products" },
    { key: "available", label: "Available" },
    { key: "sold_out", label: "Sold out" },
    { key: "hidden", label: "Hidden" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-ink">{greeting()}</h1>
          <p className="mt-1 text-ink-soft">Add new products, update prices, and mark things sold out as the freezer empties.</p>
        </div>
        <Link to="/admin/new" className="btn-primary px-6 py-3.5">
          <Plus className="h-5 w-5" /> Add product
        </Link>
      </div>

      <WhatsAppClicks />

      {/* Status tiles double as filters */}
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {TILES.map((t) => {
          const active = status === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setStatus(t.key)}
              aria-pressed={active}
              className={`rounded-3xl p-5 text-left transition ${
                active ? "bg-navy text-white shadow-lift" : "bg-white text-ink ring-1 ring-line hover:ring-navy"
              }`}
            >
              <span className={`text-sm font-medium ${active ? "text-mist" : "text-ink-soft"}`}>{t.label}</span>
              <span className="mt-1 block font-display text-4xl">{loading ? "–" : counts[t.key]}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name" className="field rounded-full pl-10" />
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="field rounded-full pr-10 sm:w-52">
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="mt-6 rounded-2xl bg-[#FCE4E1] p-4 text-[#A3261F]">Products couldn't load: {error}</p>}

      {loading ? (
        <div className="mt-6 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-3xl bg-white" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-[32px] bg-white px-6 py-16 text-center ring-1 ring-line">
          <p className="font-display text-3xl text-ink">The shop is empty</p>
          <p className="mt-2 text-ink-soft">Add your first product with a photo, price and short description.</p>
          <Link to="/admin/new" className="btn-primary mt-6">
            <Plus className="h-5 w-5" /> Add product
          </Link>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-6 rounded-[32px] bg-white px-6 py-12 text-center ring-1 ring-line">
          <p className="font-display text-2xl text-ink">No products match these filters</p>
          <button
            className="btn-ghost mt-5"
            onClick={() => {
              setStatus("all");
              setCategory("all");
              setQuery("");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {visible.map((row) => (
            <li key={row.id} className="flex flex-col gap-4 rounded-3xl bg-white p-3 pr-4 ring-1 ring-line transition hover:shadow-soft sm:flex-row sm:items-center">
              <button onClick={() => navigate(`/admin/edit/${row.id}`)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-mist-soft">
                  {row.images[0] ? (
                    <img src={row.images[0]} alt="" className={`h-full w-full object-cover ${row.status !== "available" ? "opacity-60 grayscale-[50%]" : ""}`} />
                  ) : (
                    <ImageOff className="m-auto mt-7 h-5 w-5 text-ink-faint" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate text-lg font-semibold text-ink">
                    {row.name}
                    {row.is_featured && <Star className="h-4 w-4 shrink-0 fill-gold text-gold" aria-label="Featured" />}
                  </p>
                  <p className="text-[15px] text-ink-soft">
                    <span className="font-bold text-navy">{formatNaira(row.price)}</span> {perLabel(row)}
                    <span className="mx-2 text-line">|</span>
                    {row.category}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-ink-faint">
                    {isSourcedToOrder(row) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ice px-2 py-0.5 text-xs font-semibold text-ice-ink">
                        <Clock className="h-3 w-3" /> {leadShort(row)}
                      </span>
                    )}
                    {sizeLabel(row) && <span>{sizeLabel(row)}</span>}
                    <span>Updated {timeAgo(row.updated_at || row.created_at)}</span>
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-2 pl-1 sm:pl-0">
                <label>
                  <span className="sr-only">Status of {row.name}</span>
                  <select
                    value={row.status}
                    onChange={(e) => patch(row, { status: e.target.value }, `${row.name} is now ${STATUS_LABEL[e.target.value].toLowerCase()}`)}
                    className={`cursor-pointer rounded-full border-0 py-2 pl-4 pr-9 text-sm font-semibold focus:ring-2 focus:ring-navy ${STATUS_STYLE[row.status]}`}
                  >
                    {Object.entries(STATUS_LABEL).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  onClick={() =>
                    patch(row, { is_featured: !row.is_featured }, row.is_featured ? `${row.name} removed from the front page` : `${row.name} featured on the front page`)
                  }
                  title={row.is_featured ? "Remove from front page" : "Feature on front page"}
                  aria-pressed={row.is_featured}
                  className={`grid h-10 w-10 place-items-center rounded-full transition ${
                    row.is_featured ? "bg-gold-soft text-gold" : "text-ink-faint ring-1 ring-line hover:text-gold"
                  }`}
                >
                  <Star className={`h-[18px] w-[18px] ${row.is_featured ? "fill-current" : ""}`} />
                </button>
                <a
                  href={`/product/${row.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  title="See it in the shop"
                  className={`grid h-10 w-10 place-items-center rounded-full text-ink-soft ring-1 ring-line hover:text-navy ${row.status === "hidden" ? "pointer-events-none opacity-30" : ""}`}
                >
                  <ExternalLink className="h-[18px] w-[18px]" />
                </a>
                <Link to={`/admin/edit/${row.id}`} title="Edit" className="grid h-10 w-10 place-items-center rounded-full text-ink-soft ring-1 ring-line hover:text-navy hover:ring-navy">
                  <Pencil className="h-[18px] w-[18px]" />
                </Link>
                <button onClick={() => setToDelete(row)} title="Delete" className="grid h-10 w-10 place-items-center rounded-full text-[#A3261F] ring-1 ring-[#F3C9C4] hover:bg-[#FCE4E1]">
                  <Trash2 className="h-[18px] w-[18px]" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${toDelete?.name}?`}
        body="It will disappear from the shop and its photos will be removed. This can't be undone. To take it down for a while instead, set it to Hidden."
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setToDelete(null)}
      />
    </div>
  );
}
