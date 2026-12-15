import Decimal from "decimal.js";

/**
 * SPEC §6: the only place rounding happens. Rounds to a whole penny with half a
 * penny rounded up; the rounding mode is passed explicitly rather than taken
 * from decimal.js's global setting.
 */
export function roundPence(value: Decimal): Decimal {
  return value.toDecimalPlaces(0, Decimal.ROUND_HALF_UP);
}
