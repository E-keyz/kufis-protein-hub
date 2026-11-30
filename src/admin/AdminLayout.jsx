import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ExternalLink, FlaskConical, LogOut } from "lucide-react";
import { isDemo, isSupabaseConfigured, supabase } from "../lib/supabase";
import { Logo } from "../components/Brand";
import AdminLogin from "./AdminLogin";
import { ToastProvider } from "./ui";

const DEMO_SESSION = "kufis-demo-admin";

/** Owner-only area at /admin. Not linked anywhere on the shop. */
export default function AdminLayout() {
  // Only the user's id matters. Supabase re-sends the login event when the tab regains focus;
  // storing just the id means those repeats change nothing.
  const [userId, setUserId] = useState(() => (isDemo ? sessionStorage.getItem(DEMO_SESSION) : null));
  const [email, setEmail] = useState(() => (isDemo ? sessionStorage.getItem(DEMO_SESSION) : ""));
  const [isAdmin, setIsAdmin] = useState(isDemo);
  const [checking, setChecking] = useState(!isDemo && isSupabaseConfigured);

  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Keep the admin out of search engines.
  useEffect(() => {
    document.title = "Admin | Kufi's Protein Hub";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  useEffect(() => {
    if (isDemo || !isSupabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user.id ?? null);
      setEmail(data.session?.user.email ?? "");
      if (!data.session) setChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setUserId(s?.user.id ?? null);
      setEmail(s?.user.email ?? "");
      if (!s) {
        setIsAdmin(false);
        setChecking(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isDemo || !userId) return;
    setChecking(true);
    supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data }) => {
        setIsAdmin(Boolean(data));
        setChecking(false);
      });
  }, [userId]);

  const signIn = async (mail, password) => {
    if (isDemo) {
      sessionStorage.setItem(DEMO_SESSION, mail);
      setUserId(mail);
      setEmail(mail);
      return null;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: mail, password });
    return error ? error.message : null;
  };
  const signOut = async () => {
    if (isDemo) {
      sessionStorage.removeItem(DEMO_SESSION);
      setUserId(null);
      return;
    }
    await supabase.auth.signOut();
  };

  let body;
  if (!isSupabaseConfigured && !isDemo) {
    body = (
      <div className="mx-auto max-w-md px-5 py-20 text-center text-ink-soft">
        The admin panel isn't connected to Supabase yet. Add <code>VITE_SUPABASE_URL</code> and{" "}
        <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to the hosting variables, then redeploy.
      </div>
    );
  } else if (checking) {
    body = <div className="py-24 text-center text-ink-soft">Checking your sign-in…</div>;
  } else if (!userId || !isAdmin) {
    body = <AdminLogin onSignIn={signIn} notAdmin={Boolean(userId && !isAdmin)} onSignOut={signOut} />;
  } else {
    body = <Outlet />;
  }

  const signedIn = Boolean(userId && isAdmin);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#FCF5F4]">
        {isDemo && (
          <div className="flex items-center justify-center gap-2 bg-ice px-4 py-2 text-center text-sm font-medium text-ice-ink">
            <FlaskConical className="h-4 w-4 shrink-0" />
            Practice mode: changes are saved in this browser only. Connect Supabase to go live.
          </div>
        )}
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <Logo to="/admin" />
              <span className="rounded-full bg-petal-soft px-2.5 py-1 text-xs font-semibold text-berry">Admin</span>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/" target="_blank" className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft hover:bg-petal-soft hover:text-berry sm:inline-flex">
                <ExternalLink className="h-4 w-4" /> View shop
              </Link>
              {signedIn && (
                <button onClick={signOut} title={email} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft ring-1 ring-line hover:text-berry hover:ring-berry">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              )}
            </div>
          </div>
        </header>
        {body}
      </div>
    </ToastProvider>
  );
}
