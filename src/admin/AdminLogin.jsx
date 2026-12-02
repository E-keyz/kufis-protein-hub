import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { isDemo } from "../lib/supabase";

export default function AdminLogin({ onSignIn, notAdmin, onSignOut }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const err = await onSignIn(email.trim(), password);
    if (err) setError(err === "Invalid login credentials" ? "That email and password don't match. Check them and try again." : err);
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16 sm:py-24">
      <div className="rounded-[32px] bg-white p-8 shadow-soft ring-1 ring-line">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-navy text-white">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-5 font-display text-3xl text-ink">Welcome back</h1>
        <p className="mt-1 text-ink-soft">Sign in to manage what's in the shop.</p>
        {isDemo && <p className="mt-3 rounded-2xl bg-ice/70 p-3 text-sm text-ice-ink">Practice mode: any email and password will sign you in.</p>}

        {notAdmin && (
          <div className="mt-5 rounded-2xl bg-gold-soft p-4 text-sm text-[#6E4F16]">
            You're signed in, but this account isn't set up as an admin. Add it to the <code>admins</code> table in Supabase (step 4 in the
            README).
            <button onClick={onSignOut} className="mt-2 block font-semibold underline">
              Sign out
            </button>
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="password" className="label">Password</label>
            <div className="relative">
              <input
                id="password"
                type={show ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field pr-12"
              />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-faint hover:text-navy" aria-label={show ? "Hide password" : "Show password"}>
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {error && <p className="text-sm font-semibold text-[#A3261F]">{error}</p>}
          <button disabled={busy} className="btn-primary w-full py-3.5">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
