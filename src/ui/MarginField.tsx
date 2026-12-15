import type { CatalogueResponse } from "@/contract/catalogue";

export type MarginFieldProps = {
  /** The allowed range, from the catalogue. */
  range: CatalogueResponse["margin"];
  /** The text in the box. */
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  /** The API's message for the margin, once the box has been used. */
  error: string | undefined;
};

const labelId = "margin-label";
const rangeId = "margin-range";
const errorId = "marginPercent-error";

/**
 * The margin box (SPEC §7). It stays in the quote area at all times, with the
 * allowed range and any message beside it. With an `amount`, it is also the
 * margin line of the quote. Its markup is the same either way, so the box keeps
 * focus while the answers change between valid and invalid.
 */
export function MarginField({
  range,
  value,
  onChange,
  onBlur,
  error,
  amount,
}: MarginFieldProps & { amount: string | undefined }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5">
          <label id={labelId} htmlFor="marginPercent">
            Margin<span className="sr-only"> percent</span>
          </label>
          <input
            id="marginPercent"
            type="number"
            min={range.minPercent}
            max={range.maxPercent}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onBlur}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${errorId} ${rangeId}` : rangeId}
            className="w-20 rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm aria-[invalid=true]:border-red-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
          />
          <span aria-hidden="true">%</span>
        </span>
        {amount !== undefined && (
          <output htmlFor="marginPercent" aria-label="Margin" className="tabular-nums">
            {amount}
          </output>
        )}
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-red-700">
          {error}
        </p>
      )}
      <p id={rangeId} className="mt-1 text-xs text-neutral-600">
        {`Allowed from ${range.minPercent}% to ${range.maxPercent}%`}
      </p>
    </div>
  );
}
