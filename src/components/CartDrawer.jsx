import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatNaira } from "../lib/format";

export default function CartDrawer() {
  const { items, open, setOpen, updateQty, removeItem, subtotal, count } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Your basket">
      <div className="absolute inset-0 animate-fade bg-ink/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md animate-drawer flex-col bg-shell shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-2xl text-ink">
            Your basket{count ? <span className="ml-2 text-base font-sans font-semibold text-ink-faint">{count} items</span> : null}
          </h2>
          <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-petal-soft" aria-label="Close basket">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-petal-soft text-berry">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <p className="mt-5 font-display text-2xl text-ink">Your basket is empty</p>
            <p className="mt-2 text-ink-soft">Pick something fresh for tonight's pot.</p>
            <button
              className="btn-primary mt-6"
              onClick={() => {
                setOpen(false);
                navigate("/#shop");
              }}
            >
              Browse the shop
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-5">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setOpen(false)}
                    className="block h-20 w-16 shrink-0 overflow-hidden rounded-t-full rounded-b-xl bg-petal-soft"
                  >
                    {item.image && <img src={item.image} alt="" className="h-full w-full object-cover" />}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <p className="font-semibold leading-snug text-ink">{item.name}</p>
                      <button onClick={() => removeItem(item.id)} className="text-ink-faint hover:text-berry" aria-label={`Remove ${item.name}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm text-ink-soft">
                      {formatNaira(item.price)} / {item.unit}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full bg-white ring-1 ring-line">
                        <button onClick={() => updateQty(item.id, item.qty - 1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-petal-soft" aria-label="One less">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-semibold">{item.qty}</span>
                        <button onClick={() => updateQty(item.id, item.qty + 1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-petal-soft" aria-label="One more">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-bold text-berry">{formatNaira(item.qty * item.price)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line bg-white px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-ink-soft">Subtotal</span>
                <span className="font-display text-2xl text-ink">{formatNaira(subtotal)}</span>
              </div>
              <p className="mt-1 text-sm text-ink-faint">Delivery fee is confirmed on WhatsApp.</p>
              <button
                className="btn-primary mt-4 w-full py-3.5"
                onClick={() => {
                  setOpen(false);
                  navigate("/checkout");
                }}
              >
                Continue to order details
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
