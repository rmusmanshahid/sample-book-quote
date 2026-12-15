# Requirements

These are the requirements for the Configure-Price-Quote prototype. The prototype meets every requirement listed here. Limits, rates and costs are held in data and are estimates (see Assumptions).

## A. Entering the job
What the designer can specify.

| ID | Requirement |
|---|---|
| A1 | The designer can add one or more fabric lines, each with a fabric type chosen from the catalogue and a number of colours. |
| A2 | The designer can change or remove a fabric line. |
| A3 | The system shows the total number of distinct swatches in a book, next to the book capacity, as the lines are entered. |
| A4 | The designer can choose the book size: small, medium or large. |
| A5 | The designer can choose the cover type: standard or custom print. |
| A6 | The designer can choose one edge finish for all swatches: straight cut, pinked or overlocked. |
| A7 | The designer can enter the number of sample books. Every book in the order is an identical copy containing all the swatches listed. |
| A8 | The designer can enter the date required. |
| A9 | The designer can add free-text notes, which do not change the price. |
| A10 | The designer can clear the job and start a new one. |

## B. Configuration rules
What is and is not allowed.

| ID | Requirement |
|---|---|
| B1 | A job must have at least one fabric line. |
| B2 | A fabric type can appear on only one line of a job. |
| B3 | The number of colours on a line must be a whole number of at least 1. |
| B4 | The total number of distinct swatches in a book must not be more than the book capacity. |
| B5 | The number of sample books must be a whole number of at least 1. |
| B6 | The designer must choose a book size, a cover type and an edge finish. None is selected in advance. |
| B7 | The date required must be at least the minimum lead time from today. If it is sooner, the system shows the earliest possible date. |
| B8 | The margin can only be set within the allowed range. |
| B9 | While any entry is missing or invalid, the system shows no quote. |
| B10 | An invalid entry shows a message beside its field saying what is wrong and what is allowed. |
| B11 | In place of the quote, the system lists what is still missing or invalid. |
| B12 | A field shows an error only after the designer has used it, so a new, empty form shows no errors. |

## C. Costing
How the cost is calculated.

| ID | Requirement |
|---|---|
| C1 | The system calculates the cost of a job in three parts: materials, worker time and machine time. |
| C2 | Material cost is the cost of the book components: the book's base materials for its size, the cover for its type, and one label for every swatch. |
| C3 | Fabric cost is the fabric needed multiplied by the fabric's cost per metre, which is zero for customer-supplied fabric. |
| C4 | Time is calculated for six production steps. Each step has a setup time counted once per job and a run time counted per swatch or per book. |
| C5 | The run time for edge finishing depends on the edge finish chosen, and the run time for making the cover depends on the cover type. |
| C6 | Time is turned into cost using one hourly rate for a worker and one for a machine. |
| C7 | The system works out a complexity band (low, medium or high) from the number of distinct swatches in a book and the hardest fabric on the job. |
| C8 | The complexity band increases the run time of every step by the percentage set for that band. Setup time is not changed. |
| C9 | When the date required falls between the minimum and the standard lead time, the system adds a rush charge, as a percentage of the worker time cost. |
| C10 | The base price is the total of materials, worker time cost, machine time cost and any rush charge. |
| C11 | Amounts are shown in pounds and pence. Each amount shown on the quote is rounded to the nearest penny when it is calculated, with half a penny rounded up, and later amounts are calculated from the rounded amounts, so the lines always add up to the totals. Steps that are not shown are not rounded. |

## D. The quote
What the designer gets back.

| ID | Requirement |
|---|---|
| D1 | The system adds a margin to the base price to give the price. The margin is a percentage of the base price and starts at the default value. |
| D2 | The designer can change the margin, and the quote updates. |
| D3 | The system calculates shipping in cartons: the number of books divided by the carton capacity for the book size, rounded up to whole cartons, multiplied by the rate per carton. |
| D4 | Shipping is added after the margin, at cost. |
| D5 | The total is the price plus shipping, shown excluding VAT. |
| D6 | The quote shows the price per book, which is the price before shipping divided by the number of books. |
| D7 | The job stays visible beside the quote while the quote is shown, so the designer can see what was priced. |
| D8 | The quote shows the complexity band and the reason for it. |
| D9 | The quote shows the cost breakdown: materials, worker time, machine time and any rush charge, adding up to the base price. |
| D10 | The quote updates as the designer changes the job, without pressing a button. |

## E. Non-functional requirements

| ID | Requirement |
|---|---|
| E1 | Configuration rules, costing rules and costing data are held outside the interface code. Changing a limit, a rate or a cost does not require changing the screens. |
| E2 | The choices offered to the designer (fabrics, book sizes, cover types, edge finishes) come from the data. |
| E3 | Every configuration rule and costing rule is covered by automated tests, and the screen has automated tests for entering a job and seeing a quote. |
| E4 | The app runs in a current desktop web browser with nothing to install. |
| E5 | The quote updates immediately after any change is made. |
| E6 | Basic accessibility: every field has a visible label and can be used with the keyboard alone. |
| E7 | The app can be started on a developer's machine with one documented command, and is deployed at a public web address. |
| E8 | The prototype stores no job data and no personal data. |