import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Snowflake, Sparkles, Truck, X } from "lucide-react";
import { useProducts } from "../context/ProductsContext";
import ProductCard from "../components/ProductCard";
import { WhatsAppIcon } from "../components/Brand";
import { CATEGORIES, DELIVERY_AREA } from "../config";
import { formatNaira } from "../lib/format";
import { helloLink, whatsappLink } from "../lib/whatsapp";

/* ---------- Hero: the fanned photo cards are the one bold moment on the page ---------- */
// x is a share of the card's own width, so the fan scales with the screen.
const FAN = [
  { rotate: -10, x: "-128%", y: 40, delay: 0.15 },
  { rotate: 0, x: "-50%", y: 0, delay: 0 },
  { rotate: 10, x: "28%", y: 40, delay: 0.3 },
];

function HeroFan({ products }) {
  const picks = products.slice(0, 3);
  if (picks.length < 3) return <div className="mx-auto aspect-[4/5] w-64 rounded-arch bg-petal" />;
  // Middle card is the first featured product.
  const order = [picks[1], picks[0], picks[2]];
  return (
    <div className="relative mx-auto h-[400px] w-full max-w-[460px] sm:h-[480px]">
      <div className="absolute inset-x-8 bottom-0 top-0 rounded-arch bg-petal" aria-hidden="true" />
      {order.map((p, i) => {
        const f = FAN[i];
        return (
          <Link
            key={p.id}
            to={`/product/${p.slug}`}
            className="group absolute left-1/2 top-[22%] w-[38%] max-w-[190px] hover:!z-10 focus-visible:!z-10"
            style={{ transform: `translateX(${f.x}) translateY(${f.y}px)`, zIndex: i === 1 ? 3 : 2 }}
          >
            <div className="fan-card" style={{ animationDelay: `${f.delay}s` }}>
            <div
              className="origin-bottom transition-transform duration-500 ease-out [transform:rotate(var(--r))] group-hover:[transform:translateY(-14px)_rotate(0deg)] group-focus-visible:[transform:translateY(-14px)_rotate(0deg)]"
              style={{ "--r": `${f.rotate}deg` }}
            >
              <div className="aspect-[4/5] overflow-hidden rounded-arch border-[6px] border-white bg-petal-soft shadow-lift">
                <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="mx-auto -mt-5 w-fit max-w-[95%] rounded-full bg-white px-4 py-2 text-center shadow-soft">
                <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                <p className="text-xs font-bold text-berry">
                  {formatNaira(p.price)} <span className="font-medium text-ink-faint">/ {p.unit}</span>
                </p>
              </div>
            </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function Hero({ products }) {
  const featured = useMemo(() => {
    const f = products.filter((p) => p.is_featured && p.status === "available" && p.images[0]);
    const rest = products.filter((p) => !f.includes(p) && p.images[0]);
    return [...f, ...rest];
  }, [products]);

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-8 sm:px-8 md:grid-cols-[1.05fr_1fr] md:pb-24 md:pt-14">
      <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-ice px-3.5 py-1.5 text-sm font-semibold text-ice-ink">
          <Snowflake className="h-4 w-4" /> Kept cold from our freezer to your kitchen
        </p>
        <h1 className="mt-6 font-display text-[44px] leading-[1.02] tracking-tight text-ink sm:text-[60px] lg:text-[68px]">
          Fresh protein, delivered cold across Kano.
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
          Prawns, croaker, chicken, turkey and beef, cleaned and packed with care. Fill your basket and send your order
          to us on WhatsApp in a minute.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/#shop" className="btn-primary px-7 py-3.5">
            Shop today's market
          </Link>
          <a href={helloLink()} target="_blank" rel="noreferrer" className="btn-ghost px-6 py-3.5">
            <WhatsAppIcon className="h-[18px] w-[18px] text-[#1F7A4D]" /> Ask us anything
          </a>
        </div>
        <ul className="mt-10 grid max-w-md grid-cols-3 gap-4 text-sm text-ink-soft">
          <li className="flex flex-col gap-1.5">
            <Sparkles className="h-5 w-5 text-berry" /> Cleaned and hygienically packed
          </li>
          <li className="flex flex-col gap-1.5">
            <Snowflake className="h-5 w-5 text-berry" /> Unbroken cold chain
          </li>
          <li className="flex flex-col gap-1.5">
            <Truck className="h-5 w-5 text-berry" /> Same-day delivery in Kano
          </li>
        </ul>
      </div>
      <HeroFan products={featured} />
    </section>
  );
}

/* ---------- Shop ---------- */
const SORTS = {
  newest: { label: "Newest first", fn: (a, b) => (b.created_at || "").localeCompare(a.created_at || "") },
  low: { label: "Price: low to high", fn: (a, b) => a.price - b.price },
  high: { label: "Price: high to low", fn: (a, b) => b.price - a.price },
};

function Shop({ products, loading, error }) {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "All";
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");

  const setCategory = (c) => {
    const next = new URLSearchParams(params);
    if (c === "All") next.delete("category");
    else next.set("category", c);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const counts = useMemo(() => {
    const m = { All: products.length };
    CATEGORIES.forEach((c) => (m[c] = products.filter((p) => p.category === c).length));
    return m;
  }, [products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => category === "All" || p.category === category)
      .filter((p) => !q || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q))
      .sort((a, b) => {
        // Sold-out items sink to the bottom so what you can buy comes first.
        if ((a.status === "sold_out") !== (b.status === "sold_out")) return a.status === "sold_out" ? 1 : -1;
        return SORTS[sort].fn(a, b);
      });
  }, [products, category, query, sort]);

  return (
    <section id="shop" className="scroll-mt-20 border-t border-line bg-white/60">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-4xl text-ink sm:text-5xl">Today's market</h2>
            <p className="mt-2 text-ink-soft">Everything here can be at your door today, anywhere in {DELIVERY_AREA}.</p>
          </div>
          <div className="flex w-full flex-wrap gap-3 sm:w-auto sm:flex-nowrap">
            <label className="relative min-w-full flex-1 sm:min-w-0 sm:w-64">
              <span className="sr-only">Search products</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search prawns, wings…"
                className="field rounded-full py-2.5 pl-10 pr-9"
              />
              {query && (
                <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-berry" aria-label="Clear search">
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            <label>
              <span className="sr-only">Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="field rounded-full py-2.5 pr-9 text-sm font-medium">
                {Object.entries(SORTS).map(([k, s]) => (
                  <option key={k} value={k}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Categories">
          {["All", ...CATEGORIES].map((c) => {
            const active = c === category;
            return (
              <button
                key={c}
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(c)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-semibold transition ${
                  active ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-berry hover:ring-berry"
                }`}
              >
                {c === "All" ? "Everything" : c}
                <span className={`text-xs ${active ? "text-white/60" : "text-ink-faint"}`}>{counts[c] ?? 0}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i}>
                <div className="aspect-[4/5] animate-pulse rounded-arch bg-petal-soft" />
                <div className="mt-4 h-5 w-2/3 animate-pulse rounded-full bg-petal-soft" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-10 rounded-3xl bg-petal-soft p-10 text-center">
            <p className="font-display text-2xl text-ink">The shop couldn't load</p>
            <p className="mt-2 text-ink-soft">{error} Refresh the page, or order directly on WhatsApp.</p>
            <a href={helloLink()} target="_blank" rel="noreferrer" className="btn-whatsapp mt-5">
              <WhatsAppIcon /> Order on WhatsApp
            </a>
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-petal-soft p-10 text-center">
            <p className="font-display text-2xl text-ink">Nothing matches “{query || category}”</p>
            <p className="mt-2 text-ink-soft">Try another word, or ask us. We may have it in the freezer.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                className="btn-ghost"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              >
                Show everything
              </button>
              <a href={whatsappLink(`Hello Kufi's, do you have ${query || category}?`)} target="_blank" rel="noreferrer" className="btn-whatsapp">
                <WhatsAppIcon /> Ask on WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- How ordering works (a real sequence, so it's numbered) ---------- */
const STEPS = [
  { title: "Fill your basket", text: "Tap the + on anything you'd like. Change quantities any time from the basket." },
  { title: "Send it on WhatsApp", text: "Add your address and we open WhatsApp with your order already written out." },
  { title: "We deliver it cold", text: "We confirm the total and delivery time, then bring it to your door the same day." },
];

function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 mx-auto max-w-6xl px-5 pt-20 sm:px-8 md:pt-28">
      <h2 className="max-w-lg font-display text-4xl text-ink sm:text-5xl">Ordering takes about a minute.</h2>
      <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
        {STEPS.map((s, i) => (
          <li key={s.title} className="relative">
            <span className="font-display text-7xl leading-none text-petal-deep">{i + 1}</span>
            <h3 className="mt-3 text-xl font-semibold text-ink">{s.title}</h3>
            <p className="mt-2 max-w-xs leading-relaxed text-ink-soft">{s.text}</p>
          </li>
        ))}
      </ol>

      <div className="mt-20 flex flex-col items-start justify-between gap-6 rounded-[36px] bg-berry px-8 py-10 text-white sm:flex-row sm:items-center sm:px-12">
        <div>
          <h3 className="font-display text-3xl">Planning a party or stocking the freezer?</h3>
          <p className="mt-2 max-w-lg text-petal/80">We take bulk and event orders with friendly pricing. Tell us what you need.</p>
        </div>
        <a
          href={whatsappLink("Hello Kufi's, I'd like to ask about a bulk order.")}
          target="_blank"
          rel="noreferrer"
          className="btn shrink-0 bg-white text-berry-dark hover:bg-petal"
        >
          <WhatsAppIcon /> Ask about bulk orders
        </a>
      </div>
    </section>
  );
}

export default function Home() {
  const { products, loading, error } = useProducts();
  return (
    <>
      <Hero products={products} />
      <Shop products={products} loading={loading} error={error} />
      <HowItWorks />
    </>
  );
}
