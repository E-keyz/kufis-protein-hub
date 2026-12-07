import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronDown, Menu, Search, ShoppingCart, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import { Logo, WhatsAppIcon } from "./Brand";
import { helloLink } from "../lib/whatsapp";
import { CATEGORY_LIST } from "../config";

const catLink = (name) => `/?category=${encodeURIComponent(name)}#shop`;

function SearchBox({ autoFocus = false, onDone, className = "" }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const ref = useRef(null);
  useEffect(() => setQ(params.get("q") || ""), [params]);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/?q=${encodeURIComponent(term)}#shop` : "/#shop");
    onDone?.();
  };
  return (
    <form onSubmit={submit} role="search" className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-faint" />
      <input
        ref={ref}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onDone?.()}
        placeholder="Search for chicken, fish, beef, turkey…"
        aria-label="Search products"
        className="field rounded-full border-line bg-shell py-2.5 pl-11"
      />
    </form>
  );
}

/** "Shop" with a dropdown of every category (opens on hover, click or keyboard). */
function ShopMenu({ active, counts }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const closeTimer = useRef(0);
  const hoverOpenedAt = useRef(0);
  const { key } = useLocation();

  useEffect(() => setOpen(false), [key]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !wrap.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const enter = (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    if (!open) hoverOpenedAt.current = Date.now();
    setOpen(true);
  };
  const leave = (e) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = setTimeout(() => setOpen(false), 160);
  };

  return (
    <div ref={wrap} className="relative" onPointerEnter={enter} onPointerLeave={leave}>
      <button
        type="button"
        // A click just after the mouse opened it should keep it open, not close it again.
        onClick={() => setOpen((o) => (Date.now() - hoverOpenedAt.current < 600 ? true : !o))}
        aria-expanded={open}
        aria-haspopup="true"
        className={`group relative inline-flex items-center gap-1 px-3 py-2 text-[15px] font-semibold transition-colors ${
          active ? "text-navy" : "text-ink-soft hover:text-navy"
        }`}
      >
        Shop
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        <span className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-gold transition-transform duration-300 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-50 w-[460px] -translate-x-1/2 pt-3">
          <div className="animate-pop rounded-3xl bg-white p-3 shadow-lift ring-1 ring-line">
            <Link to="/#shop" className="flex items-center justify-between rounded-2xl bg-navy px-4 py-3 text-white transition hover:bg-navy-dark">
              <span className="font-semibold">Shop all products</span>
              <span className="text-sm text-gold-bright">{counts.All ?? 0} items</span>
            </Link>
            <ul className="mt-2 grid grid-cols-2 gap-1">
              {CATEGORY_LIST.map((c) => (
                <li key={c.name}>
                  <Link to={catLink(c.name)} className="group/item flex items-center gap-3 rounded-2xl p-2 transition hover:bg-shell">
                    <img src={c.photo} alt="" loading="lazy" className="h-10 w-10 rounded-xl object-cover transition duration-300 group-hover/item:scale-105" />
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-semibold text-ink group-hover/item:text-navy">{c.name}</span>
                      <span className="block text-xs text-ink-faint">{counts[c.name] ? `${counts[c.name]} item${counts[c.name] === 1 ? "" : "s"}` : "Ask us"}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function NavItem({ to, active, children }) {
  return (
    <Link
      to={to}
      className={`group relative px-3 py-2 text-[15px] font-semibold transition-colors ${active ? "text-navy" : "text-ink-soft hover:text-navy"}`}
    >
      {children}
      <span className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-gold transition-transform duration-300 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
    </Link>
  );
}

export default function Header() {
  const { count, setOpen } = useCart();
  const { products } = useProducts();
  const { pathname, hash, key } = useLocation();
  const [params] = useSearchParams();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Bounces the cart when a product's photo lands in it (see flyToCart); adds a shadow once you scroll.
  const [landed, setLanded] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onLand = () => setLanded((n) => n + 1);
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("cart:landed", onLand);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("cart:landed", onLand);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Close the phone menu and the search bar whenever the page changes.
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [key]);

  const counts = { All: products.length };
  CATEGORY_LIST.forEach((c) => (counts[c.name] = products.filter((p) => p.category === c.name).length));

  const onHome = pathname === "/";
  const section = !onHome ? "" : hash === "#how" ? "how" : hash === "#about" ? "about" : hash === "#shop" || params.get("category") || params.get("q") ? "shop" : "home";

  const iconBtn = "grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-shell";

  return (
    <header className={`sticky top-0 z-40 bg-white/95 backdrop-blur transition-shadow duration-300 ${scrolled || menuOpen ? "shadow-soft" : "shadow-[0_1px_0_#DDE5F1]"}`}>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-3 px-5 sm:px-8 lg:h-[80px]">
        <Logo className="h-[52px] lg:h-[60px]" />

        {/* The menu sits right before the cart */}
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <nav className="mr-2 hidden items-center gap-1 lg:flex" aria-label="Main">
            <NavItem to="/" active={section === "home"}>
              Home
            </NavItem>
            <ShopMenu active={section === "shop"} counts={counts} />
            <NavItem to="/#how" active={section === "how"}>
              How it works
            </NavItem>
            <NavItem to="/#about" active={section === "about"}>
              About us
            </NavItem>
          </nav>

          <button onClick={() => setSearchOpen((o) => !o)} className={iconBtn} aria-label={searchOpen ? "Close search" : "Search products"} aria-expanded={searchOpen}>
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
          <button onClick={() => setOpen(true)} className="relative flex flex-col items-center rounded-2xl px-2.5 py-1.5 text-ink hover:bg-shell" aria-label={`Open cart, ${count} items`}>
            <span id="cart-icon" key={landed} className={`relative ${landed ? "cart-land" : ""}`}>
              <ShoppingCart className="h-6 w-6" />
              <span
                className={`absolute -right-2.5 -top-2 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold text-white ${
                  count ? "bg-red animate-bump" : "bg-navy"
                }`}
              >
                {count}
              </span>
            </span>
            <span className="mt-0.5 hidden text-xs font-medium text-ink-soft sm:block">Cart</span>
          </button>
          <a data-wa="header" href={helloLink()} target="_blank" rel="noreferrer" className="btn-whatsapp ml-1 hidden px-5 py-2.5 sm:inline-flex" aria-label="Order on WhatsApp">
            <WhatsAppIcon />
            <span className="hidden md:inline">Order on WhatsApp</span>
          </a>
          <button onClick={() => setMenuOpen((o) => !o)} className={`${iconBtn} lg:hidden`} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Search bar, opened from the magnifying glass */}
      {searchOpen && (
        <div className="animate-fade border-t border-line bg-white">
          <div className="mx-auto max-w-3xl px-5 py-3 sm:px-8">
            <SearchBox autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        </div>
      )}

      {/* Phone and tablet menu */}
      {menuOpen && (
        <nav className="max-h-[calc(100vh-72px)] animate-fade overflow-y-auto border-t border-line bg-white lg:hidden" aria-label="Main">
          <div className="mx-auto max-w-7xl space-y-5 px-5 py-5 sm:px-8">
            <ul className="grid gap-1">
              {[
                { to: "/", label: "Home", k: "home" },
                { to: "/#shop", label: "Shop all products", k: "shop" },
                { to: "/#how", label: "How it works", k: "how" },
                { to: "/#about", label: "About us", k: "about" },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className={`block rounded-2xl px-4 py-3 text-[17px] font-semibold ${section === l.k ? "bg-mist-soft text-navy" : "text-ink hover:bg-shell"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div>
              <p className="px-1 text-sm font-semibold text-ink-soft">Shop by category</p>
              <ul className="mt-2 grid grid-cols-2 gap-2">
                {CATEGORY_LIST.map((c) => (
                  <li key={c.name}>
                    <Link to={catLink(c.name)} className="flex items-center gap-2.5 rounded-2xl p-2 ring-1 ring-line hover:bg-shell">
                      <img src={c.photo} alt="" loading="lazy" className="h-9 w-9 rounded-xl object-cover" />
                      <span className="truncate text-[15px] font-semibold text-ink">{c.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <a data-wa="header" href={helloLink()} target="_blank" rel="noreferrer" className="btn-whatsapp w-full sm:hidden">
              <WhatsAppIcon /> Order on WhatsApp
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

export function AnnouncementBar() {
  return (
    <div className="bg-black px-4 py-2 text-center text-[13px] text-white/90">
      <span className="font-semibold text-gold-bright">New: the Protein Bank.</span> Plan ahead, buy in batches and build your own
      package.{" "}
      <Link to="/?category=Packages%20%26%20Deals#shop" className="font-semibold text-white underline underline-offset-2 hover:text-gold-bright">
        See packages
      </Link>
    </div>
  );
}
