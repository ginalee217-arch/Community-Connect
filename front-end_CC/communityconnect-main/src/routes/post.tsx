import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Plus, Building2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCommunity } from "@/components/community-provider";
import { categories, opportunitySchema, postOpportunity } from "@/lib/community";
import { toast } from "sonner";
export const Route = createFileRoute("/post")({
  head: () => ({
    meta: [
      { title: "Post a Community Need | CommunityConnect" },
      {
        name: "description",
        content:
          "Post volunteer shifts or physical donation needs for your local non-profit organization.",
      },
      { property: "og:title", content: "Post a Need — CommunityConnect" },
      {
        property: "og:description",
        content: "Connect your organization with local volunteers and donors.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Post,
});
function Post() {
  const { user, ready, update } = useCommunity();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!user) return;
    const data = new FormData(e.currentTarget);
    const result = opportunitySchema.safeParse({
      id: crypto.randomUUID(),
      title: data.get("title"),
      organization: data.get("organization"),
      type: data.get("type"),
      category: data.get("category"),
      description: data.get("description"),
      location: data.get("location"),
      date: data.get("date"),
      total: Number(data.get("total")),
      remaining: Number(data.get("total")),
      urgent: data.get("urgent") === "on",
    });
    if (!result.success) {
      setError(result.error.issues.map((i) => `${i.path.join(" ")}: ${i.message}`).join(" · "));
      return;
    }
    try {
      update((s) => postOpportunity(s, user.id, result.data));
      toast.success("Your community need is live!");
      void navigate({ to: "/" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to post your need.");
    }
  }
  return (
    <main className="page-width">
      <div className="form-page">
        <div className="eyebrow">
          <Building2 size={14} />
          FOR LOCAL NON-PROFITS
        </div>
        <h1>Turn a need into a connection.</h1>
        <p className="page-subtitle">
          Share what your organization needs. Your community is ready to help.
        </p>
        {!ready ? (
          <p className="mt-8">Loading…</p>
        ) : user?.role !== "Non-Profit Organization" ? (
          <div className="form-surface">
            <Building2 className="text-primary mb-4" />
            <h2 className="text-lg font-semibold mb-2">A place for your organization</h2>
            <p className="text-sm text-muted-foreground mb-5">
              Sign in with a Non-Profit Organization account to post volunteer shifts and donation
              needs.
            </p>
            <Button asChild>
              <Link to="/login">
                Login / Register
                <ArrowRight />
              </Link>
            </Button>
          </div>
        ) : (
          <form className="form-surface" onSubmit={submit}>
            <div className="field">
              <label htmlFor="title">Listing title</label>
              <input
                id="title"
                name="title"
                placeholder="e.g. Weekend food pantry helpers"
                minLength={5}
                maxLength={100}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="organization">Organization name</label>
              <input
                id="organization"
                name="organization"
                placeholder="Your non-profit organization"
                minLength={2}
                maxLength={100}
                required
              />
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="type">Need type</label>
                <select id="type" name="type">
                  <option>Volunteer Shift</option>
                  <option>Physical Donation</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="category">Category</label>
                <select id="category" name="category">
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Tell volunteers how they can help, what to expect, and what to bring."
                minLength={15}
                maxLength={1500}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="location">Location</label>
              <input
                id="location"
                name="location"
                placeholder="Venue or donation drop-off address"
                minLength={3}
                maxLength={150}
                required
              />
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="date">Date & time</label>
                <input id="date" name="date" type="datetime-local" required />
              </div>
              <div className="field">
                <label htmlFor="total">Total slots or quantity needed</label>
                <input
                  id="total"
                  name="total"
                  type="number"
                  min={1}
                  max={10000}
                  placeholder="e.g. 10"
                  required
                />
              </div>
            </div>
            <label className="flex gap-2 items-center text-sm mb-6">
              <input type="checkbox" name="urgent" />
              Mark as an urgent need
            </label>
            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full">
              <Plus />
              Post Need
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
