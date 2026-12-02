// Everything the owner might want to change lives here.

export const BUSINESS_NAME = "Kufi's Protein Hub";

/**
 * WhatsApp number that receives orders (Nigerian format is fine, e.g. 08031234567).
 * Leave empty until you have it: WhatsApp will then ask the customer who to send the order to.
 */
export const BUSINESS_WHATSAPP = "+234 816 766 5794";

export const DELIVERY_AREA = "Kano State";

const photo = (id) => `https://images.unsplash.com/${id}?q=75&w=600&auto=format&fit=crop`;

/**
 * Shop categories, in the order shown on the site. The photo is used on the "Shop by category" tiles.
 * Swap any photo for your own (paste the image address here).
 */
export const CATEGORY_LIST = [
  { name: "Chicken", photo: photo("photo-1587593810167-a84920ea0781") },
  { name: "Turkey", photo: photo("photo-1574672280600-4accfa5b6f98") },
  { name: "Beef", photo: photo("photo-1602470520998-f4a52199a3d6") },
  { name: "Goat", photo: photo("photo-1613454320437-0c228c8b1723") },
  { name: "Fish", photo: photo("photo-1498654200943-1088dd4438ae") },
  { name: "Seafood", photo: photo("photo-1565680018434-b513d5e5fd47") },
  { name: "Offals", photo: photo("photo-1604503468506-a8da13d82791") },
  { name: "Packages & Deals", photo: photo("photo-1607623814075-e51df1bdc82f") },
];
export const CATEGORIES = CATEGORY_LIST.map((c) => c.name);

// Customer testimonials are added from the admin panel (Admin -> Testimonials).

/** Stored value -> what the admin sees. */
export const STATUS_LABEL = {
  available: "Available",
  sold_out: "Sold out",
  hidden: "Hidden",
};
