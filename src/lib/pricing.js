// How a product's price, size and "ready in" time are worded everywhere on the site,
// so the shop, the cart, checkout and the WhatsApp order all say the same thing.
import { formatNaira } from "./format";

export const LEAD_TIMES = {
  today: { short: "Available today", long: "In stock: available for delivery today." },
  "24h": { short: "Ready in 24 hrs", long: "Sourced to order: ready about 24 hours after you order." },
  "48h": { short: "Ready in 48 hrs", long: "Sourced to order: ready about 48 hours after you order." },
  "72h": { short: "Ready in 72 hrs", long: "Sourced to order: ready about 72 hours after you order." },
  "1w": { short: "Ready in ~1 week", long: "Sourced to order: ready about a week after you order." },
};
const LEAD_ORDER = ["today", "24h", "48h", "72h", "1w"];

export const isPerKg = (p) => p.sold_by === "kg";

/** "kg" or the item word: "bird", "pack of 7", "piece". */
export const unitWord = (p) => (isPerKg(p) ? "kg" : String(p.unit || "item").replace(/^\s*per\s+/i, ""));

/** "per kg" / "per bird" */
export const perLabel = (p) => `per ${unitWord(p)}`;

const kg = (n) => `${Number(n).toLocaleString("en-NG", { maximumFractionDigits: 2 })} kg`;

/** "approx. 1.6–1.8 kg each" (items only), or "" when no weight is set. */
export function sizeLabel(p) {
  if (isPerKg(p)) return "";
  const lo = Number(p.weight_min) || 0;
  const hi = Number(p.weight_max) || 0;
  if (!lo && !hi) return "";
  const each = unitWord(p).startsWith("pack") ? "per pack" : "each";
  if (lo && hi && lo !== hi) return `approx. ${Number(lo).toLocaleString("en-NG")}–${kg(hi)} ${each}`;
  return `approx. ${kg(lo || hi)} ${each}`;
}

/** For items with a weight: a per-kg guide like "≈ ₦3,240/kg". */
export function perKgGuide(p) {
  if (isPerKg(p)) return "";
  const lo = Number(p.weight_min) || 0;
  const hi = Number(p.weight_max) || 0;
  const avg = lo && hi ? (lo + hi) / 2 : lo || hi;
  if (!avg || !p.price) return "";
  return `≈ ${formatNaira(Math.round(p.price / avg / 10) * 10)}/kg`;
}

/** Quantity as people say it: "2 kg" or "3 × bird". */
export function qtyLabel(p, qty) {
  return isPerKg(p) ? kg(qty) : `${qty} × ${unitWord(p)}`;
}

export const leadShort = (p) => (LEAD_TIMES[p.lead_time] || LEAD_TIMES.today).short;
export const leadLong = (p) => (LEAD_TIMES[p.lead_time] || LEAD_TIMES.today).long;
export const isSourcedToOrder = (p) => (p.lead_time || "today") !== "today";

/** The slowest "ready in" time across a basket, e.g. for the checkout note. */
export function slowestLeadTime(items) {
  return items.reduce((worst, i) => (LEAD_ORDER.indexOf(i.lead_time || "today") > LEAD_ORDER.indexOf(worst) ? i.lead_time : worst), "today");
}

/** One line of the WhatsApp order: "• 2 kg Premium Beef Cuts — ₦9,000 (ready in 48 hrs)" */
export function orderLine(item) {
  const size = sizeLabel(item);
  const what = isPerKg(item) ? `${kg(item.qty)} ${item.name}` : `${item.qty} × ${item.name} (${unitWord(item)}${size ? `, ${size}` : ""})`;
  const ready = isSourcedToOrder(item) ? ` (${leadShort(item).toLowerCase()})` : "";
  return `• ${what} — ${formatNaira(item.qty * item.price)}${ready}`;
}
