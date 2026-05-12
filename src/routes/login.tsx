import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { GlassPanel, PanelHeader } from "@/components/glass-panel";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Operator Sign-in — JustJam" },
      { name: "description", content: "Authenticate to access JustJam command operations." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Signed in");
        navigate({ to: "/" });
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/` },
        });
        if (error) throw error;
        toast.success("Account created — check email if confirmation required.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="absolute inset-0 grid-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <GlassPanel strong className="overflow-hidden">
          <PanelHeader
            title={mode === "signin" ? "Operator Sign-in" : "Create Operator Account"}
            caption="JustJam · Command Auth"
            right={<ShieldCheck className="h-4 w-4 text-primary" />}
          />
          <form onSubmit={onSubmit} className="space-y-3 p-4">
            <label className="block">
              <span className="font-display text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                Email
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-md border border-[var(--glass-border)] bg-background/60 px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
              />
            </label>
            <label className="block">
              <span className="font-display text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                Password
              </span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-[var(--glass-border)] bg-background/60 px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-md bg-primary px-3 py-2 font-display text-[12px] uppercase tracking-[0.2em] text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {busy ? "Working…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="w-full font-display text-[11px] text-muted-foreground hover:text-foreground"
            >
              {mode === "signin" ? "Need an account? Sign up" : "Have an account? Sign in"}
            </button>
            <div className="pt-2 text-center">
              <Link to="/" className="font-display text-[11px] text-muted-foreground hover:text-foreground">
                ← Back to dashboard
              </Link>
            </div>
            <p className="pt-2 font-display text-[10px] leading-relaxed text-muted-foreground">
              Note: only operators with the <span className="text-primary">admin</span> role can write
              live metrics. New accounts are created without elevated roles.
            </p>
          </form>
        </GlassPanel>
      </div>
    </div>
  );
}
