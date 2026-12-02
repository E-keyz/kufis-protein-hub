import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Award, BadgePercent, CalendarDays, Coins, Droplets, Heart, Package, Quote, Search, ShieldCheck, Snowflake, Star, Truck, X } from "lucide-react";
import { useProducts } from "../context/ProductsContext";
import ProductCard from "../components/ProductCard";
import HeroCarousel from "../components/HeroCarousel";
import { WhatsAppIcon } from "../components/Brand";
import { CATEGORIES, CATEGORY_LIST, DELIVERY_AREA } from "../config";
import { fetchPublishedTestimonials } from "../lib/testimonials";
import { stagger } from "../lib/motion";
import { helloLink, whatsappLink } from "../lib/whatsapp";

/* ---------- Trust strip ---------- */
const PROMISES = [
  { icon: ShieldCheck, title: "Quality you can trust", text: "Fresh and hygienic" },
  { icon: Snowflake, title: "Properly chilled", text: "To keep it fresh" },
  { icon: Truck, title: "Fast local delivery", text: `Within ${DELIVERY_AREA.replace(" State", "")}` },
  { icon: BadgePercent, title: "Great value", text: "Fair, competitive prices" },
];

function TrustStrip() {
  return (
    <section className="border-b border-line bg-ice/60">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-5 py-6 sm:px-8 lg:grid-cols-4">
        {PROMISES.map(({ icon: Icon, title, text }, i) => (
          <li key={title} data-reveal style={stagger(i, 90)} className="group flex cursor-default items-center gap-3 lg:justify-center">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white shadow-tile transition duration-500 group-hover:-rotate-12 group-hover:scale-110 group-hover:bg-navy group-hover:text-gold-bright">
              <Icon className="h-6 w-6 text-navy-light transition-colors duration-500 group-hover:text-gold-bright" strokeWidth={1.7} />
            </span>
            <div>
              <p className="font-semibold leading-tight text-ink">{title}</p>
              <p className="text-sm text-ink-soft">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Shop by category ---------- */
function ShopByCategory({ counts, active, onPick }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-12 sm:px-8 md:pt-16">
      <h2 data-reveal className="font-display text-2xl font-bold text-ink sm:text-3xl">Shop by category</h2>
      <div className="no-scrollbar -mx-5 mt-5 flex gap-2.5 overflow-x-auto px-5 pb-3 pt-1 sm:mx-0 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:px-0 lg:flex-nowrap lg:justify-between">
        {CATEGORY_LIST.map((c, i) => {
          const isActive = active === c.name;
          return (
            <button
              key={c.name}
              data-reveal="zoom"
              style={stagger(i, 55)}
              onClick={() => onPick(isActive ? "All" : c.name)}
              aria-pressed={isActive}
              className={`group flex w-[88px] shrink-0 flex-col items-center rounded-2xl bg-white p-1.5 pb-2.5 text-center shadow-tile ring-1 transition duration-300 hover:-translate-y-0.5 hover:shadow-soft sm:w-[108px] lg:w-[120px] ${
                isActive ? "ring-2 ring-gold" : "ring-line hover:ring-navy-light"
              }`}
            >
              <span className="block aspect-[4/3] w-full overflow-hidden rounded-xl bg-mist-soft">
                <img src={c.photo} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
              </span>
              <span className="mt-2 text-xs font-semibold leading-tight text-ink sm:text-[13px]">{c.name}</span>
              {counts[c.name] > 0 && (
                <span className="mt-0.5 text-[11px] text-ink-faint">
                  {counts[c.name]} item{counts[c.name] === 1 ? "" : "s"}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Today's market (the product grid) ---------- */
const SORTS = {
  newest: { label: "Newest first", fn: (a, b) => (b.created_at || "").localeCompare(a.created_at || "") },
  low: { label: "Price: low to high", fn: (a, b) => a.price - b.price },
  high: { label: "Price: high to low", fn: (a, b) => b.price - a.price },
};

function Shop({ products, loading, error, category, setCategory, query, setQuery, counts }) {
  const [sort, setSort] = useState("newest");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => category === "All" || p.category === category)
      .filter((p) => !q || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q))
      .sort((a, b) => {
        // Sold-out items sink to the bottom so what you can buy comes first.
        if ((a.status === "sold_out") !== (b.status === "sold_out")) return a.status === "sold_out" ? 1 : -1;
        // Products the owner featured in the admin come first, unless sorting by price.
        if (sort === "newest" && a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return SORTS[sort].fn(a, b);
      });
  }, [products, category, query, sort]);

  return (
    <section id="shop" className="mx-auto max-w-7xl scroll-mt-36 px-5 pt-16 sm:px-8 md:pt-20">
      <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">{category === "All" ? "Today's market" : category}</h2>
          <p className="mt-2 text-ink-soft">Everything here can be at your door today, anywhere in {DELIVERY_AREA}.</p>
        </div>
        <div className="flex w-full flex-wrap gap-3 sm:w-auto sm:flex-nowrap">
          <label className="relative min-w-full flex-1 sm:w-64 sm:min-w-0">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search prawns, wings…" className="field rounded-full py-2.5 pl-10 pr-9" />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-navy" aria-label="Clear search">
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

      <div className="no-scrollbar -mx-5 mt-7 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Categories">
        {["All", ...CATEGORIES].map((c) => {
          const active = c === category;
          return (
            <button
              key={c}
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(c)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                active ? "bg-navy text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-navy hover:ring-navy"
              }`}
            >
              {c === "All" ? "Everything" : c}
              <span className={`text-xs ${active ? "text-gold-bright" : "text-ink-faint"}`}>{counts[c] ?? 0}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-3xl bg-white p-2.5 ring-1 ring-line">
              <div className="aspect-square animate-pulse rounded-2xl bg-mist-soft" />
              <div className="m-2 mt-4 h-5 w-2/3 animate-pulse rounded-full bg-mist-soft" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-3xl bg-mist-soft p-10 text-center">
          <p className="font-display text-2xl font-bold text-ink">The shop couldn't load</p>
          <p className="mt-2 text-ink-soft">{error} Refresh the page, or order directly on WhatsApp.</p>
          <a data-wa="error" href={helloLink()} target="_blank" rel="noreferrer" className="btn-whatsapp mt-5">
            <WhatsAppIcon /> Order on WhatsApp
          </a>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-mist-soft p-10 text-center">
          <p className="font-display text-2xl font-bold text-ink">Nothing here yet for “{query || category}”</p>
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
            <a data-wa="search" href={whatsappLink(`Hello Kufi's, do you have ${query || category}?`)} target="_blank" rel="noreferrer" className="btn-whatsapp">
              <WhatsAppIcon /> Ask on WhatsApp
            </a>
          </div>
        </div>
      ) : (
        // Keyed by the filter so the cards animate in again when the category or search changes.
        <div key={`${category}|${query}|${sort}`} className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((p, i) => (
            <ProductCard key={p.id} product={p} reveal={stagger(i % 8, 70)} />
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------- About us (with the shop sign backdrop) ---------- */
const VALUES = [
  { icon: Droplets, title: "Fresh", text: "Chilled from the moment it's prepared." },
  { icon: ShieldCheck, title: "Clean", text: "Cleaned and packed with care." },
  { icon: Award, title: "Quality", text: "Only cuts we'd serve at home." },
];

function About() {
  return (
    <section id="about" className="mx-auto grid max-w-7xl scroll-mt-36 items-center gap-10 px-5 pt-20 sm:px-8 md:pt-28 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div data-reveal="left" className="group relative">
        <div className="overflow-hidden rounded-[32px] shadow-lift ring-1 ring-line">
          <img
            src="/brand/storefront.jpg"
            alt="The Kufi's Protein Hub sign, lit up on the shop wall"
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition duration-[1200ms] ease-out group-hover:scale-105"
          />
        </div>
        <div className="mt-4 inline-flex items-center gap-2.5 rounded-2xl bg-navy px-4 py-3 text-white shadow-lift transition duration-500 group-hover:-translate-y-1 sm:absolute sm:-top-5 sm:right-8 sm:mt-0 sm:px-5 sm:ring-4 sm:ring-shell">
          <Heart className="h-5 w-5 fill-gold-bright text-gold-bright" />
          <span className="font-display text-base italic sm:text-lg">Fresh, deserving taste every day.</span>
        </div>
      </div>
      <div data-reveal="right" className="pt-6 lg:pt-0">
        <h2 className="font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">
          Good protein.
          <span className="block italic text-navy-light">Better you.</span>
        </h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">
          At Kufi's Protein Hub we clean, pack and chill every order ourselves, so what reaches your kitchen is fresh, hygienic and ready to cook. From a
          weeknight pot of pepper soup to a full freezer for the month, we make good protein easy.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, text }, i) => (
            <li key={title} data-reveal style={stagger(i + 2, 90)} className="group rounded-2xl bg-white p-4 shadow-tile ring-1 ring-line transition hover:-translate-y-1 hover:ring-gold">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-navy text-gold-bright ring-2 ring-gold/40 transition duration-500 group-hover:rotate-12 group-hover:scale-110">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-3 font-semibold text-ink">{title}</p>
              <p className="text-sm text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <a data-wa="about" href={helloLink()} target="_blank" rel="noreferrer" className="btn-whatsapp">
            <WhatsAppIcon /> Chat with us
          </a>
          <a href="#shop" className="btn-ghost">
            Shop today's market
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- The Protein Bank (from the launch flyer) ---------- */
const BANK = [
  { icon: CalendarDays, title: "Plan ahead", text: "Stock up for the week or the month in one order." },
  { icon: Coins, title: "Buy in batches", text: "Bigger quantities at friendlier prices." },
  { icon: Package, title: "Create your own package", text: "The proteins you need, in the quantities you want." },
];

function ProteinBank() {
  return (
    <section className="mt-24 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:py-20 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <div data-reveal="left">
          <span className="inline-block rounded-full bg-gold-bright px-4 py-1.5 text-[13px] font-semibold text-navy-dark">Now open</span>
          <h2 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl">
            The Protein Bank <span className="italic text-gold-bright">is here.</span>
          </h2>
          <p className="mt-4 max-w-md text-lg text-white/80">A smarter way to plan, buy and stock your favourite proteins. Tell us what goes in your package and we'll pack it.</p>
          <a
            data-wa="bank"
            href={whatsappLink("Hello Kufi's, I'd like to build a Protein Bank package. Here's what I need:\n\n")}
            target="_blank"
            rel="noreferrer"
            className="btn-gold mt-8 px-7 py-3.5"
          >
            <Package className="h-5 w-5" /> Order your package today
          </a>
        </div>
        <ul className="grid gap-4 sm:grid-cols-3">
          {BANK.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              data-reveal
              style={stagger(i, 120)}
              className="group rounded-3xl bg-white/[.06] p-6 ring-1 ring-white/10 transition duration-300 hover:-translate-y-1.5 hover:bg-white/[.1] hover:ring-gold/50"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-navy-dark text-gold-bright ring-1 ring-gold/40 transition duration-700 group-hover:rotate-[360deg] group-hover:bg-gold-bright group-hover:text-navy-dark">
                <Icon className="h-7 w-7" strokeWidth={1.6} />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-white/70">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- How ordering works (a real sequence, so it's numbered) ---------- */
const STEPS = [
  { title: "Fill your cart", text: "Tap the + on anything you'd like. Change quantities any time from the cart." },
  { title: "Send it on WhatsApp", text: "Add your address and we open WhatsApp with your order already written out." },
  { title: "We deliver it cold", text: "We confirm the total and delivery time, then bring it to your door the same day." },
];

function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-7xl scroll-mt-36 px-5 pt-20 sm:px-8 md:pt-24">
      <h2 data-reveal className="max-w-lg font-display text-4xl font-bold text-ink sm:text-5xl">Ordering takes about a minute.</h2>
      <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
        {STEPS.map((s, i) => (
          <li key={s.title} data-reveal style={stagger(i, 160)} className="draw-line group pt-6">
            <span className="inline-block font-display text-6xl font-bold italic leading-none text-gold transition duration-500 group-hover:-translate-y-1 group-hover:scale-110 group-hover:text-red">
              {i + 1}
            </span>
            <h3 className="mt-3 text-xl font-semibold text-ink">{s.title}</h3>
            <p className="mt-2 max-w-xs leading-relaxed text-ink-soft">{s.text}</p>
          </li>
        ))}
      </ol>

      <div data-reveal="zoom" className="mt-20 flex flex-col items-start justify-between gap-6 rounded-[32px] bg-black px-8 py-10 text-white sm:flex-row sm:items-center sm:px-12">
        <div>
          <h3 className="font-display text-3xl font-bold">Planning a party or stocking the freezer?</h3>
          <p className="mt-2 max-w-lg text-white/75">We take bulk and event orders with friendly pricing. Tell us what you need.</p>
        </div>
        <a data-wa="bulk" href={whatsappLink("Hello Kufi's, I'd like to ask about a bulk order.")} target="_blank" rel="noreferrer" className="btn-gold shrink-0">
          <WhatsAppIcon /> Ask about bulk orders
        </a>
      </div>
    </section>
  );
}

/* ---------- Testimonials ---------- */
// Shows the newest published testimonials. Hidden entirely until the owner adds one in the admin.
const MAX_TESTIMONIALS = 6;

function Testimonials() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    fetchPublishedTestimonials()
      .then((rows) => setItems(rows.slice(0, MAX_TESTIMONIALS)))
      .catch(() => setItems([]));
  }, []);
  if (!items.length) return null;
  return (
    <section className="-mb-24 mt-24 bg-mist-soft">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
        <h2 data-reveal className="font-display text-4xl font-bold text-ink sm:text-5xl">What our customers say</h2>
        <ul className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
          {items.map((t, i) => (
            <li
              key={t.id}
              data-reveal
              style={stagger(i, 110)}
              className="relative w-[85%] shrink-0 snap-center rounded-3xl bg-white p-7 shadow-tile ring-1 ring-line transition duration-300 hover:-translate-y-1.5 hover:shadow-lift md:w-auto"
            >
              <Quote className="absolute right-6 top-6 h-10 w-10 text-mist" aria-hidden="true" />
              <div className="flex gap-0.5 text-gold" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-[18px] w-[18px] ${i < t.rating ? "fill-current" : "text-line"}`} />
                ))}
              </div>
              <blockquote className="mt-4 text-lg leading-relaxed text-ink">“{t.quote}”</blockquote>
              <div className="mt-6 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-navy font-display text-lg font-bold text-gold-bright">{t.name[0]?.toUpperCase()}</span>
                <div>
                  <p className="font-semibold text-ink">{t.name}</p>
                  {t.area && <p className="text-sm text-ink-soft">{t.area}</p>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  const { products, loading, error } = useProducts();
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "All";
  const query = params.get("q") || "";

  const update = (key, value, empty) => {
    const next = new URLSearchParams(params);
    if (value === empty) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const setCategory = (c) => update("category", c, "All");
  const setQuery = (q) => update("q", q, "");

  const counts = useMemo(() => {
    const m = { All: products.length };
    CATEGORIES.forEach((c) => (m[c] = products.filter((p) => p.category === c).length));
    return m;
  }, [products]);

  const pickFromTiles = (c) => {
    setCategory(c);
    requestAnimationFrame(() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <>
      <HeroCarousel />
      <TrustStrip />
      <ShopByCategory counts={counts} active={category} onPick={pickFromTiles} />
      <Shop
        products={products}
        loading={loading}
        error={error}
        category={category}
        setCategory={setCategory}
        query={query}
        setQuery={setQuery}
        counts={counts}
      />
      <About />
      <ProteinBank />
      <HowItWorks />
      <Testimonials />
    </>
  );
}
