import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Logo, WhatsAppIcon } from "./Brand";
import { helloLink } from "../lib/whatsapp";
import { CATEGORIES } from "../config";

function SearchBox({ className = "" }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  useEffect(() => setQ(params.get("q") || ""), [params]);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/?q=${encodeURIComponent(term)}#shop` : "/#shop");
  };
  return (
    <form onSubmit={submit} role="search" className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-faint" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search for chicken, fish, beef, turkey…"
        aria-label="Search products"
        className="field rounded-full border-line bg-shell py-2.5 pl-11"
      />
    </form>
  );
}

export default function Header() {
  const { count, setOpen } = useCart();
  // Bounces the cart when a product's photo lands in it (see flyToCart), and slims the header on scroll.
  const [landed, setLanded] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onLand = () => setLanded((n) => n + 1);
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("cart:landed", onLand);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("cart:landed", onLand);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  const { pathname, hash } = useLocation();
  const [params] = useSearchParams();
  const active = pathname === "/" ? params.get("category") || (hash === "#how" ? "how" : hash === "#about" ? "about" : "home") : "";

  const nav = [
    { key: "home", label: "Home", to: "/" },
    { key: "all", label: "Shop all", to: "/#shop" },
    ...CATEGORIES.map((c) => ({ key: c, label: c, to: `/?category=${encodeURIComponent(c)}#shop` })),
    { key: "how", label: "How it works", to: "/#how" },
    { key: "about", label: "About us", to: "/#about" },
  ];

  return (
    <header className={`sticky top-0 z-40 bg-white/95 backdrop-blur transition-shadow duration-300 ${scrolled ? "shadow-soft" : "shadow-[0_1px_0_#DDE5F1]"}`}>
      <div className={`mx-auto flex max-w-7xl transition-[height] duration-300 ${scrolled ? "h-[64px]" : "h-[86px]"} items-center gap-4 px-5 sm:px-8 lg:gap-8`}>
        {/* On wide screens the logo hangs down over the navy bar as a badge, then tucks into the bar on scroll. */}
        <div className="relative h-full shrink-0 xl:w-[164px]">
          <Logo
            linkClassName="h-full xl:absolute xl:left-0 xl:top-2.5 xl:z-10 xl:h-auto"
            className={scrolled ? "h-[52px] xl:mt-[3px]" : "h-[70px] xl:h-[150px] xl:shadow-lift"}
          />
        </div>
        <SearchBox className="hidden flex-1 md:block md:max-w-md lg:max-w-xl" />

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setOpen(true)}
            className="relative flex flex-col items-center rounded-2xl px-3 py-1.5 text-ink hover:bg-shell"
            aria-label={`Open cart, ${count} items`}
          >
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
          <a href={helloLink()} target="_blank" rel="noreferrer" className="btn-whatsapp px-4 py-2.5 sm:px-5" aria-label="Order on WhatsApp">
            <WhatsAppIcon />
            <span className="hidden sm:inline">Order on WhatsApp</span>
          </a>
        </div>
      </div>

      <nav className="bg-navy" aria-label="Categories">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 sm:px-6 lg:justify-center xl:justify-start xl:pl-[200px]">
          {nav.map((n) => {
            const isActive = active === n.key || (n.key === "all" && pathname === "/" && hash === "#shop" && !params.get("category"));
            return (
              <Link
                key={n.key}
                to={n.to}
                className={`group relative shrink-0 whitespace-nowrap px-3.5 py-3 text-[15px] font-medium transition-colors ${
                  isActive ? "text-gold-bright" : "text-white/85 hover:text-white"
                }`}
              >
                {n.label}
                <span
                  className={`absolute inset-x-3.5 bottom-1.5 h-0.5 origin-left rounded-full bg-gold-bright transition-transform duration-300 ${
                    isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </div>
      </nav>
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
