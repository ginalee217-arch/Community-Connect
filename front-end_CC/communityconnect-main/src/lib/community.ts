import { z } from "zod";
export const categories = [
  "Food Bank",
  "Shelter",
  "Education",
  "Clothing",
  "Healthcare",
  "Environment",
] as const;
export const roleSchema = z.enum(["Volunteer", "Non-Profit Organization"]);
export type Role = z.infer<typeof roleSchema>;
export const opportunitySchema = z.object({
  id: z.string(),
  title: z.string().trim().min(5).max(100),
  organization: z.string().trim().min(2).max(100),
  type: z.enum(["Volunteer Shift", "Physical Donation"]),
  category: z.enum(categories),
  description: z.string().trim().min(15).max(1500),
  location: z.string().trim().min(3).max(150),
  date: z.string().min(1),
  total: z.number().int().min(1).max(10000),
  remaining: z.number().int().min(0).max(10000),
  urgent: z.boolean(),
});
export type Opportunity = z.infer<typeof opportunitySchema>;
export const accountSchema = z.object({
  id: z.string(),
  email: z.email().max(255),
  role: roleSchema,
  hash: z.string(),
  salt: z.string(),
  recoveryHash: z.string(),
});
export type Account = z.infer<typeof accountSchema>;
export const pledgeSchema = z.object({
  id: z.string(),
  userId: z.string(),
  opportunityId: z.string(),
  quantity: z.number().int().positive(),
  created: z.string(),
});
export type Pledge = z.infer<typeof pledgeSchema>;
export const stateSchema = z.object({
  accounts: z.array(accountSchema),
  opportunities: z.array(opportunitySchema),
  pledges: z.array(pledgeSchema),
  session: z.string().nullable(),
});
export type CommunityState = z.infer<typeof stateSchema>;
export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().max(255).pipe(z.email()),
  password: z.string().min(8, "Password must contain at least 8 characters.").max(128),
  role: roleSchema,
});
export function seedOpportunities(): Opportunity[] {
  const rows: [
    string,
    string,
    Opportunity["type"],
    Opportunity["category"],
    string,
    string,
    number,
    number,
    boolean,
    string,
  ][] = [
    [
      "Weekend food pantry helpers",
      "Oakwood Community Food Bank",
      "Volunteer Shift",
      "Food Bank",
      "Oakwood Community Center",
      "2026-12-05T09:00",
      12,
      4,
      true,
      "Help sort fresh produce, pack food boxes, and welcome our neighbors. A friendly team and a meaningful Saturday morning await.",
    ],
    [
      "Give a coat. Share some warmth.",
      "Warm Hearts Collective",
      "Physical Donation",
      "Clothing",
      "Downtown Donation Hub",
      "2026-12-12T17:00",
      100,
      35,
      true,
      "Donate clean winter coats for adults and children. All sizes are welcome; please bring items in good, wearable condition.",
    ],
    [
      "An evening in the community kitchen",
      "Hope Haven Shelter",
      "Volunteer Shift",
      "Shelter",
      "Hope Haven • Riverside",
      "2026-12-06T16:00",
      8,
      5,
      false,
      "Join our kitchen team to prepare and serve a nourishing evening meal for shelter residents. No cooking experience required.",
    ],
    [
      "After-school reading buddies",
      "Bright Futures Foundation",
      "Volunteer Shift",
      "Education",
      "Lincoln Neighborhood Library",
      "2026-12-08T15:30",
      10,
      6,
      false,
      "Share your love of books with elementary school students through one-on-one reading and encouraging conversation.",
    ],
    [
      "Everyday essentials for new families",
      "Family First Network",
      "Physical Donation",
      "Healthcare",
      "Family First • Eastside",
      "2026-12-15T10:00",
      80,
      42,
      false,
      "Help new parents with unopened diapers, baby wipes, and essential care supplies. Each donation supports a local family.",
    ],
    [
      "A greener neighborhood, together",
      "Friends of Maple Park",
      "Volunteer Shift",
      "Environment",
      "Maple Park • North Entrance",
      "2026-12-13T10:00",
      20,
      12,
      false,
      "Spend a morning planting native trees and tidying our shared green space. Tools and gloves are provided.",
    ],
    [
      "Stock the shelves for the holidays",
      "Oakwood Community Food Bank",
      "Physical Donation",
      "Food Bank",
      "Oakwood Community Center",
      "2026-12-18T12:00",
      200,
      68,
      false,
      "Bring canned vegetables, rice, pasta, and other unopened pantry staples to help neighbors through the holidays.",
    ],
    [
      "Welcome desk volunteers",
      "Community Care Clinic",
      "Volunteer Shift",
      "Healthcare",
      "Community Care • West End",
      "2026-12-10T08:30",
      6,
      2,
      true,
      "Help patients feel welcome, guide them to their appointments, and support the clinic team with simple administrative tasks.",
    ],
  ];
  return rows.map((r, i) => ({
    id: `need-${i + 1}`,
    title: r[0],
    organization: r[1],
    type: r[2],
    category: r[3],
    location: r[4],
    date: r[5],
    total: r[6],
    remaining: r[7],
    urgent: r[8],
    description: r[9],
  }));
}
export function initialState(): CommunityState {
  return { accounts: [], opportunities: seedOpportunities(), pledges: [], session: null };
}
export function commitPledge(
  state: CommunityState,
  userId: string,
  opportunityId: string,
  quantity: number,
  id: string,
): CommunityState {
  const user = state.accounts.find((a) => a.id === userId);
  const need = state.opportunities.find((n) => n.id === opportunityId);
  if (user?.role !== "Volunteer") throw new Error("Only volunteers can make pledges.");
  if (
    !need ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > need.remaining ||
    (need.type === "Volunteer Shift" && quantity !== 1)
  )
    throw new Error("Choose an available quantity.");
  if (
    need.type === "Volunteer Shift" &&
    state.pledges.some((p) => p.userId === userId && p.opportunityId === opportunityId)
  )
    throw new Error("You have already claimed this shift.");
  return {
    ...state,
    opportunities: state.opportunities.map((n) =>
      n.id === need.id ? { ...n, remaining: n.remaining - quantity } : n,
    ),
    pledges: [
      ...state.pledges,
      { id, userId, opportunityId, quantity, created: new Date().toISOString() },
    ],
  };
}
export function postOpportunity(
  state: CommunityState,
  userId: string,
  input: Opportunity,
): CommunityState {
  if (state.accounts.find((a) => a.id === userId)?.role !== "Non-Profit Organization")
    throw new Error("Only non-profit organizations can post a need.");
  const need = opportunitySchema.parse(input);
  if (
    new Date(need.date).getTime() <= Date.now() ||
    !Number.isFinite(new Date(need.date).getTime())
  )
    throw new Error("Please choose a future date and time.");
  return { ...state, opportunities: [need, ...state.opportunities] };
}
export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
export function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}
