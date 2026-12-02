import { Link } from "react-router-dom";
import { Logo, WhatsAppIcon } from "./Brand";
import { helloLink } from "../lib/whatsapp";
import { CATEGORIES, DELIVERY_AREA } from "../config";

export default function Footer() {
  return (
    <footer className="mt-24 bg-navy-dark text-white/75">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo light className="h-28" />
          <p className="mt-5 leading-relaxed">
            Chicken, turkey, beef, goat, fish and seafood, cleaned and kept cold from our freezer to your kitchen. Delivering across {DELIVERY_AREA}.
          </p>
          <a data-wa="footer" href={helloLink()} target="_blank" rel="noreferrer" className="btn-whatsapp mt-6">
            <WhatsAppIcon /> Order on WhatsApp
          </a>
        </div>

        <div>
          <h3 className="font-display text-xl font-bold text-white">Shop</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 md:grid-cols-1">
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link to={`/?category=${encodeURIComponent(c)}#shop`} className="hover:text-gold-bright">
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-xl font-bold text-white">Our promise</h3>
          <ul className="mt-4 space-y-2.5">
            <li>Cleaned and hygienically packed</li>
            <li>Cold chain from freezer to door</li>
            <li>Same-day delivery in Kano</li>
            <li>Bulk and party orders welcome</li>
          </ul>
        </div>
      </div>
      <div className="bg-black">
        <p className="mx-auto max-w-7xl px-5 py-5 text-sm text-white/60 sm:px-8">
          © {new Date().getFullYear()} Kufi's Protein Hub. Delivering within {DELIVERY_AREA} only.
        </p>
      </div>
    </footer>
  );
}
