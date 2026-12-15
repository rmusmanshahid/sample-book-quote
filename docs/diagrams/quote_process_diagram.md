# Quote process

```mermaid
flowchart TD
  Start(["Screen sends the job"]) --> ReadJob["API reads the job and adds today's date"]
  ReadJob --> CountSwatches["Count the distinct swatches"]
  CountSwatches --> CheckRules["Check the configuration rules, B1 to B8"]
  CheckRules --> AnyIssue{"Is any entry missing or invalid?"}

  AnyIssue -->|"Yes"| ReturnIssues["Return the summary and the list of issues"]
  ReturnIssues --> ShowIssues(["Screen shows the messages and what is still missing"])

  AnyIssue -->|"No"| Band["Work out the complexity band"]
  Band --> Times["Work out worker and machine time for the six production steps"]
  Times --> Costs["Add up materials, fabric, worker time cost and machine time cost"]
  Costs --> IsRush{"Is the date required sooner than the standard lead time?"}
  IsRush -->|"Yes"| RushCharge["Add the rush charge"]
  IsRush -->|"No"| BasePrice["Base price"]
  RushCharge --> BasePrice
  BasePrice --> Margin["Add the margin to give the price"]
  Margin --> Shipping["Add shipping, counted in cartons"]
  Shipping --> Totals["Total excluding VAT, and price per book"]
  Totals --> ReturnQuote["Return the summary and the quote"]
  ReturnQuote --> ShowQuote(["Screen shows the proposed quote"])
```
