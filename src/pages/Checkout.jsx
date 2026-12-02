import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock, Info, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { WhatsAppIcon } from "../components/Brand";
import { formatNaira } from "../lib/format";
import { orderLink } from "../lib/whatsapp";
import { trackWhatsAppClick } from "../lib/track";
import { LEAD_TIMES, isPerKg, isSourcedToOrder, leadShort, perLabel, slowestLeadTime } from "../lib/pricing";
import { DELIVERY_AREA } from "../config";

const SAVED = "kufis-customer";
const loadCustomer = () => {
  try {
    return JSON.parse(localStorage.getItem(SAVED) || "{}");
  } catch {
    return {};
  }
};

export default function Checkout() {
  const { items, updateQty, removeItem, subtotal, clear } = useCart();
  const saved = loadCustomer();
  const [form, setForm] = useState({
    name: saved.name || "",
    phone: saved.phone || "",
    address: saved.address || "",
    area: saved.area || "",
    when: "As soon as possible",
    note: "",
  });
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const { name, phone, address, area } = form;
    try {
      localStorage.setItem(SAVED, JSON.stringify({ name, phone, address, area }));
    } catch {
      /* ignore */
    }
    trackWhatsAppClick("checkout");
    window.open(orderLink(items, subtotal, form), "_blank", "noopener");
    setSent(true);
  };

  if (sent) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#1FA855] text-white">
          <WhatsAppIcon className="h-9 w-9" />
        </div>
        <h1 className="mt-6 font-display text-4xl text-ink">Your order is ready to send</h1>
        <p className="mt-3 text-lg text-ink-soft">
          WhatsApp has opened with your order written out. Press send there, and we'll reply with the total and delivery time.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a data-wa="checkout" href={orderLink(items, subtotal, form)} target="_blank" rel="noreferrer" className="btn-whatsapp">
            <WhatsAppIcon /> Open WhatsApp again
          </a>
          <Link to="/" onClick={clear} className="btn-ghost">
            Done, empty my cart
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-display text-4xl text-ink">Your cart is empty</h1>
        <p className="mt-3 text-ink-soft">Add a few things first, then come back here to send your order.</p>
        <Link to="/#shop" className="btn-primary mt-8">
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
      <Link to="/#shop" className="inline-flex items-center gap-1.5 text-[15px] font-medium text-ink-soft hover:text-navy">
        <ArrowLeft className="h-4 w-4" /> Keep shopping
      </Link>
      <h1 className="mt-6 font-display text-[42px] leading-tight text-ink sm:text-5xl">Where should we deliver?</h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <form id="order" onSubmit={submit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">Your name</label>
              <input id="name" required autoComplete="name" value={form.name} onChange={set("name")} className="field" />
            </div>
            <div>
              <label htmlFor="phone" className="label">Phone number</label>
              <input id="phone" required type="tel" autoComplete="tel" placeholder="0803 000 0000" value={form.phone} onChange={set("phone")} className="field" />
            </div>
          </div>
          <div>
            <label htmlFor="address" className="label">Street address</label>
            <input id="address" required autoComplete="street-address" placeholder="House number and street" value={form.address} onChange={set("address")} className="field" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="area" className="label">Area</label>
              <input id="area" required placeholder="e.g. Nassarawa GRA" value={form.area} onChange={set("area")} className="field" />
            </div>
            <div>
              <label htmlFor="when" className="label">Delivery time</label>
              <select id="when" value={form.when} onChange={set("when")} className="field">
                <option>As soon as possible</option>
                <option>This afternoon</option>
                <option>This evening</option>
                <option>Tomorrow morning</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="note" className="label">Anything else? (optional)</label>
            <textarea id="note" rows={3} placeholder="Gate colour, cut preferences, landmarks…" value={form.note} onChange={set("note")} className="field" />
          </div>
          {slowestLeadTime(items) !== "today" && (
            <p className="flex items-start gap-2.5 rounded-2xl bg-gold-soft p-4 text-[15px] text-[#6E4F16]">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />
              Some items in your order are sourced for you: your full order will be{" "}
              {LEAD_TIMES[slowestLeadTime(items)].short.toLowerCase()} after you send it. We'll agree the delivery day on WhatsApp.
            </p>
          )}
          <p className="flex items-start gap-2.5 rounded-2xl bg-ice/70 p-4 text-[15px] text-ice-ink">
            <Info className="mt-0.5 h-4 w-4 shrink-0" /> We deliver within {DELIVERY_AREA} only, so your order stays properly cold. We'll confirm the
            delivery fee on WhatsApp.
          </p>
        </form>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[28px] bg-white p-6 ring-1 ring-line">
            <h2 className="font-display text-2xl text-ink">Your order</h2>
            <ul className="mt-4 divide-y divide-line">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-4">
                  <div className="h-14 w-12 shrink-0 overflow-hidden rounded-2xl bg-mist-soft">
                    {item.image && <img src={item.image} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-ink-soft">
                      {formatNaira(item.price)} {perLabel(item)}
                      {isSourcedToOrder(item) && <span className="ml-1.5 font-semibold text-ice-ink">{leadShort(item)}</span>}
                    </p>
                    <div className="mt-1 flex items-center gap-1">
                      <button type="button" onClick={() => updateQty(item.id, item.qty - 1)} className="grid h-7 w-7 place-items-center rounded-full ring-1 ring-line hover:bg-mist-soft" aria-label="One less">
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-7 px-1 text-center text-sm font-semibold">{isPerKg(item) ? `${item.qty} kg` : item.qty}</span>
                      <button type="button" onClick={() => updateQty(item.id, item.qty + 1)} className="grid h-7 w-7 place-items-center rounded-full ring-1 ring-line hover:bg-mist-soft" aria-label="One more">
                        <Plus className="h-3 w-3" />
                      </button>
                      <button type="button" onClick={() => removeItem(item.id)} className="ml-1 grid h-7 w-7 place-items-center text-ink-faint hover:text-navy" aria-label={`Remove ${item.name}`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <span className="font-semibold text-ink">{formatNaira(item.qty * item.price)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 space-y-1.5 border-t border-line pt-4">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal</span>
                <span>{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-soft">
                <span>Delivery</span>
                <span>Confirmed on WhatsApp</span>
              </div>
            </div>
            <button type="submit" form="order" className="btn-whatsapp mt-6 w-full py-4 text-base">
              <WhatsAppIcon /> Send order on WhatsApp
            </button>
            <p className="mt-3 text-center text-sm text-ink-faint">You pay after we confirm. Nothing is charged here.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
