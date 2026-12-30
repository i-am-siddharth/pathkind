"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ExternalLink, KeyRound, Loader2, LogOut, User } from "lucide-react";

export type UserProfile = {
  name: string;
  email?: string;
  picture?: string;
  provider: "google" | "local";
};

export function normalizeUser(raw: unknown): UserProfile | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    return trimmed ? { name: trimmed, provider: "local" } : null;
  }
  if (typeof raw === "object" && raw !== null && "name" in raw) {
    const obj = raw as Partial<UserProfile>;
    if (typeof obj.name === "string" && obj.name.trim()) {
      return {
        name: obj.name.trim(),
        email: typeof obj.email === "string" ? obj.email : undefined,
        picture: typeof obj.picture === "string" ? obj.picture : undefined,
        provider: obj.provider === "google" ? "google" : "local",
      };
    }
  }
  return null;
}

function decodeJwtPayload(token: string): { name?: string; email?: string; picture?: string } | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const bytes = Uint8Array.from(atob(padded), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function googleSignOut() {
  try {
    (window as any).google?.accounts?.id?.disableAutoSelect?.();
  } catch {}
}

function GoogleMark({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function UserAvatar({ user, size = "md" }: { user: UserProfile | null; size?: "sm" | "md" | "lg" }) {
  const [imgErr, setImgErr] = useState(false);
  const dim = size === "sm" ? "h-9 w-9 text-xs" : size === "lg" ? "h-[4.5rem] w-[4.5rem] text-2xl" : "h-12 w-12 text-lg";

  useEffect(() => {
    setImgErr(false);
  }, [user?.picture]);

  if (user?.picture && !imgErr) {
    return (
      <img
        src={user.picture}
        alt={user.name}
        referrerPolicy="no-referrer"
        onError={() => setImgErr(true)}
        className={`${dim} shrink-0 rounded-2xl border border-black/10 object-cover shadow-sm dark:border-white/15`}
      />
    );
  }
  return (
    <div
      className={`${dim} grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-zinc-700 via-zinc-800 to-[#f28c28] font-bold text-white shadow-md`}
    >
      {user ? user.name.charAt(0).toUpperCase() : <User size={size === "sm" ? 16 : size === "lg" ? 28 : 21} />}
    </div>
  );
}

export function GoogleSignIn({
  onSignIn,
  dark = false,
  compact = false,
}: {
  onSignIn: (profile: UserProfile) => void;
  dark?: boolean;
  compact?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();
  const [sdkState, setSdkState] = useState<"loading" | "ready" | "error">("loading");
  const [showSetup, setShowSetup] = useState(false);
  const [showLocal, setShowLocal] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    let dead = false;

    const render = () => {
      const g = (window as any).google?.accounts?.id;
      if (dead || !g || !ref.current) return;
      try {
        g.initialize({
          client_id: clientId,
          callback: (r: { credential?: string }) => {
            if (!r.credential) return;
            const payload = decodeJwtPayload(r.credential);
            if (payload?.name) {
              onSignIn({
                name: payload.name,
                email: payload.email,
                picture: payload.picture,
                provider: "google",
              });
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        ref.current.innerHTML = "";
        g.renderButton(ref.current, {
          theme: dark ? "filled_black" : "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          width: 280,
        });
        setSdkState("ready");
      } catch {
        setSdkState("error");
      }
    };

    if ((window as any).google?.accounts?.id) {
      render();
      return () => {
        dead = true;
      };
    }

    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", render);
      existing.addEventListener("error", () => !dead && setSdkState("error"));
      return () => {
        dead = true;
        existing.removeEventListener("load", render);
      };
    }

    const el = document.createElement("script");
    el.src = "https://accounts.google.com/gsi/client";
    el.async = true;
    el.defer = true;
    el.onload = render;
    el.onerror = () => !dead && setSdkState("error");
    document.head.appendChild(el);

    return () => {
      dead = true;
    };
  }, [clientId, dark, compact, onSignIn]);

  if (clientId) {
    return (
      <div className="flex flex-col items-center gap-2">
        {sdkState === "loading" && (
          <div className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-black/10 bg-white/80 text-xs font-medium opacity-70 dark:border-white/10 dark:bg-zinc-900">
            <Loader2 size={15} className="animate-spin" />
            Loading Google Sign-In…
          </div>
        )}
        <div ref={ref} className={`flex min-h-[42px] w-full justify-center ${sdkState === "loading" ? "hidden" : ""}`} />
        {sdkState === "error" && (
          <p className="text-center text-xs text-red-600 dark:text-red-300">
            Couldn’t load Google Sign-In. Check your connection or ad blocker.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={() => setShowSetup(s => !s)}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-black/[0.12] bg-white px-4 text-sm font-semibold text-zinc-900 shadow-sm transition hover:bg-zinc-50 active:scale-[0.98] dark:border-white/[0.14] dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
      >
        <GoogleMark size={18} />
        <span>Continue with Google</span>
        <ChevronDown size={15} className={`ml-auto opacity-50 transition-transform ${showSetup ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence initial={false}>
        {showSetup && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-2 rounded-2xl border border-[#f28c28]/25 bg-[#f28c28]/[0.07] p-3 text-xs leading-relaxed text-[#10262a] dark:border-[#f28c28]/25 dark:bg-[#f28c28]/[0.08] dark:text-zinc-200">
              <p className="flex items-center gap-1.5 font-semibold text-[#9a4e05] dark:text-[#ffb468]">
                <KeyRound size={13} />
                Connect Google OAuth Client ID to enable live sign-in
              </p>
              <ol className="list-decimal space-y-1 pl-4 opacity-85">
                <li>
                  Create a Web OAuth Client ID in Google Cloud Console and add{" "}
                  <code className="rounded bg-black/[0.07] px-1 py-0.5 text-[11px] dark:bg-white/10">localhost:3000</code> and{" "}
                  <code className="rounded bg-black/[0.07] px-1 py-0.5 text-[11px] dark:bg-white/10">pathkind-app.vercel.app</code>.
                </li>
                <li>
                  Set <code className="rounded bg-black/[0.07] px-1 py-0.5 text-[11px] dark:bg-white/10">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in{" "}
                  <code className="rounded bg-black/[0.07] px-1 py-0.5 text-[11px] dark:bg-white/10">.env.local</code> & Vercel env vars.
                </li>
              </ol>
              <a
                href="https://console.cloud.google.com/apis/credentials"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#9a4e05] underline-offset-2 hover:underline dark:text-[#ffb468]"
              >
                Open Google Cloud Console
                <ExternalLink size={12} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={() => setShowLocal(v => !v)}
          className="text-[11px] font-medium opacity-55 transition hover:opacity-90"
        >
          {showLocal ? "Hide guest sign-in" : "Or continue as guest with just a name"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showLocal && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2 overflow-hidden pt-0.5"
            onSubmit={ev => {
              ev.preventDefault();
              const n = String(new FormData(ev.currentTarget).get("n")).trim();
              if (n) onSignIn({ name: n, provider: "local" });
            }}
          >
            <input
              name="n"
              required
              aria-label="Your name"
              placeholder="Your name"
              autoComplete="name"
              className="field-modern h-10 flex-1 text-sm"
            />
            <button type="submit" className="btn-soft h-10 shrink-0 !px-4 text-xs">
              Save
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SignOutButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        googleSignOut();
        onClick();
      }}
      className="btn-soft flex shrink-0 items-center gap-1.5 !px-3.5 !py-2 text-xs"
    >
      <LogOut size={14} />
      Sign out
    </button>
  );
}
