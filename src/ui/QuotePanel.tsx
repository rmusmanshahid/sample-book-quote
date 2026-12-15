import type { ComplexityBand, Quote } from "@/contract/quote";

// Display only: every figure comes from the API. Whole pence divide exactly to
// two decimal places, and minutes to hours is a change of unit for the label.
const poundsFormat = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const hoursFormat = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const pounds = (pence: number) => poundsFormat.format(pence / 100);
const hours = (minutes: number) => `${hoursFormat.format(minutes / 60)} hours`;

const bandNames: Record<ComplexityBand, string> = { low: "Low", medium: "Medium", high: "High" };

/** One line of the quote: the amount is labelled by its name. */
function Figure({ id, label, amount, strong }: { id: string; label: string; amount: string; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${strong ? "font-semibold" : ""}`}>
      <dt id={`figure-${id}`}>{label}</dt>
      <dd aria-labelledby={`figure-${id}`} className="tabular-nums">
        {amount}
      </dd>
    </div>
  );
}

/**
 * The quote above the margin (SPEC §7): the complexity band and reason, then
 * the cost breakdown down to the base price.
 */
export function QuoteBreakdown({ quote }: { quote: Quote }) {
  return (
    <div className="space-y-3">
      <div>
        <dl>
          <Figure id="complexity" label="Complexity" amount={bandNames[quote.complexity.band]} />
        </dl>
        <p className="mt-0.5 text-xs text-neutral-600">{quote.complexity.reason}</p>
      </div>
      <dl className="space-y-1.5 border-t border-neutral-200 pt-3">
        <Figure id="materials" label="Materials" amount={pounds(quote.materials)} />
        <Figure id="fabric" label="Fabric" amount={pounds(quote.fabric)} />
        <Figure
          id="worker"
          label={`Worker time, ${hours(quote.workerMinutes)}`}
          amount={pounds(quote.workerCost)}
        />
        <Figure
          id="machine"
          label={`Machine time, ${hours(quote.machineMinutes)}`}
          amount={pounds(quote.machineCost)}
        />
        {quote.rushCharge !== 0 && (
          <Figure id="rush" label="Rush charge" amount={pounds(quote.rushCharge)} />
        )}
        <Figure id="base-price" label="Base price" amount={pounds(quote.basePrice)} strong />
      </dl>
    </div>
  );
}

/** The quote below the margin: price, price per book, shipping and the total excluding VAT. */
export function QuoteTotals({ quote }: { quote: Quote }) {
  const cartons = `${quote.cartons} ${quote.cartons === 1 ? "carton" : "cartons"}`;
  return (
    <div className="space-y-3">
      <dl className="space-y-1.5 border-t border-neutral-200 pt-3">
        <Figure id="price" label="Price" amount={pounds(quote.price)} strong />
        <Figure id="price-per-book" label="Price per book" amount={pounds(quote.pricePerBook)} />
        <Figure id="shipping" label={`Shipping, ${cartons}`} amount={pounds(quote.shipping)} />
      </dl>
      <dl className="border-t border-neutral-300 pt-3 text-base">
        <Figure id="total" label="Total excluding VAT" amount={pounds(quote.total)} strong />
      </dl>
    </div>
  );
}
