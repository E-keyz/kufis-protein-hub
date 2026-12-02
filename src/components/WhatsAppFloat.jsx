import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { WhatsAppIcon } from "./Brand";
import { helloLink } from "../lib/whatsapp";

/** A round WhatsApp button that slides in once you scroll past the top of the page. */
export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Checkout already has its own big WhatsApp button.
  if (pathname === "/checkout") return null;

  return (
    <a
      href={helloLink()}
      data-wa="float"
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      tabIndex={show ? 0 : -1}
      className={`group fixed bottom-4 right-4 z-30 flex items-center transition-all duration-500 sm:bottom-7 sm:right-7 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <span className="mr-3 hidden translate-x-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink opacity-0 shadow-soft transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block">
        Chat with us
      </span>
      <span className="relative grid h-12 w-12 place-items-center rounded-full bg-[#1FA855] sm:h-14 sm:w-14 text-white shadow-lift transition duration-300 group-hover:scale-110 group-active:scale-95">
        <span className="absolute inset-0 rounded-full bg-[#1FA855]" style={{ animation: "ring-pulse 2.2s ease-out infinite" }} aria-hidden="true" />
        <WhatsAppIcon className="relative h-6 w-6 sm:h-7 sm:w-7" />
      </span>
    </a>
  );
}
