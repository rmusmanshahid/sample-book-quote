# Assumptions

The task email leaves several points open. These are the decisions I made.
All rates, times, percentages and limits are my own estimates, held in data.

## What the designer enters
1. **Materials.** "Materials" means the upholstery fabrics for the swatches, chosen from a catalogue. The customer supplies the fabric, so fabric cost per metre is held in the data at zero. Material cost comes from the book components Pike buys.
2. **Swatches and colours.** One line per fabric: the fabric type and its number of colours. Each colour is one swatch. The total across all lines is the number of distinct swatches in a book.
3. **Book size.** Small, medium or large. One size per order, which also sets the swatch size.
4. **Cover.** Standard or custom print. Each has a fixed cost per book; custom print costs more.
5. **Edge finish.** Straight cut, pinked or overlocked. One type applies to every swatch in the book, and each type has a different cost.
6. **Swatch labels.** Required on every swatch. A fixed cost per swatch is always included.
7. **Binding.** One standard type.
8. **Notes.** Free text. It does not affect the price.
9. **Number of books** and **date required.** One job is one book design: every book in the order is an identical copy containing all the swatches listed. A customer who wants two different books gets two quotes.
10. **Book capacity.** A book can hold at most 40 distinct swatches, whatever its size and whatever the mix of fabrics.

## How the cost is calculated
11. **Cost and base price** mean the same thing.
12. **Production steps.** Six steps: cutting swatches, edge finishing, labelling, assembling and binding, making the cover, checking and packing. Each has a setup time once per job and a run time per swatch or per book.
13. **Three parts of cost.** Materials, worker time and machine time, using one hourly rate for a worker and one for a machine.
14. **Volume.** Setup is charged once per job, so the cost per book falls as quantity rises. There is no separate quantity discount.
15. **Complexity.** Worked out by the system from two drivers: the number of distinct swatches in a book (few 1 to 12, some 13 to 24, many 25 or more) and the hardest fabric on the order (easy, moderate, hard). A lookup table gives a band: low, medium or high. The band adds 0%, 15% or 30% to the run time of every step. Edge finish and cover do not feed the band, because they are costed in their own steps.
16. **Date required.** 15 calendar days or more from today: standard price. 7 to 14 days: a rush charge of 20% on the worker time cost. Fewer than 7 days: not allowed, and the earliest possible date is shown.

## The quote
17. **Margin.** A default of 30%, added as a percentage on the base price. The designer can change it within a range of 20% to 50%.
18. **Shipping.** Added after the margin, at cost. Counted in cartons: 16 small, 12 medium or 8 large books per carton, rounded up, at one rate per carton.
19. **What is shown.** The proposed quote is displayed to the designer only: job summary, complexity band and its reason, cost breakdown, margin, price, shipping, total excluding VAT, and price per book.
20. **What the designer can change.** The margin only.

## Scope of the prototype
21. **Included.** One screen, the book capacity rule and the date rule checked as the designer types, the full calculation, rules and data kept outside the screen code, and automated tests.
22. **Not included.** Logging in, saving or sending quotes, a customer-facing quote, a screen for editing rules and data, lead time based on order size, overriding the complexity band, delivery outside the UK, and other products.