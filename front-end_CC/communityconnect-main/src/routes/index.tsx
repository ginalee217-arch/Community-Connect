import { createFileRoute } from "@tanstack/react-router";
import { OpportunityFeed } from "@/components/opportunity-feed";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Browse Opportunities | CommunityConnect" },
      {
        name: "description",
        content:
          "Find local volunteer shifts and donation needs. Join CommunityConnect and make a difference in your neighborhood.",
      },
      { property: "og:title", content: "CommunityConnect — Find your way to give back" },
      {
        property: "og:description",
        content: "Connect with local causes through volunteering and donations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OpportunityFeed,
});
