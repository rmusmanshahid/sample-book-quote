import Decimal from "decimal.js";
import type { Quote } from "@/contract/quote";
import type { CostBreakdown } from "./basePrice";
import { byId, required } from "./lookup";
import { roundPence } from "./money";
import type { Data, Job } from "./types";

/**
 * SPEC §6 steps 7 to 10: margin, price, price per book, cartons and shipping,
 * and the total. Each amount is calculated from the rounded amounts before it.
 */
export function buildQuote(job: Job, breakdown: CostBreakdown, data: Data): Quote {
  const { catalogue, costingData, rules } = data;
  const size = byId(catalogue.bookSizes, required(job.bookSizeId, "book size"));
  const books = new Decimal(required(job.numberOfBooks, "number of books"));
  const basePrice = new Decimal(breakdown.basePrice);

  // 7. Margin and price; a null margin means the default.
  const marginPercent = job.marginPercent ?? rules.margin.defaultPercent;
  const margin = roundPence(basePrice.times(marginPercent).dividedBy(100));
  const price = basePrice.plus(margin);

  // 8. Price per book.
  const pricePerBook = roundPence(price.dividedBy(books));

  // 9. Cartons are a count, not money: rounded up to a whole carton, the one
  // rounding outside roundPence.
  const cartons = books.dividedBy(size.booksPerCarton).ceil();
  const shipping = cartons.times(costingData.cartonPence);

  // 10. Total, excluding VAT.
  const total = price.plus(shipping);

  return {
    ...breakdown,
    marginPercent,
    margin: margin.toNumber(),
    price: price.toNumber(),
    pricePerBook: pricePerBook.toNumber(),
    cartons: cartons.toNumber(),
    shipping: shipping.toNumber(),
    total: total.toNumber(),
  };
}
