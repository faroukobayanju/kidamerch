import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { EASE } from "@/components/Reveal";
import { useCustomerAuth } from "@/lib/customer-auth";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/account")({ component: AccountPage });

function AccountPage() {
  const { user, loading, signIn, signUp, signOut } = useCustomerAuth();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [orders, setOrders] = useState<{ reference: string; created_at: string; total: number; status: string }[]>([]);
  const confirmationHandled = useRef(false);

  useEffect(() => {
    if (loading || confirmationHandled.current) return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has("confirmed")) return;

    confirmationHandled.current = true;
    if (user) {
      toast.success("Email confirmed", { description: "Your KIDA account is ready." });
    } else {
      toast.error("Email confirmed", { description: "Sign in to continue to your KIDA account." });
    }
  }, [loading, user]);

  useEffect(() => {
    let active = true;
    if (!user || !supabase) { setOrders([]); return () => { active = false; }; }
    void supabase.from("orders").select("reference, created_at, total, status").eq("customer_id", user.id).order("created_at", { ascending: false }).limit(10).then(({ data, error }) => {
      if (active && !error && data) setOrders(data as typeof orders);
    });
    return () => { active = false; };
  }, [user?.id]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const username = String(form.get("username") ?? "").trim();
    setBusy(true);
    const result = mode === "login" ? await signIn(email, password) : await signUp(username, email, password);
    setBusy(false);
    if (result.error) { toast.error("Could not continue", { description: result.error }); return; }
    if (mode === "signup" && result.confirmation) {
      toast.success("Check your email", { description: "Confirm your address, then sign in to your KIDA account." });
      setMode("login");
      return;
    }
    toast.success(mode === "login" ? "Welcome back" : "Your account is ready");
    void navigate({ to: "/" });
  };

  return (
    <main className="relative -mt-24 min-h-screen overflow-hidden bg-[#101114] px-5 pb-16 pt-32 text-white sm:px-8 sm:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div className="absolute -left-40 top-24 h-[32rem] w-[32rem] rounded-full bg-[#1459a8]/20 blur-[110px]" {...(reduce ? {} : { animate: { x: [0, 45, 0], y: [0, 30, 0] } })} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="absolute -right-40 bottom-0 h-[30rem] w-[30rem] rounded-full bg-[#a72d59]/15 blur-[110px]" {...(reduce ? {} : { animate: { x: [0, -35, 0], y: [0, -25, 0] } })} transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }} />
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      </div>

      <div className="relative mx-auto grid min-h-[min(720px,calc(100vh-9rem))] max-w-6xl items-center gap-12 lg:grid-cols-[1fr_0.78fr]">
        <motion.section initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
          <p className="eyebrow flex items-center gap-2 text-[#9ec9ff]"><Sparkles size={14} /> Your KIDA world</p>
          <h1 className="mt-6 max-w-2xl font-sans text-5xl font-medium leading-[0.96] tracking-[-0.06em] sm:text-7xl">Your next favorite is waiting.</h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-white/60 sm:text-base">Sign in to keep your wishlist, bag, and order history together. Your account will also be ready for preorder access and online payment when those options launch.</p>
          <div className="mt-10 hidden items-center gap-3 sm:flex">
            <div className="flex -space-x-2">{["#97caff", "#cc9df8", "#f29c9c"].map((color, i) => <span key={color} className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#101114] text-xs font-semibold text-[#101114]" style={{ backgroundColor: color }}>{["K", "I", "D"][i]}</span>)}</div>
            <p className="text-xs text-white/50">A home for everything you love.</p>
          </div>
        </motion.section>

        <motion.section initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, delay: 0.12, ease: EASE }} className="rounded-2xl border border-white/10 bg-[#181a20]/85 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-9">
          {loading ? <div className="h-80 animate-pulse rounded-xl bg-white/5" /> : user ? (
            <div className="py-8 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#9ec9ff]/10 text-[#9ec9ff]"><Sparkles size={21} /></div>
              <p className="eyebrow mt-5 text-[#9ec9ff]">Signed in</p>
              <h2 className="mt-2 text-2xl font-semibold">Welcome, {String(user.user_metadata["username"] ?? user.email?.split("@")[0] ?? "friend")}.</h2>
              <p className="mt-2 text-sm text-white/55">Your bag and wishlist are ready.</p>
              <div className="mt-8 border-t border-white/10 pt-6 text-left">
                <p className="eyebrow text-[10px] text-white/45">Recent orders</p>
                {orders.length ? <ul className="mt-3 divide-y divide-white/10">{orders.map((order) => <li key={order.reference} className="flex items-center justify-between gap-4 py-3 text-xs"><span><span className="block font-medium text-white/85">{order.reference}</span><span className="mt-1 block text-white/40">{new Date(order.created_at).toLocaleDateString()}</span></span><span className="text-right text-white/60">{order.status}<span className="mt-1 block text-white/85">₦{Number(order.total).toLocaleString()}</span></span></li>)}</ul> : <p className="mt-3 text-xs text-white/45">Your orders will appear here after checkout.</p>}
              </div>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link to="/shop" className="eyebrow inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[10px] text-[#111113]">Explore the shop <ArrowRight size={14} /></Link>
                <button type="button" onClick={() => void signOut()} className="eyebrow h-12 rounded-full border border-white/15 px-6 text-[10px] text-white/70">Sign out</button>
              </div>
            </div>
          ) : <>
            <div className="mb-8">
              <p className="eyebrow text-[10px] text-[#9ec9ff]">KIDA MEMBERS</p>
              <h2 className="mt-2 text-3xl font-medium tracking-tight">{mode === "login" ? "Welcome back." : "Make it yours."}</h2>
              <p className="mt-2 text-sm text-white/50">{mode === "login" ? "Sign in to pick up where you left off." : "Create an account for your personal collection."}</p>
            </div>
            <div className="mb-6 grid grid-cols-2 rounded-full border border-white/10 bg-black/20 p-1">
              {(["login", "signup"] as const).map((tab) => <button key={tab} type="button" onClick={() => setMode(tab)} className={`relative h-10 rounded-full text-xs transition-colors ${mode === tab ? "text-white" : "text-white/45"}`}>
                {mode === tab && <motion.span layoutId="account-tab" className="absolute inset-0 rounded-full bg-white/10" transition={{ duration: 0.25, ease: EASE }} />}
                <span className="relative">{tab === "login" ? "Sign in" : "Create account"}</span>
              </button>)}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.form key={mode} onSubmit={(event) => void submit(event)} initial={reduce ? false : { opacity: 0, x: mode === "login" ? -8 : 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: mode === "login" ? 8 : -8 }} transition={{ duration: 0.22 }} className="space-y-4">
                {mode === "signup" && <label className="block text-xs text-white/65">Username<input name="username" required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]{3,24}" autoComplete="username" placeholder="yourhandle" className={authInput} /><span className="mt-1 block text-[10px] text-white/35">3–24 letters, numbers, or underscores.</span></label>}
                <label className="block text-xs text-white/65">Email address<input name="email" required type="email" autoComplete="email" placeholder="you@example.com" className={authInput} /></label>
                <label className="block text-xs text-white/65">Password<span className="relative mt-2 block"><input name="password" required minLength={8} type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters" className={`${authInput} !mt-0 pr-12`} /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>
                <button disabled={busy} type="submit" className="eyebrow mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#a7ceff] text-[10px] text-[#101114] transition-transform hover:scale-[1.01] disabled:opacity-60">{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={14} /></button>
                <p className="flex items-center justify-center gap-2 pt-1 text-[10px] text-white/35"><LockKeyhole size={12} /> Your account is private and secure.</p>
              </motion.form>
            </AnimatePresence>
          </>}
        </motion.section>
      </div>
    </main>
  );
}

const authInput = "mt-2 h-12 w-full rounded-lg border border-white/10 bg-white/[0.035] px-4 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-[#9ec9ff]/60";
