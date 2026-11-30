import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Logo, WhatsAppIcon } from "./Brand";
import { helloLink } from "../lib/whatsapp";

export default function Header() {
  const { count, setOpen, pulse } = useCart();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const link = "text-[15px] font-medium text-ink-soft hover:text-berry transition-colors";

  return (
    <header
      className={`sticky top-0 z-40 transition-[background,box-shadow] duration-300 ${
        scrolled ? "bg-shell/90 backdrop-blur-md shadow-[0_1px_0_#EEDCDC]" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          <Link to="/#shop" className={link}>
            Shop
          </Link>
          <Link to="/#how" className={link}>
            How ordering works
          </Link>
          <a href={helloLink()} target="_blank" rel="noreferrer" className={`${link} inline-flex items-center gap-1.5`}>
            <WhatsAppIcon className="h-4 w-4" /> Chat with us
          </a>
        </nav>

        <button
          onClick={() => setOpen(true)}
          className="relative flex h-11 items-center gap-2 rounded-full bg-white pl-4 pr-3 text-[15px] font-semibold text-ink shadow-soft ring-1 ring-line transition hover:ring-berry"
          aria-label={`Open basket, ${count} items`}
        >
          <ShoppingBag className="h-[18px] w-[18px]" />
          <span className="hidden sm:inline">Basket</span>
          <span
            key={pulse}
            className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold ${
              count ? "bg-berry text-white animate-bump" : "bg-petal-soft text-ink-soft"
            }`}
          >
            {count}
          </span>
        </button>
      </div>
      {pathname === "/" ? null : <div className="h-px bg-line" />}
    </header>
  );
}
