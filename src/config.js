// Everything the owner might want to change lives here.

export const BUSINESS_NAME = "Kufi's Protein Hub";

/**
 * WhatsApp number that receives orders (Nigerian format is fine, e.g. 08031234567).
 * Leave empty until you have it: WhatsApp will then ask the customer who to send the order to.
 */
export const BUSINESS_WHATSAPP = "";

export const DELIVERY_AREA = "Kano State";

export const CATEGORIES = ["Seafood", "Chicken", "Turkey", "Beef & More"];

/** Stored value -> what the admin sees. */
export const STATUS_LABEL = {
  available: "Available",
  sold_out: "Sold out",
  hidden: "Hidden",
};
