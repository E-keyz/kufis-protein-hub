import { Link } from "react-router-dom";
import { Logo, WhatsAppIcon } from "./Brand";
import { helloLink } from "../lib/whatsapp";
import { CATEGORIES, DELIVERY_AREA } from "../config";

export default function Footer() {
  return (
    <footer className="mt-24 bg-berry-dark text-petal">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo light />
          <p className="mt-5 leading-relaxed text-petal/75">
            Fresh seafood, chicken, turkey and beef, cleaned and kept cold from our freezer to your kitchen. Delivering
            across {DELIVERY_AREA}.
          </p>
          <a href={helloLink()} target="_blank" rel="noreferrer" className="btn mt-6 bg-petal text-berry-dark hover:bg-white">
            <WhatsAppIcon /> Message us on WhatsApp
          </a>
        </div>

        <div>
          <h3 className="font-display text-xl text-white">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-petal/75">
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link to={`/?category=${encodeURIComponent(c)}#shop`} className="hover:text-white">
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-xl text-white">Our promise</h3>
          <ul className="mt-4 space-y-2.5 text-petal/75">
            <li>Cleaned and hygienically packed</li>
            <li>Cold chain from freezer to door</li>
            <li>Same-day delivery in Kano</li>
            <li>Bulk and party orders welcome</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-6 text-sm text-petal/60 sm:px-8">
          © {new Date().getFullYear()} Kufi's Protein Hub. Delivering within {DELIVERY_AREA} only.
        </p>
      </div>
    </footer>
  );
}
