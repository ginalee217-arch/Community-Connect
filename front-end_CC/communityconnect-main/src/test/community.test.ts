import { describe, it, expect } from "vitest";
import {
  initialState,
  commitPledge,
  postOpportunity,
  credentialsSchema,
  type CommunityState,
} from "@/lib/community";
function fixture(): CommunityState {
  return {
    ...initialState(),
    accounts: [
      {
        id: "volunteer",
        role: "Volunteer",
        email: "v@example.com",
        hash: "h",
        salt: "s",
        recoveryHash: "r",
      },
      {
        id: "org",
        role: "Non-Profit Organization",
        email: "o@example.com",
        hash: "h",
        salt: "s",
        recoveryHash: "r",
      },
    ],
  };
}
describe("Community rules", () => {
  it("provides eight realistic starting needs", () =>
    expect(initialState().opportunities).toHaveLength(8));
  it("claims exactly one volunteer slot and saves the pledge", () => {
    const next = commitPledge(fixture(), "volunteer", "need-1", 1, "pledge");
    expect(next.opportunities.find((n) => n.id === "need-1")?.remaining).toBe(3);
    expect(next.pledges[0]?.quantity).toBe(1);
  });
  it("decrements physical donation quantity by the pledge amount", () => {
    const next = commitPledge(fixture(), "volunteer", "need-2", 5, "pledge");
    expect(next.opportunities.find((n) => n.id === "need-2")?.remaining).toBe(30);
  });
  it("does not allow over-claiming availability", () =>
    expect(() => commitPledge(fixture(), "volunteer", "need-2", 36, "p")).toThrow());
  it("does not allow more than one slot in a volunteer claim", () =>
    expect(() => commitPledge(fixture(), "volunteer", "need-1", 2, "p")).toThrow());
  it("does not allow duplicate claims on a volunteer shift", () => {
    const next = commitPledge(fixture(), "volunteer", "need-1", 1, "p");
    expect(() => commitPledge(next, "volunteer", "need-1", 1, "p2")).toThrow("already");
  });
  it("does not allow organizations to claim volunteer slots", () =>
    expect(() => commitPledge(fixture(), "org", "need-1", 1, "p")).toThrow("Only volunteers"));
  it("only organizations can post a need", () => {
    const need = fixture().opportunities[0];
    if (!need) throw new Error("Missing seed");
    expect(() =>
      postOpportunity(fixture(), "volunteer", { ...need, date: "2099-12-01T09:00" }),
    ).toThrow("Only non-profit");
  });
  it("publishes organization needs immediately", () => {
    const need = fixture().opportunities[0];
    if (!need) throw new Error("Missing seed");
    const next = postOpportunity(fixture(), "org", {
      ...need,
      id: "new",
      date: "2099-12-01T09:00",
    });
    expect(next.opportunities[0]?.id).toBe("new");
    expect(next.opportunities).toHaveLength(9);
  });
  it("rejects invalid email addresses", () =>
    expect(
      credentialsSchema.safeParse({ email: "not-email", password: "12345678", role: "Volunteer" })
        .success,
    ).toBe(false));
  it("rejects passwords shorter than eight characters", () =>
    expect(
      credentialsSchema.safeParse({
        email: "v@example.com",
        password: "1234567",
        role: "Volunteer",
      }).success,
    ).toBe(false));
});
