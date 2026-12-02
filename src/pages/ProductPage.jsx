import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, CircleCheck, Clock, Minus, Plus, ShoppingBag, Snowflake, Sparkles, Truck } from "lucide-react";
import { useProducts } from "../context/ProductsContext";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import { WhatsAppIcon } from "../components/Brand";
import { formatNaira } from "../lib/format";
import { productEnquiryLink } from "../lib/whatsapp";
import { flyToCart, stagger } from "../lib/motion";
import { isPerKg, isSourcedToOrder, leadLong, perKgGuide, perLabel, sizeLabel } from "../lib/pricing";

export default function ProductPage() {
  const { slug } = useParams();
  const { products, loading } = useProducts();
  const { addItem, setOpen } = useCart();
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [added, setAdded] = useState(false);
  const [zoom, setZoom] = useState(null); // { x, y } in % while the mouse is over the photo
  const photoRef = useRef(null);

  const product = products.find((p) => p.slug === slug || p.id === slug);
  const similar = useMemo(
    () =>
      product
        ? products.filter((p) => p.id !== product.id && p.status === "available").sort((a, b) => (b.category === product.category) - (a.category === product.category)).slice(0, 3)
        : [],
    [products, product]
  );

  useEffect(() => {
    setQty(1);
    setPhoto(0);
    setAdded(false);
  }, [slug]);

  useEffect(() => {
    if (product) document.title = `${product.name} | Kufi's Protein Hub`;
    return () => {
      document.title = "Kufi's Protein Hub | Fresh protein, delivered cold across Kano";
    };
  }, [product]);

  if (loading) {
    return (
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-10 sm:px-8 md:grid-cols-2">
        <div className="aspect-[4/5] animate-pulse rounded-arch bg-mist-soft" />
        <div className="space-y-4 pt-10">
          <div className="h-10 w-3/4 animate-pulse rounded-full bg-mist-soft" />
          <div className="h-6 w-1/3 animate-pulse rounded-full bg-mist-soft" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-display text-4xl text-ink">This product isn't in the shop anymore</h1>
        <p className="mt-3 text-ink-soft">It may have been removed or renamed. Here's what's fresh today.</p>
        <Link to="/#shop" className="btn-primary mt-8">
          See today's market
        </Link>
      </div>
    );
  }

  const soldOut = product.status === "sold_out";
  const add = () => {
    flyToCart(photoRef.current, product.images[photo]);
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
      <Link to="/#shop" className="inline-flex items-center gap-1.5 text-[15px] font-medium text-ink-soft hover:text-navy">
        <ArrowLeft className="h-4 w-4" /> Back to the shop
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
        {/* Photos */}
        <div className="md:sticky md:top-24 md:self-start">
          {/* Hover to zoom: the photo enlarges around wherever the mouse is. */}
          <div
            ref={photoRef}
            data-reveal="zoom"
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onPointerLeave={() => setZoom(null)}
            className={`relative aspect-[4/5] overflow-hidden rounded-arch bg-mist-soft ring-1 ring-line ${zoom ? "cursor-zoom-in" : ""}`}
          >
            {product.images[photo] && (
              <img
                key={photo}
                src={product.images[photo]}
                alt={product.name}
                className={`h-full w-full animate-fade object-cover transition-transform duration-300 ease-out ${soldOut ? "grayscale-[50%]" : ""}`}
                style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              />
            )}
            {product.badge && !soldOut && (
              <span className="absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold-soft px-4 py-1.5 text-sm font-semibold text-[#6E4F16]">
                {product.badge}
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 flex justify-center gap-3">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setPhoto(i)}
                  aria-label={`Photo ${i + 1}`}
                  className={`h-20 w-16 overflow-hidden rounded-2xl ring-2 transition ${
                    i === photo ? "ring-navy" : "ring-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div data-reveal="right" className="md:pt-6">
          <p className="font-medium text-ink-faint">{product.category}</p>
          <h1 className="mt-1 font-display text-[42px] leading-[1.05] text-ink sm:text-[52px]">{product.name}</h1>
          <p className="mt-4 text-2xl">
            <span className="font-bold text-navy">{formatNaira(product.price)}</span>
            <span className="text-lg text-ink-soft"> {perLabel(product)}</span>
          </p>
          {(sizeLabel(product) || perKgGuide(product)) && (
            <p className="mt-1 flex flex-wrap gap-x-3 text-[15px] text-ink-soft">
              {sizeLabel(product) && <span>Size: {sizeLabel(product)}</span>}
              {perKgGuide(product) && <span className="text-ink-faint">{perKgGuide(product)}</span>}
            </p>
          )}
          <p
            className={`mt-4 inline-flex items-start gap-2 rounded-2xl px-4 py-2.5 text-[15px] font-medium ${
              isSourcedToOrder(product) ? "bg-ice text-ice-ink" : "bg-[#E3F3EA] text-[#1F6B44]"
            }`}
          >
            {isSourcedToOrder(product) ? <Clock className="mt-0.5 h-4 w-4 shrink-0" /> : <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" />}
            {leadLong(product)}
          </p>

          {product.description && <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink-soft">{product.description}</p>}

          <div className="mt-8 rounded-[28px] bg-white p-5 ring-1 ring-line sm:p-6">
            {soldOut ? (
              <div>
                <p className="font-semibold text-ink">Sold out for now</p>
                <p className="mt-1 text-ink-soft">Message us and we'll tell you when it's back in the freezer.</p>
                <a data-wa="product-soldout" data-wa-product={product.slug} href={productEnquiryLink(product)} target="_blank" rel="noreferrer" className="btn-whatsapp mt-4 w-full">
                  <WhatsAppIcon /> Ask when it's back
                </a>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink">{isPerKg(product) ? "How many kg?" : "Quantity"}</span>
                  <div className="flex items-center rounded-full bg-shell ring-1 ring-line">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center rounded-full hover:bg-mist-soft" aria-label="One less">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-10 px-1 text-center text-lg font-semibold" aria-live="polite">
                      {isPerKg(product) ? `${qty} kg` : qty}
                    </span>
                    <button onClick={() => setQty((q) => q + 1)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-mist-soft" aria-label="One more">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-2 text-right text-sm text-ink-faint">
                  Total {formatNaira(product.price * qty)}
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button onClick={add} className={`btn py-3.5 text-white ${added ? "bg-[#1FA855]" : "bg-navy hover:bg-navy-dark"}`}>
                    {added ? <Check className="h-5 w-5" /> : <ShoppingBag className="h-5 w-5" />}
                    {added ? "Added to cart" : "Add to cart"}
                  </button>
                  <a data-wa="product" data-wa-product={product.slug} href={productEnquiryLink(product, qty)} target="_blank" rel="noreferrer" className="btn-ghost py-3.5">
                    <WhatsAppIcon className="h-5 w-5 text-[#1FA855]" /> Order just this
                  </a>
                </div>
                {added && (
                  <button onClick={() => setOpen(true)} className="mt-3 w-full animate-fade text-center text-[15px] font-semibold text-navy hover:underline">
                    View cart and order
                  </button>
                )}
              </>
            )}
          </div>

          <ul className="mt-8 grid grid-cols-3 gap-3 text-center text-sm text-ice-ink">
            <li className="rounded-2xl bg-ice/70 px-3 py-4">
              <Snowflake className="mx-auto mb-1.5 h-5 w-5" /> Cold chain kept
            </li>
            <li className="rounded-2xl bg-ice/70 px-3 py-4">
              <Sparkles className="mx-auto mb-1.5 h-5 w-5" /> Cleaned and packed
            </li>
            <li className="rounded-2xl bg-ice/70 px-3 py-4">
              <Truck className="mx-auto mb-1.5 h-5 w-5" /> {isSourcedToOrder(product) ? "Delivered in Kano" : "Same day in Kano"}
            </li>
          </ul>

          {product.origin && (
            <div className="mt-10">
              <h2 className="font-display text-2xl text-ink">Where it comes from</h2>
              <p className="mt-2 leading-relaxed text-ink-soft">{product.origin}</p>
            </div>
          )}

          {product.nutrition.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-2xl text-ink">Nutrition per 100g</h2>
              <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {product.nutrition.map((n) => (
                  <div key={n.label} className="rounded-2xl bg-mist-soft px-4 py-3">
                    <dt className="text-sm text-ink-soft">{n.label}</dt>
                    <dd className="mt-0.5 text-lg font-semibold text-ink">{n.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-3xl text-ink sm:text-4xl">You might also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
            {similar.map((p, i) => (
              <ProductCard key={p.id} product={p} reveal={stagger(i, 90)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
