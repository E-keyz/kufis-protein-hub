import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Clock, Plus } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatNaira } from "../lib/format";
import { flyToCart } from "../lib/motion";
import { isSourcedToOrder, leadShort, perKgGuide, perLabel, sizeLabel } from "../lib/pricing";

export default function ProductCard({ product, reveal }) {
  const { addItem } = useCart();
  const imgRef = useRef(null);
  const [added, setAdded] = useState(false);
  const soldOut = product.status === "sold_out";
  const href = `/product/${product.slug}`;

  const add = () => {
    flyToCart(imgRef.current, product.images[0]);
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  // The photo drifts gently towards the pointer (mouse only), so the card feels alive under your hand.
  const onMove = (e) => {
    if (e.pointerType !== "mouse" || !imgRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * -14;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -14;
    imgRef.current.style.transform = `scale(1.1) translate(${x}px, ${y}px)`;
  };
  const onLeave = () => {
    if (imgRef.current) imgRef.current.style.transform = "";
  };

  return (
    <article
      {...(reveal ? { "data-reveal": true, style: reveal } : {})}
      className="group relative flex flex-col rounded-3xl bg-white p-2 shadow-tile ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-2.5">
      <Link
        to={href}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="relative block aspect-square overflow-hidden rounded-2xl bg-mist-soft"
        aria-label={product.name}
      >
        {product.images[0] && (
          <img
            ref={imgRef}
            src={product.images[0]}
            alt=""
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${soldOut ? "opacity-60 grayscale-[60%]" : ""}`}
          />
        )}
        {soldOut ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-black/85 px-3 py-1 text-xs font-semibold text-white">Sold out</span>
        ) : product.badge ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-gold-bright px-3 py-1 text-xs font-semibold text-navy-dark">{product.badge}</span>
        ) : null}
        {!soldOut && isSourcedToOrder(product) && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-ice-ink shadow-tile">
            <Clock className="h-3 w-3" /> {leadShort(product)}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3 sm:px-2">
        <p className="text-xs font-medium text-navy-light sm:text-sm">{product.category}</p>
        <h3 className="mt-0.5 text-[15px] font-semibold leading-snug text-ink sm:text-[17px]">
          <Link to={href} className="hover:text-navy-light">
            {product.name}
          </Link>
        </h3>
        {sizeLabel(product) && <p className="mt-0.5 text-xs text-ink-soft sm:text-[13px]">{sizeLabel(product)}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="leading-tight">
            <span className="block text-[17px] font-bold text-navy sm:text-lg">{formatNaira(product.price)}</span>
            <span className="text-xs text-ink-soft sm:text-sm">{perLabel(product)}</span>
            {perKgGuide(product) && <span className="block text-[11px] text-ink-faint sm:text-xs">{perKgGuide(product)}</span>}
          </p>
          <button
            onClick={add}
            disabled={soldOut}
            aria-label={`Add ${product.name} to cart`}
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition active:scale-90 disabled:cursor-not-allowed disabled:opacity-30 sm:h-11 sm:w-11 ${
              added ? "bg-[#1FA855] text-white" : "bg-navy text-white hover:bg-red"
            }`}
          >
            {added ? <Check className="h-5 w-5 animate-pop" /> : <Plus className="h-5 w-5 transition-transform duration-300 group-hover:rotate-90" />}
          </button>
        </div>
      </div>
    </article>
  );
}
