# System

```mermaid
flowchart TD
  Designer(["Pike designer"])

  subgraph Interface["Interface, in the browser"]
    Screen["Quote screen<br/>Job form and quote display<br/>Holds no rules and no costs"]
  end

  subgraph Server["Server"]
    subgraph Api["API"]
      CatalogueApi["GET /api/catalogue<br/>Choices and display limits only"]
      QuoteApi["POST /api/quote<br/>Reads the job, adds today's date"]
    end

    subgraph Engine["Engine: rules and calculation"]
      QuoteJob["quoteJob<br/>Single entry point"]
      Validate["validateJob<br/>One function per rule, B1 to B8"]
      Count["countDistinctSwatches"]
      Complexity["calculateComplexity"]
      BasePrice["calculateBasePrice"]
      BuildQuote["buildQuote<br/>Margin, shipping, total"]
    end

    Loader["Data loader<br/>Reads and checks the files at start-up"]
  end

  subgraph Data["Data files"]
    CatalogueFile[("catalogue.json")]
    CostingFile[("costing-data.json")]
    RulesFile[("rules.json")]
  end

  Designer --> Screen
  Screen -->|"When the page loads"| CatalogueApi
  Screen -->|"The job, on every change"| QuoteApi
  QuoteApi -->|"Summary with a quote, or summary with issues"| Screen
  CatalogueApi --> Loader
  QuoteApi --> Loader
  QuoteApi -->|"Job, data, today's date"| QuoteJob
  QuoteJob --> Validate
  QuoteJob --> Count
  QuoteJob --> Complexity
  QuoteJob --> BasePrice
  QuoteJob --> BuildQuote
  Loader --> CatalogueFile
  Loader --> CostingFile
  Loader --> RulesFile
```
