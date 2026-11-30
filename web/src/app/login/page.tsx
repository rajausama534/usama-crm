"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { db } from "@/lib/supabase";
import { useAuth } from "@/components/Providers";
import { Button, Field, Input } from "@/components/ui";
import { LogoMark } from "@/components/shell/Logo";

// A password-reset email link lands here with "type=recovery" in the address. Read it before the Supabase client
// tidies the address, so the person is asked for a new password instead of being signed straight in.
const RECOVERY_LINK = typeof window !== "undefined" && /type=recovery/.test(window.location.hash);

export default function LoginPage() {
  const router = useRouter();
  const { ready, session, blocked, signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "bad" | "good"; text: string } | null>(null);
  const [recovery, setRecovery] = useState(RECOVERY_LINK);

  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") setRecovery(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (ready && session && !blocked && !recovery) router.replace("/"); }, [ready, session, blocked, recovery, router]);

  async function setNewPassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setMsg({ tone: "bad", text: "Use at least 8 characters." }); return; }
    setBusy(true); setMsg(null);
    const { error } = await db.auth.updateUser({ password });
    setBusy(false);
    if (error) { setMsg({ tone: "bad", text: error.message }); return; }
    setPassword("");
    setRecovery(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setMsg({ tone: "bad", text: error.message === "Invalid login credentials" ? "Email or password is wrong." : error.message });
  }

  async function reset() {
    if (!email.trim()) { setMsg({ tone: "bad", text: "Type your email first, then press “Forgot password”." }); return; }
    const { error } = await db.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/login` });
    setMsg(error ? { tone: "bad", text: error.message } : { tone: "good", text: "Check your email for a reset link." });
  }

  return (
    <main className="login-frame min-h-dvh grid place-items-center px-4 py-10">
      <div className="w-full max-w-[400px] animate-in bg-surface border border-line rounded-[26px] shadow-pop p-7 sm:p-8">
        <div className="flex items-center gap-2.5 mb-7">
          <LogoMark size={32} />
          <div className="text-[22px] font-semibold tracking-tight"><span className="text-ink">Usama</span> <span className="text-accent">CRM</span></div>
        </div>

        {blocked ? (
          <div className="rounded-2xl border border-line bg-surface p-5 text-sm text-ink-2">
            This account has no active access. Ask the admin to add or re-activate you.
            <Button className="mt-4 w-full" onClick={signOut}>Sign out</Button>
          </div>
        ) : recovery ? (
          <form onSubmit={setNewPassword} className="space-y-4">
            <h1 className="text-[26px] font-light tracking-tight text-ink">Set a new password</h1>
            <Field label="New password">
              <Input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
            </Field>
            {msg && <div className={msg.tone === "bad" ? "text-sm text-bad" : "text-sm text-good"}>{msg.text}</div>}
            <Button variant="primary" className="w-full h-10" disabled={busy || !session}>
              {busy && <Loader2 size={16} className="animate-spin" />} Save password
            </Button>
          </form>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <h1 className="text-[26px] font-light tracking-tight text-ink">Sign in</h1>
            <Field label="Email">
              <Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
            </Field>
            <Field label="Password">
              <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            {msg && <div className={msg.tone === "bad" ? "text-sm text-bad" : "text-sm text-good"}>{msg.text}</div>}
            <Button variant="primary" className="w-full h-10" disabled={busy}>
              {busy && <Loader2 size={16} className="animate-spin" />} Sign in
            </Button>
            <button type="button" onClick={reset} className="w-full text-center text-sm text-ink-3 hover:text-ink">Forgot password</button>
          </form>
        )}
      </div>
    </main>
  );
}
