import { BUSINESS_NAME, BUSINESS_WHATSAPP } from "../config";
import { formatNaira } from "./format";
import { LEAD_TIMES, isSourcedToOrder, orderLine, slowestLeadTime } from "./pricing";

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
  const ask = isSourcedToOrder(product) ? "When can it be ready?" : "Is it available today?";
  return whatsappLink(`Hello ${BUSINESS_NAME}, I'd like to order:\n\n${orderLine({ ...product, qty })}\n\n${ask}`);
}

export function orderLink(items, subtotal, customer) {
  const slowest = slowestLeadTime(items);
  const parts = [
    `Hello ${BUSINESS_NAME}, I'd like to place an order.`,
    "",
    ...items.map(orderLine),
    "",
    `Subtotal: ${formatNaira(subtotal)}`,
  ];
  if (slowest !== "today") parts.push(`Some items are sourced to order: ${LEAD_TIMES[slowest].short.toLowerCase()}.`);
  parts.push("", `Name: ${customer.name}`, `Phone: ${customer.phone}`, `Address: ${customer.address}, ${customer.area}`);
  if (customer.when) parts.push(`Delivery: ${customer.when}`);
  if (customer.note) parts.push(`Note: ${customer.note}`);
  return whatsappLink(parts.join("\n"));
}
