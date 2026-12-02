// Small motion helpers shared by the shop. No libraries: CSS does the animating,
// these just decide when. Everything is skipped for people who ask for reduced motion.
import { useEffect } from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Scroll reveal: any element with a `data-reveal` attribute fades and slides in the first time it
 * scrolls into view. Elements added later (e.g. products after a category change) are picked up too.
 * Use style={{ "--d": "120ms" }} on an element to delay it, for staggered groups.
 */
export function useScrollReveal(dep) {
  useEffect(() => {
    const root = document.documentElement;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      root.classList.remove("reveal-on");
      return;
    }
    root.classList.add("reveal-on");

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute("data-shown", "");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    const watch = (scope) =>
      scope.querySelectorAll?.("[data-reveal]:not([data-shown])").forEach((el) => io.observe(el));

    watch(document);
    // Whenever the page changes, rescan once per frame (observing an element twice is harmless).
    let frame = 0;
    const mo = new MutationObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        watch(document);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      mo.disconnect();
    };
  }, [dep]);
}

/** Stagger helper: delay for the i-th item in a group, capped so long lists don't drag. */
export const stagger = (i, step = 70, max = 420) => ({ "--d": `${Math.min(i * step, max)}ms` });

/**
 * "Fly to cart": a copy of the product photo flies from where it was tapped into the cart icon.
 * When it lands, the cart icon gives a little bounce (the header listens for "cart:landed").
 */
export function flyToCart(fromEl, imageUrl) {
  const target = document.getElementById("cart-icon");
  const land = () => window.dispatchEvent(new Event("cart:landed"));
  if (!fromEl || !target || !imageUrl || prefersReducedMotion()) {
    land();
    return;
  }
  const a = fromEl.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = Math.min(a.width, a.height, 160);
  const startX = a.left + a.width / 2 - size / 2;
  const startY = a.top + a.height / 2 - size / 2;
  const dx = b.left + b.width / 2 - (startX + size / 2);
  const dy = b.top + b.height / 2 - (startY + size / 2);

  const ghost = document.createElement("img");
  ghost.src = imageUrl;
  ghost.alt = "";
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${startX}px`,
    top: `${startY}px`,
    width: `${size}px`,
    height: `${size}px`,
    objectFit: "cover",
    borderRadius: "22px",
    zIndex: 70,
    pointerEvents: "none",
    boxShadow: "0 18px 40px -12px rgba(11,31,74,.55)",
    border: "3px solid #fff",
  });
  document.body.appendChild(ghost);

  // A curved path: up a little first, then down into the cart.
  const anim = ghost.animate(
    [
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1, borderRadius: "22px" },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(.62) rotate(-8deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(12deg)`, opacity: 0.35, borderRadius: "50%" },
    ],
    { duration: 780, easing: "cubic-bezier(.45,.05,.3,1)" }
  );
  anim.onfinish = () => {
    ghost.remove();
    land();
  };
}
