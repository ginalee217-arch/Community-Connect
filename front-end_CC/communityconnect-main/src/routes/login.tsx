import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useCommunity, passwordHash } from "@/components/community-provider";
import { credentialsSchema, type Role } from "@/lib/community";
import { ArrowRight, HeartHandshake, CircleCheck } from "lucide-react";
import { toast } from "sonner";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login & Register | CommunityConnect" },
      {
        name: "description",
        content: "Join CommunityConnect as a volunteer or non-profit organization.",
      },
      { property: "og:title", content: "Join CommunityConnect" },
      {
        property: "og:description",
        content: "Connect with your community as a volunteer or organization.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});
function Login() {
  const { state, user, ready, update } = useCommunity();
  const navigate = useNavigate();
  const [mode, setMode] = useState("Login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("Volunteer");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = credentialsSchema.safeParse({ email, password, role });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details.");
      return;
    }
    setBusy(true);
    try {
      const data = parsed.data;
      const existing = state.accounts.find((a) => a.email === data.email);
      if (mode === "Register") {
        if (existing) throw new Error("This email is already registered. Please log in instead.");
        const salt = crypto.randomUUID();
        const code = crypto.randomUUID();
        const hash = await passwordHash(data.password, salt);
        const recoveryHash = await passwordHash(code, salt);
        const id = crypto.randomUUID();
        update((s) => ({
          ...s,
          accounts: [
            ...s.accounts,
            { id, email: data.email, role: data.role, salt, hash, recoveryHash },
          ],
          session: id,
        }));
        setRecovery(code);
        toast.success(`${role} account created.`);
      } else {
        if (!existing || (await passwordHash(data.password, existing.salt)) !== existing.hash)
          throw new Error("Incorrect email or password.");
        if (existing.role !== role)
          throw new Error(
            `This account is registered as ${existing.role}. Choose the matching account type.`,
          );
        update((s) => ({ ...s, session: existing.id }));
        toast.success(`Welcome back! You’re signed in as ${existing.role}.`);
        void navigate({ to: "/" });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="page-width">
      <div className="form-page narrow">
        <div className="eyebrow">
          <HeartHandshake size={14} />A COMMUNITY FOR EVERYONE
        </div>
        <h1>
          {recovery
            ? "You’re part of the community."
            : user
              ? "You’re already connected."
              : "Welcome to CommunityConnect."}
        </h1>
        <p className="page-subtitle">A stronger neighborhood starts with you.</p>
        <div className="form-surface">
          {recovery ? (
            <>
              <CircleCheck className="text-success mb-4" />
              <h2 className="font-semibold mb-2">Save your recovery code</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Keep this code somewhere safe. You’ll need it if you forget your password.
              </p>
              <div className="recovery-code">{recovery}</div>
              <Button className="w-full mt-5" onClick={() => void navigate({ to: "/" })}>
                Browse Opportunities
                <ArrowRight />
              </Button>
            </>
          ) : user ? (
            <>
              <p className="text-sm mb-5">Signed in as {user.role}.</p>
              <Button asChild>
                <Link to="/">
                  Browse Opportunities
                  <ArrowRight />
                </Link>
              </Button>
            </>
          ) : (
            <>
              <div className="form-tabs">
                {["Login", "Register"].map((m) => (
                  <Button
                    key={m}
                    variant="ghost"
                    className={mode === m ? "selected" : ""}
                    onClick={() => {
                      setMode(m);
                      setError("");
                    }}
                  >
                    {m}
                  </Button>
                ))}
              </div>
              <form onSubmit={submit} noValidate>
                <div className="field">
                  <label htmlFor="role">Account type</label>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) =>
                      setRole(
                        e.target.value === "Volunteer" ? "Volunteer" : "Non-Profit Organization",
                      )
                    }
                  >
                    <option>Volunteer</option>
                    <option>Non-Profit Organization</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="email">Email address</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="xyz@gmail.com"
                    autoComplete="email"
                    maxLength={255}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="field">
                  <div className="flex justify-between items-center">
                    <label htmlFor="password">Password</label>
                    {mode === "Login" && (
                      <Link to="/reset-password" className="text-primary text-xs">
                        Forgot password?
                      </Link>
                    )}
                  </div>
                  <input
                    id="password"
                    type="password"
                    placeholder="At least 8 characters"
                    autoComplete={mode === "Login" ? "current-password" : "new-password"}
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {error && (
                  <p role="alert" className="form-error">
                    {error}
                  </p>
                )}
                <Button className="w-full" disabled={busy || !ready} type="submit">
                  {busy ? "Please wait…" : mode}
                  <ArrowRight />
                </Button>
              </form>
            </>
          )}
          <p className="local-notice">
            Local prototype · Accounts and commitments are saved in this browser only, not shared
            across devices. Do not use a password you use elsewhere.
          </p>
        </div>
      </div>
    </main>
  );
}
