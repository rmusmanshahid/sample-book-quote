import { data } from "@/data/loader";
import { calculateBasePrice, type CostBreakdown } from "./basePrice";
import { buildQuote } from "./buildQuote";
import { exampleJob, testToday } from "./test-jobs";
import type { Data, Job } from "./types";

const job = (changes: Partial<Job>): Job => ({ ...exampleJob, ...changes });
const quoteFor = (changes: Partial<Job>, withData: Data = data) => {
  const thisJob = job(changes);
  return buildQuote(thisJob, calculateBasePrice(thisJob, withData, testToday), withData);
};

describe("buildQuote", () => {
  it("gives every value of worked example 1", () => {
    expect(quoteFor({})).toEqual({
      complexity: {
        band: "medium",
        reason: "18 distinct swatches; hardest fabric rating: moderate",
      },
      materials: 43000,
      fabric: 0,
      workerMinutes: 1691.5,
      workerCost: 50745,
      machineMinutes: 858,
      machineCost: 42900,
      rushCharge: 0,
      basePrice: 136645,
      marginPercent: 30,
      margin: 40994,
      price: 177639,
      pricePerBook: 1776,
      cartons: 9,
      shipping: 10800,
      total: 188439,
    });
  });

  it("gives every value of worked example 2, due 10 days away", () => {
    expect(quoteFor({ dateRequired: "2026-12-25" })).toMatchObject({
      rushCharge: 10149,
      basePrice: 146794,
      marginPercent: 30,
      margin: 44038,
      price: 190832,
      pricePerBook: 1908,
      cartons: 9,
      shipping: 10800,
      total: 201632,
    });
  });

  it("rounds the margin on 136645 at 30% (40993.5) up to 40994", () => {
    expect(quoteFor({ marginPercent: 30 })).toMatchObject({
      basePrice: 136645,
      marginPercent: 30,
      margin: 40994,
    });
  });

  it("uses the margin given on the job", () => {
    // 136645 × 40% = 54658; 191303 ÷ 100 = 1913.03.
    expect(quoteFor({ marginPercent: 40 })).toMatchObject({
      marginPercent: 40,
      margin: 54658,
      price: 191303,
      pricePerBook: 1913,
      total: 202103,
    });
  });

  it("uses the default margin from the rules data when the margin is null", () => {
    const defaultOf40: Data = {
      ...data,
      rules: { ...data.rules, margin: { ...data.rules.margin, defaultPercent: 40 } },
    };
    expect(quoteFor({ marginPercent: null }, defaultOf40)).toMatchObject({
      marginPercent: 40,
      margin: 54658,
    });
  });

  it("rounds half a penny on the price per book up", () => {
    // 136654 × 30% = 40996.2, so 40996; price 177650 ÷ 100 books = 1776.5.
    const breakdown: CostBreakdown = {
      ...calculateBasePrice(exampleJob, data, testToday),
      basePrice: 136654,
    };
    expect(buildQuote(exampleJob, breakdown, data)).toMatchObject({
      margin: 40996,
      price: 177650,
      pricePerBook: 1777,
    });
  });

  // Medium books go 12 to a carton at 1200p a carton.
  it.each([
    [12, 1, 1200],
    [13, 2, 2400],
  ])("puts %i medium books in %i carton(s), shipping %i", (numberOfBooks, cartons, shipping) => {
    expect(quoteFor({ numberOfBooks })).toMatchObject({ cartons, shipping });
  });
});
