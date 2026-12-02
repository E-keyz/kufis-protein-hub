import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { WhatsAppIcon } from "./Brand";
import { whatsappLink } from "../lib/whatsapp";

const img = (id) => `https://images.unsplash.com/${id}?q=80&w=1920&auto=format&fit=crop`;

// Edit the slides here. `tone` picks the colour of the small label.
const SLIDES = [
  {
    tag: "Fresh catch of the day",
    tone: "bg-red text-white",
    title: "The ocean's finest,",
    accent: "delivered fresh.",
    accentClass: "text-sky",
    text: "Prawns, croaker and more, kept on ice from the market to your door in Kano.",
    cta: { label: "Shop seafood", to: "/?category=Seafood#shop" },
    image: img("photo-1615141982883-c7ad0e69fd62"),
  },
  {
    tag: "Exciting news",
    tone: "bg-gold-bright text-navy-dark",
    title: "The Protein Bank",
    accent: "is here.",
    accentClass: "text-gold-bright",
    text: "Plan ahead, buy in batches and create your own package with the proteins you need, in the quantities you want.",
    cta: { label: "Build your package", href: whatsappLink("Hello Kufi's, I'd like to build a Protein Bank package.") },
    secondary: { label: "See packages", to: "/?category=Packages%20%26%20Deals#shop" },
    image: img("photo-1551028150-64b9f398f678"),
  },
  {
    tag: "Properly chilled",
    tone: "bg-navy-light text-white",
    title: "Fresh & quality proteins,",
    accent: "always.",
    accentClass: "text-sky",
    text: "Chicken, turkey, beef, goat, fish and more, hygienically handled and delivered fresh in Kano.",
    cta: { label: "Shop now", to: "/#shop" },
    image: img("photo-1587593810167-a84920ea0781"),
  },
];

const INTERVAL = 6500;

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const count = SLIDES.length;

  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count]);

  const [reduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // Autoplay is driven by the active dot's fill animation (onAnimationEnd below), so pausing on hover
  // freezes the dot and the slide together. With reduced motion there's no autoplay.

  const onKey = (e) => {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  };

  return (
    <section
      className="relative h-[540px] overflow-hidden bg-black sm:h-[580px] lg:h-[620px]"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={(e) => {
        setPaused(false);
        e.currentTarget.style.setProperty("--px", 0);
        e.currentTarget.style.setProperty("--py", 0);
      }}
      onMouseMove={(e) => {
        // The photo shifts slightly against the mouse for a sense of depth.
        if (reduceMotion) return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      }}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKey}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {SLIDES.map((s, i) => {
        const active = i === index;
        return (
          <div
            key={s.title}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-1000 ${active ? "z-10 opacity-100" : "z-0 opacity-0"}`}
          >
            <img
              src={s.image}
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              className={`h-full w-full object-cover transition-[transform,translate] duration-[7000ms,600ms] ease-out ${active ? "scale-105" : "scale-100"}`}
              style={{ translate: "calc(var(--px, 0) * -24px) calc(var(--py, 0) * -16px)" }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            {active && (
              <div className="absolute inset-0 flex items-center">
                <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-24">
                  <div className="max-w-2xl">
                    <span className={`inline-block animate-rise rounded-full px-4 py-1.5 text-[13px] font-semibold tracking-wide ${s.tone}`}>{s.tag}</span>
                    <h2 className="mt-5 animate-rise font-display text-[42px] font-bold leading-[1.05] text-white [animation-delay:.08s] sm:text-6xl lg:text-7xl">
                      {s.title}
                      <span className={`block italic ${s.accentClass}`}>{s.accent}</span>
                    </h2>
                    <p className="mt-5 max-w-lg animate-rise text-lg leading-relaxed text-white/85 [animation-delay:.16s]">{s.text}</p>
                    <div className="mt-8 flex animate-rise flex-wrap gap-3 [animation-delay:.24s]">
                      {s.cta.href ? (
                        <a data-wa="hero" href={s.cta.href} target="_blank" rel="noreferrer" tabIndex={active ? 0 : -1} className="btn bg-white px-7 py-3.5 text-navy-dark hover:bg-gold-bright">
                          <WhatsAppIcon className="h-[18px] w-[18px] text-[#1FA855]" /> {s.cta.label}
                        </a>
                      ) : (
                        <Link to={s.cta.to} tabIndex={active ? 0 : -1} className="btn bg-white px-7 py-3.5 text-navy-dark hover:bg-gold-bright">
                          {s.cta.label}
                        </Link>
                      )}
                      {s.secondary && (
                        <Link to={s.secondary.to} tabIndex={active ? 0 : -1} className="btn border border-white/40 px-6 py-3.5 text-white hover:border-white hover:bg-white/10">
                          {s.secondary.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      <button
        onClick={() => go(index - 1)}
        className="absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 lg:grid"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={() => go(index + 1)}
        className="absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 lg:grid"
        aria-label="Next slide"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <div className="absolute inset-x-0 bottom-7 z-20 flex justify-center gap-2.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1}: ${s.title} ${s.accent}`}
            aria-current={i === index}
            className={`relative h-2.5 overflow-hidden rounded-full transition-all duration-300 ${i === index ? "w-12 bg-white/35" : "w-2.5 bg-white/50 hover:bg-white/80"}`}
          >
            {/* The active dot fills up as the slide plays, and freezes while you hover. */}
            {i === index && (
              <span
                key={index}
                className="absolute inset-0 origin-left rounded-full bg-white"
                style={{
                  animation: reduceMotion ? "none" : `dot-fill ${INTERVAL}ms linear forwards`,
                  animationPlayState: paused ? "paused" : "running",
                }}
                onAnimationEnd={() => go(index + 1)}
              />
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
