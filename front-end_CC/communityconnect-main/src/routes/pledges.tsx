import { createFileRoute, Link } from "@tanstack/react-router";
import {
  HeartHandshake,
  CalendarDays,
  CircleCheck,
  MapPin,
  Users,
  Package,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCommunity } from "@/components/community-provider";
import { formatDate, formatTime } from "@/lib/community";
export const Route = createFileRoute("/pledges")({
  head: () => ({
    meta: [
      { title: "My Pledges | CommunityConnect" },
      {
        name: "description",
        content: "See your confirmed volunteer shifts and community donation pledges.",
      },
      { property: "og:title", content: "My Pledges — CommunityConnect" },
      {
        property: "og:description",
        content: "Your time and generosity are making a local difference.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pledges,
});
function Pledges() {
  const { state, user, ready } = useCommunity();
  const pledges = state.pledges.filter((p) => p.userId === user?.id);
  return (
    <main className="page-width dashboard">
      <div className="eyebrow">
        <HeartHandshake size={14} />
        YOUR KINDNESS IN ACTION
      </div>
      <h1>My Pledges</h1>
      <p className="page-subtitle">
        A little time, a little generosity. A real difference for your neighbors.
      </p>
      {!ready ? (
        <p className="mt-8">Loading…</p>
      ) : !user ? (
        <div className="empty-state">
          <HeartHandshake size={36} />
          <h2>Your next good deed starts here.</h2>
          <p>Sign in to see your volunteer commitments and donation pledges.</p>
          <Button asChild>
            <Link to="/login">
              Login / Register
              <ArrowRight />
            </Link>
          </Button>
        </div>
      ) : pledges.length === 0 ? (
        <div className="empty-state">
          <HeartHandshake size={36} />
          <h2>No pledges yet. Plenty of possibilities.</h2>
          <p>
            {user.role === "Volunteer"
              ? "Find a local cause and make your first commitment."
              : "Organization accounts can post needs. Use a volunteer account to pledge."}
          </p>
          <Button asChild>
            <Link to={user.role === "Volunteer" ? "/" : "/post"}>
              {user.role === "Volunteer" ? "Browse Opportunities" : "Post a Need"}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="pledge-list">
          {pledges.map((p) => {
            const n = state.opportunities.find((n) => n.id === p.opportunityId);
            if (!n) return null;
            return (
              <article className="pledge-row" key={p.id}>
                <div className="category-icon">
                  {n.type === "Volunteer Shift" ? <Users /> : <Package />}
                </div>
                <div>
                  <h2>{n.title}</h2>
                  <p>
                    {n.organization} · {p.quantity}{" "}
                    {n.type === "Volunteer Shift" ? "volunteer slot" : "donation items"}
                  </p>
                  <p>
                    <CalendarDays size={12} className="inline mr-1" />
                    {formatDate(n.date)} at {formatTime(n.date)}
                  </p>
                  <p>
                    <MapPin size={12} className="inline mr-1" />
                    {n.location}
                  </p>
                </div>
                <span className="pledge-status">
                  <CircleCheck size={12} className="inline mr-1" />
                  Confirmed
                </span>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
