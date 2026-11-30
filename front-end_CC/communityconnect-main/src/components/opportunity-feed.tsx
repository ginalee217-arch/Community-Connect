import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  CalendarDays,
  Clock3,
  Users,
  Package,
  ArrowRight,
  HeartHandshake,
  Sprout,
  Shirt,
  BookOpen,
  Stethoscope,
  Soup,
  House,
  CircleCheck,
  Flame,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useCommunity } from "./community-provider";
import {
  categories,
  commitPledge,
  formatDate,
  formatTime,
  type Opportunity,
} from "@/lib/community";
import { toast } from "sonner";
import communityImage from "@/assets/community-volunteers.jpg";
const icons = {
  "Food Bank": Soup,
  Shelter: House,
  Education: BookOpen,
  Clothing: Shirt,
  Healthcare: Stethoscope,
  Environment: Sprout,
};
export function OpportunityFeed() {
  const { state, user, ready, update } = useCommunity();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("Available");
  const [sort, setSort] = useState("recommended");
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const filtered = state.opportunities
    .filter(
      (n) =>
        `${n.title} ${n.organization} ${n.description}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (type === "All" || n.type === type) &&
        (category === "All" || n.category === category) &&
        (availability === "All" || (n.remaining > 0 && (availability !== "Urgent" || n.urgent))),
    )
    .sort((a, b) =>
      sort === "date"
        ? a.date.localeCompare(b.date)
        : sort === "availability"
          ? b.remaining - a.remaining
          : Number(b.urgent) - Number(a.urgent),
    );
  function open(need: Opportunity) {
    if (!user) {
      toast("Sign in as a volunteer to make a commitment.");
      void navigate({ to: "/login" });
      return;
    }
    if (user.role !== "Volunteer") {
      toast.error("Please use a volunteer account to make a pledge.");
      return;
    }
    setSelected(need);
    setQuantity("1");
    setError("");
  }
  function confirm() {
    if (!selected || !user) return;
    try {
      update((s) => commitPledge(s, user.id, selected.id, Number(quantity), crypto.randomUUID()));
      toast.success(
        selected.type === "Volunteer Shift"
          ? "Your volunteer slot is confirmed!"
          : "Thank you! Your donation pledge is confirmed.",
        { description: "Your commitment is saved in My Pledges." },
      );
      setSelected(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save your pledge.");
    }
  }
  function reset() {
    setType("All");
    setCategory("All");
    setAvailability("Available");
    setSearch("");
  }
  return (
    <main className="page-width dashboard">
      <div className="intro-line">
        <div>
          <div className="eyebrow">
            <span>LOCAL ACTION. REAL IMPACT.</span>
          </div>
          <h1>Find your way to give back.</h1>
          <p>Connect with local causes. Share your time, resources, and a little kindness.</p>
        </div>
        <div className="community-note">
          <span>
            <HeartHandshake size={19} />
          </span>
          Good things happen when we come together.
        </div>
      </div>
      <section className="community-cover" aria-label="Community volunteers">
        <img
          src={communityImage}
          alt="Community volunteers packing fresh food donations together"
          width={1536}
          height={512}
        />
        <div className="cover-shade" />
        <div className="cover-copy">
          <div className="eyebrow">YOUR COMMUNITY NEEDS YOU</div>
          <h2>
            Small acts.
            <br />
            Stronger communities.
          </h2>
          <p>A few hours or a thoughtful donation can make someone's day a little brighter.</p>
          <div className="cover-bottom">
            <CircleCheck size={14} />
            Local organizations. Meaningful connections.
          </div>
        </div>
      </section>
      <div className="mobile-filters">
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal />
          Filters
        </Button>
        <span className="text-muted-foreground text-xs">Find a cause that matters to you</span>
      </div>
      <div className="browse-layout">
        <aside
          className={`filter-panel ${showFilters ? "is-open" : ""}`}
          aria-label="Opportunity filters"
        >
          <div className="filter-title">
            <h2>
              <SlidersHorizontal size={15} />
              Filters
            </h2>
            <Button variant="link" onClick={reset}>
              Reset all
            </Button>
          </div>
          <div className="filter-group">
            <h3>Need type</h3>
            {["All", "Volunteer Shift", "Physical Donation"].map((t) => (
              <label key={t}>
                <input type="radio" name="type" checked={type === t} onChange={() => setType(t)} />
                {t === "All"
                  ? "All opportunities"
                  : t === "Volunteer Shift"
                    ? "Volunteer shifts"
                    : "Physical donations"}
              </label>
            ))}
          </div>
          <div className="filter-group">
            <h3>Category</h3>
            <select
              className="control"
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <h3>Availability</h3>
            {[
              ["Available", "Open opportunities"],
              ["Urgent", "Urgent needs"],
              ["All", "All, including filled"],
            ].map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="availability"
                  checked={availability === value}
                  onChange={() => setAvailability(value ?? "Available")}
                />
                {label}
              </label>
            ))}
          </div>
          <div className="filter-note">
            <HeartHandshake size={26} />
            <strong>Every contribution counts.</strong>Your time and generosity help local
            organizations do more good.
          </div>
        </aside>
        <section aria-label="Browse opportunities">
          <div className="search-box">
            <Search size={18} />
            <input
              aria-label="Search opportunities"
              placeholder="Search opportunities, organizations, or keywords..."
              value={search}
              maxLength={150}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                <X />
              </Button>
            )}
          </div>
          <div className="results-bar">
            <span>
              <strong>{filtered.length} opportunities</strong> to make a difference
            </span>
            <label>
              Sort by:{" "}
              <select
                aria-label="Sort opportunities"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="recommended">Recommended</option>
                <option value="date">Soonest first</option>
                <option value="availability">Most available</option>
              </select>
            </label>
          </div>
          {filtered.length ? (
            <div className="opportunity-grid">
              {filtered.map((n) => {
                const Icon = icons[n.category];
                const pledged =
                  n.type === "Volunteer Shift" &&
                  state.pledges.some((p) => p.userId === user?.id && p.opportunityId === n.id);
                return (
                  <article className="opportunity-card" key={n.id}>
                    <div className="card-top">
                      <div className={`category-icon ${n.category.toLowerCase()}`}>
                        <Icon size={23} />
                      </div>
                      <span
                        className={`type-tag ${n.type === "Physical Donation" ? "donation" : ""}`}
                      >
                        {n.type === "Volunteer Shift" ? <Users size={11} /> : <Package size={11} />}
                        {n.type}
                      </span>
                    </div>
                    <h3>{n.title}</h3>
                    <div className="organization">{n.organization}</div>
                    <p className="card-description">{n.description}</p>
                    <div className="card-tags">
                      <span className="category-tag">{n.category}</span>
                      {n.urgent && (
                        <span className="urgent-tag">
                          <Flame size={10} />
                          Urgent need
                        </span>
                      )}
                    </div>
                    <div className="card-meta">
                      <span>
                        <MapPin />
                        {n.location}
                      </span>
                      <span>
                        <CalendarDays />
                        {formatDate(n.date)}
                        <span className="text-border">|</span>
                        <Clock3 />
                        {formatTime(n.date)}
                      </span>
                    </div>
                    <div className="card-divider" />
                    <div className="availability">
                      <span>
                        {n.remaining}{" "}
                        {n.type === "Volunteer Shift" ? "slots available" : "items still needed"}
                      </span>
                      <span>
                        of {n.total} {n.type === "Volunteer Shift" ? "slots" : "items"}
                      </span>
                    </div>
                    <div className="progress-track">
                      <progress
                        aria-label={`${n.title} commitments`}
                        max={n.total}
                        value={n.total - n.remaining}
                      />
                    </div>
                    <Button
                      variant={n.type === "Physical Donation" ? "outline" : "default"}
                      className="card-action"
                      disabled={!ready || n.remaining === 0 || pledged}
                      onClick={() => open(n)}
                    >
                      {pledged ? (
                        <>
                          <CircleCheck />
                          Slot confirmed
                        </>
                      ) : n.remaining === 0 ? (
                        "Fully pledged"
                      ) : (
                        <>
                          {n.type === "Volunteer Shift" ? "Claim Slot" : "Pledge Donation"}
                          <ArrowRight />
                        </>
                      )}
                    </Button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={30} />
              <h2>No matching opportunities</h2>
              <p>Try another keyword or broaden your filters.</p>
              <Button variant="outline" onClick={reset}>
                Clear filters
              </Button>
            </div>
          )}
        </section>
      </div>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogTitle>
            {selected?.type === "Volunteer Shift"
              ? "Make a little time. Make a difference."
              : "Share a little. Help a lot."}
          </DialogTitle>
          <DialogDescription>
            {selected?.title} • {selected?.organization}
          </DialogDescription>
          {selected && (
            <>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {selected.description}
              </p>
              <div className="detail-box">
                <div>
                  <MapPin size={13} className="inline mr-2" />
                  {selected.location}
                </div>
                <div>
                  {formatDate(selected.date)} at {formatTime(selected.date)}
                </div>
              </div>
              {selected.type === "Physical Donation" ? (
                <div className="field">
                  <label htmlFor="quantity">
                    Donation quantity ({selected.remaining} available)
                  </label>
                  <input
                    id="quantity"
                    type="number"
                    min={1}
                    max={selected.remaining}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
              ) : (
                <p className="text-sm">You’re committing to one volunteer slot.</p>
              )}
              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}
              <Button onClick={confirm}>
                Confirm {selected.type === "Volunteer Shift" ? "Commitment" : "Donation"}
                <CircleCheck />
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
