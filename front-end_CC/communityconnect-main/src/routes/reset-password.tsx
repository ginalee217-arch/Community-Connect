import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useCommunity, passwordHash } from "@/components/community-provider";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Password Recovery | CommunityConnect" },
      {
        name: "description",
        content: "Recover your local CommunityConnect account with your recovery code.",
      },
      { property: "og:title", content: "CommunityConnect Password Recovery" },
      {
        property: "og:description",
        content: "Use your saved recovery code to set a new password.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Recovery,
});
function Recovery() {
  const { state, update } = useCommunity();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const result = z
      .object({
        email: z.string().trim().toLowerCase().pipe(z.email()),
        code: z.string().trim().uuid(),
        password: z.string().min(8).max(128),
      })
      .safeParse({ email, code, password });
    if (!result.success) {
      setError("Enter a valid email, recovery code, and password of at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      const account = state.accounts.find((a) => a.email === result.data.email);
      if (!account || (await passwordHash(result.data.code, account.salt)) !== account.recoveryHash)
        throw new Error("Email and recovery code do not match.");
      const hash = await passwordHash(result.data.password, account.salt);
      update((s) => ({
        ...s,
        accounts: s.accounts.map((a) => (a.id === account.id ? { ...a, hash } : a)),
        session: null,
      }));
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to reset password.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="page-width">
      <div className="form-page narrow">
        <h1>Reset your password</h1>
        <p className="page-subtitle">Use the recovery code you saved when registering.</p>
        <div className="form-surface">
          {done ? (
            <>
              <p className="mb-5">Your password has been updated.</p>
              <Button asChild>
                <Link to="/login">Return to Login</Link>
              </Button>
            </>
          ) : (
            <form onSubmit={submit}>
              <div className="field">
                <label htmlFor="recovery-email">Email address</label>
                <input
                  id="recovery-email"
                  type="email"
                  maxLength={255}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="recovery-code">Recovery code</label>
                <input
                  id="recovery-code"
                  maxLength={36}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="new-password">New password</label>
                <input
                  id="new-password"
                  type="password"
                  minLength={8}
                  maxLength={128}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <Button disabled={busy} className="w-full">
                {busy ? "Updating…" : "Set new password"}
              </Button>
              <p className="local-notice">
                This local prototype cannot send recovery emails. Without your saved code, your
                account cannot be recovered.
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
