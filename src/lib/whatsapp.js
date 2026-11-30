import { BUSINESS_NAME, BUSINESS_WHATSAPP } from "../config";
import { formatNaira } from "./format";

/** 0803... or +234803... -> the digits-only international form WhatsApp expects. */
function toInternational(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "234" + digits.slice(1);
  return digits;
}

export function whatsappLink(text) {
  const phone = toInternational(BUSINESS_WHATSAPP);
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export const helloLink = () => whatsappLink(`Hello ${BUSINESS_NAME}, I'd like to ask about your products.`);

export function productEnquiryLink(product, qty = 1) {
  return whatsappLink(
    `Hello ${BUSINESS_NAME}, I'd like to order:\n\n• ${qty} × ${product.name} (${product.unit}) — ${formatNaira(
      product.price * qty
    )}\n\nIs it available today?`
  );
}

export function orderLink(items, subtotal, customer) {
  const lines = items.map((i) => `• ${i.qty} × ${i.name} (${i.unit}) — ${formatNaira(i.qty * i.price)}`);
  const parts = [
    `Hello ${BUSINESS_NAME}, I'd like to place an order.`,
    "",
    ...lines,
    "",
    `Subtotal: ${formatNaira(subtotal)}`,
    "",
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Address: ${customer.address}, ${customer.area}`,
  ];
  if (customer.when) parts.push(`Delivery: ${customer.when}`);
  if (customer.note) parts.push(`Note: ${customer.note}`);
  return whatsappLink(parts.join("\n"));
}
