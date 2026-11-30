import { Link } from "@tanstack/react-router";
import { HeartHandshake, ArrowUpRight, LogOut, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCommunity } from "./community-provider";
import { toast } from "sonner";
export function CommunityHeader() {
  const { user, update } = useCommunity();
  return (
    <header className="site-header">
      <div className="page-width nav-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <HeartHandshake size={25} />
          </span>
          <span>
            Community<span className="text-primary">Connect</span>
          </span>
        </Link>
        <nav aria-label="Main navigation">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "nav-active" }}>
            Browse Opportunities
          </Link>
          <Link to="/post" activeProps={{ className: "nav-active" }}>
            Post a Need
          </Link>
          <Link to="/pledges" activeProps={{ className: "nav-active" }}>
            My Pledges
          </Link>
        </nav>
        <div className="account-nav">
          {user ? (
            <>
              <span className="role-badge">
                <UserRound size={14} />
                {user.role === "Volunteer" ? "Volunteer" : "Organization"}
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Logout"
                title="Logout"
                onClick={() => {
                  update((s) => ({ ...s, session: null }));
                  toast.success("You have been logged out.");
                }}
              >
                <LogOut />
              </Button>
            </>
          ) : (
            <Button asChild>
              <Link to="/login">
                Login / Register
                <ArrowUpRight />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
export function CommunityFooter() {
  return (
    <footer className="page-width site-footer">
      <span>
        <HeartHandshake size={17} /> A little time. A lasting difference.
      </span>
      <span>
        Made for a stronger community <span className="text-primary">♥</span>
      </span>
    </footer>
  );
}
