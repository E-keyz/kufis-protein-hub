import { Link } from "react-router-dom";
import { ConciergeBell } from "lucide-react";

export function Logo({ light = false, to = "/" }) {
  return (
    <Link to={to} className="group flex items-center gap-2.5 leading-none" aria-label="Kufi's Protein Hub, home">
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${light ? "bg-white/10 text-gold-bright" : "bg-navy text-gold-bright"}`}
        aria-hidden="true"
      >
        <ConciergeBell className="h-[22px] w-[22px]" />
      </span>
      <span className="flex flex-col">
        <span className={`font-display text-[24px] font-bold tracking-tight ${light ? "text-white" : "text-navy"}`}>KUFI'S</span>
        <span className={`mt-0.5 text-[13px] font-semibold ${light ? "text-sky" : "text-navy-light"}`}>Protein Hub</span>
      </span>
    </Link>
  );
}

export function WhatsAppIcon({ className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23a7.5 7.5 0 0 1-1.38-1.72c-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.76-1.84-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.6.19 1.14.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  );
}
