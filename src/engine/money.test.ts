import Decimal from "decimal.js";
import { roundPence } from "./money";

describe("roundPence", () => {
  // 40993.5 is the margin in worked example 1. Rounding half to even also gives
  // 40994, so 40994.5 is what tells half up apart from half to even.
  it.each([
    ["40993.5", 40994],
    ["40994.5", 40995],
    ["40993.4999", 40993],
    ["136645", 136645],
  ])("rounds %s to %i", (value, pence) => {
    expect(roundPence(new Decimal(value)).toNumber()).toBe(pence);
  });
});
