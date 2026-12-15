# Separating rules and data from the interface, at scale

## What stays the same

The prototype has three layers. The interface holds no rule and no cost. It sends the job to the engine through an API and shows what comes back. The engine is plain TypeScript and is given the rules, the data and today's date. The data lives in three JSON files that are checked when the server starts.

This shape does not change as the system grows. What changes is what sits inside each layer.

## What changes in each layer

| Layer | In the prototype | At scale |
|---|---|---|
| Data | Three JSON files in the repository | A database, with screens for Pike staff to maintain costs and times, and feeds from purchasing and stock systems |
| Rules | Limits, rates and tables are data; the way they combine is code in the engine | The rules themselves are data, held as decision tables or in a rule engine, so trained staff can change a rule without a programmer |
| Engine | A module inside the web app, behind two API routes | First its own package, then its own service with a versioned API |
| Interface | One screen for the designer | Several, such as the designer's app and a customer portal, all calling the same engine |

Because the screen only talks to the engine over HTTP, the engine can be moved out of the web app without changing the screen. A lint rule already stops the screen importing the engine or the data directly.

## Changing rules safely

Once staff can change prices and rules, the system has to make that safe.

- Every rule and cost has a version and a date from which it applies.
- A change is run against a set of example jobs with known answers before it goes live. The worked examples in this prototype's tests are the start of that set.
- Every change records who made it and when.

## Reproducing a quote

Each saved quote records which version of the rules and data produced it. Pike can then explain a quote from six months ago, even after prices have changed.

## More products

A fabric book, a hanger and a wallpaper book each need different components and production steps. Each product type gets its own lists, and the engine works from them. The prototype already does this for one product: its six production steps are rows of data, and a seventh could be added without changing the code.

## Learning from past jobs

When quotes and finished jobs are stored, estimated times can be compared with actual times and the data corrected. Later the system can suggest rule changes and flag a quote that looks unusual next to similar past jobs. Staff approve every change. The system supports their decisions and does not make them.

## What the prototype does not do

- The structure of the formulas is still code.
- A cost or limit is changed by editing a file and deploying again.
- Lead times are fixed and ignore how busy the factory is. Working that out is a scheduling problem.
- Nothing is saved, so there are no versions, no history and no record of changes.