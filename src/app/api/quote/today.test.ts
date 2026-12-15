import { londonToday } from "./today";

describe("londonToday", () => {
  it("is already the next day in London late on a summer evening (BST)", () => {
    expect(londonToday(new Date("2026-07-01T23:30:00Z"))).toBe("2026-07-02");
  });

  it("is still the same day in London late on a winter evening (GMT)", () => {
    expect(londonToday(new Date("2026-12-15T23:30:00Z"))).toBe("2026-12-15");
  });

  it("pads the month and day to two digits", () => {
    expect(londonToday(new Date("2027-01-05T12:00:00Z"))).toBe("2027-01-05");
  });
});
