import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

/* ---------- Toasts: short confirmations that match the button the admin pressed ---------- */
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((text, tone = "ok") => {
    const id = Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex animate-pop items-center gap-2.5 rounded-full px-5 py-3 text-[15px] font-semibold text-white shadow-lift ${
              t.tone === "error" ? "bg-[#A3261F]" : "bg-ink"
            }`}
          >
            {t.tone === "error" ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4 text-[#7FD3A6]" />}
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);

/* ---------- Confirm dialog (replaces the browser's plain confirm box) ---------- */
export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel, busy }) {
  const cancelRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="absolute inset-0 animate-fade bg-ink/40 backdrop-blur-[2px]" onClick={onCancel} />
      <div className="relative w-full max-w-sm animate-pop rounded-[28px] bg-white p-7 shadow-2xl">
        <button onClick={onCancel} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-ink-faint hover:bg-petal-soft" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
        <div className="grid h-12 w-12 place-items-center rounded-full bg-[#FCE4E1] text-[#A3261F]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h2 id="confirm-title" className="mt-4 font-display text-2xl text-ink">
          {title}
        </h2>
        <p className="mt-2 text-ink-soft">{body}</p>
        <div className="mt-6 flex gap-3">
          <button ref={cancelRef} onClick={onCancel} className="btn-ghost flex-1">
            Keep it
          </button>
          <button onClick={onConfirm} disabled={busy} className="btn flex-1 bg-[#A3261F] text-white hover:bg-[#821E18]">
            {busy ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Toggle switch ---------- */
export function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-berry" : "bg-line"}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
    </button>
  );
}

export const STATUS_STYLE = {
  available: "bg-[#E3F3EA] text-[#1F6B44]",
  sold_out: "bg-gold-soft text-[#6E4F16]",
  hidden: "bg-[#EDE7E9] text-ink-soft",
};
