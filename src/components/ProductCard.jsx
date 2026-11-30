import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Plus } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatNaira } from "../lib/format";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const soldOut = product.status === "sold_out";
  const href = `/product/${product.slug}`;

  const add = () => {
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group relative flex flex-col">
      <Link
        to={href}
        className="relative block aspect-[4/5] overflow-hidden rounded-arch bg-petal-soft ring-1 ring-line"
        aria-label={product.name}
      >
        {product.images[0] && (
          <img
            src={product.images[0]}
            alt=""
            loading="lazy"
            className={`h-full w-full object-cover transition duration-700 group-hover:scale-[1.04] ${
              soldOut ? "grayscale-[60%] opacity-70" : ""
            }`}
          />
        )}
        {soldOut ? (
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ink/85 px-4 py-1.5 text-sm font-semibold text-white">
            Sold out for now
          </span>
        ) : product.badge ? (
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold-soft px-4 py-1.5 text-sm font-semibold text-[#6E4F16]">
            {product.badge}
          </span>
        ) : null}
      </Link>

      <div className="mt-4 flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink-faint">{product.category}</p>
          <h3 className="mt-0.5 font-display text-[19px] leading-tight text-ink sm:text-[22px]">
            <Link to={href} className="hover:text-berry">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1.5 text-sm sm:text-[15px]">
            <span className="font-bold text-berry">{formatNaira(product.price)}</span>
            <span className="text-ink-soft"> / {product.unit}</span>
          </p>
        </div>
        <button
          onClick={add}
          disabled={soldOut}
          aria-label={`Add ${product.name} to basket`}
          className={`mt-1 grid h-10 w-10 shrink-0 place-items-center sm:h-11 sm:w-11 rounded-full transition active:scale-90 disabled:cursor-not-allowed disabled:opacity-30 ${
            added ? "bg-[#1F7A4D] text-white" : "bg-berry text-white hover:bg-berry-dark"
          }`}
        >
          {added ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
        </button>
      </div>
    </article>
  );
}
