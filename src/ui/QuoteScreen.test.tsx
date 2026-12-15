import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { Issue, Quote, QuoteRequest, QuoteResponse } from "@/contract/quote";
import { MARGIN_SEND_DELAY_MS, QuoteScreen, SEND_DELAY_MS } from "./QuoteScreen";

const catalogue = {
  fabrics: [
    { id: "plain-weave", name: "Plain weave" },
    { id: "chenille", name: "Chenille" },
    { id: "velvet", name: "Velvet" },
  ],
  bookSizes: [
    { id: "small", name: "Small", swatchSize: "10 × 10 cm" },
    { id: "medium", name: "Medium", swatchSize: "15 × 15 cm" },
  ],
  coverTypes: [
    { id: "standard", name: "Standard" },
    { id: "custom-print", name: "Custom print" },
  ],
  edgeFinishes: [
    { id: "straight-cut", name: "Straight cut" },
    { id: "pinked", name: "Pinked" },
  ],
  margin: { defaultPercent: 30, minPercent: 20, maxPercent: 50 },
  minimumLeadDays: 7,
};

// Worked example 1 as the API returns it (SPEC §5).
const exampleQuote: Quote = {
  complexity: { band: "medium", reason: "18 distinct swatches; hardest fabric rating: moderate" },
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
};

const openingJob = {
  fabricLines: [{ fabricId: null, colours: null }],
  bookSizeId: null,
  coverTypeId: null,
  edgeFinishId: null,
  numberOfBooks: null,
  dateRequired: null,
  notes: null,
  marginPercent: 30,
};

type QuoteCall = { job: QuoteRequest; reply: (distinctSwatches: number) => void };

/**
 * A mock of the two APIs. The quote API's counter is the sum of the colours
 * sent, so the screen can only show it by reading the response. With
 * `holdReplies`, each answer waits until the test calls `reply`. `respond`
 * replaces the answer's body.
 */
function mockApi({
  holdReplies = false,
  respond,
}: { holdReplies?: boolean; respond?: (job: QuoteRequest) => QuoteResponse } = {}) {
  const quoteCalls: QuoteCall[] = [];
  globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    if (url === "/api/catalogue") {
      return { status: 200, json: async () => catalogue };
    }
    const job = JSON.parse(init?.body as string) as QuoteRequest;
    return new Promise((resolve) => {
      const reply = (distinctSwatches: number) =>
        resolve({
          status: 200,
          json: async () =>
            respond?.(job) ?? {
              valid: false,
              summary: { distinctSwatches, bookCapacity: 40 },
              issues: [
                { field: "fabricLines", rule: "B1", kind: "missing", message: "Add a fabric and its colours." },
              ],
            },
        });
      quoteCalls.push({ job, reply });
      if (!holdReplies) {
        reply((job.fabricLines ?? []).reduce((sum, line) => sum + (line.colours ?? 0), 0));
      }
    });
  }) as unknown as typeof fetch;
  return quoteCalls;
}

const sentJobs = (calls: QuoteCall[]) => calls.map((call) => call.job);
const lastSent = (calls: QuoteCall[]) => calls[calls.length - 1].job;

function wait(ms: number) {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
}

/** The element for a label; like a person, a test cannot use it while it is disabled. */
function usable(label: string) {
  const element = screen.getByLabelText(label);
  if ((element as HTMLInputElement).disabled) throw new Error(`${label} is disabled`);
  return element;
}

const change = (label: string, value: string) =>
  fireEvent.change(usable(label), { target: { value } });

const leave = (label: string) => fireEvent.blur(usable(label));

const choose = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  Reflect.deleteProperty(globalThis, "fetch");
});

describe("job form", () => {
  it("opens with one empty fabric line, nothing chosen and empty boxes", async () => {
    const calls = mockApi();
    render(<QuoteScreen />);
    await screen.findByText("0 of 40 swatches");

    expect(screen.getByLabelText("Fabric for line 1")).toHaveValue("");
    expect(screen.getByLabelText("Colours for line 1")).toHaveValue(null);
    expect(screen.queryByLabelText("Fabric for line 2")).not.toBeInTheDocument();

    const bookSize = screen.getByRole("group", { name: "Book size" });
    expect(within(bookSize).getAllByRole("radio").map((radio) => radio.getAttribute("value"))).toEqual([
      "small",
      "medium",
    ]);
    expect(within(bookSize).getByRole("radio", { name: "Medium (15 × 15 cm)" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Custom print" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Pinked" })).toBeInTheDocument();
    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();

    expect(screen.getByLabelText("Number of books")).toHaveValue(null);
    expect(screen.getByLabelText("Date required")).toHaveValue("");
    expect(screen.getByLabelText("Notes")).toHaveValue("");

    wait(SEND_DELAY_MS);
    expect(sentJobs(calls)).toEqual([openingJob]);
  });

  it("sends the job in the SPEC §5 request shape after a change", async () => {
    const calls = mockApi();
    render(<QuoteScreen />);
    await screen.findByText("0 of 40 swatches");

    change("Fabric for line 1", "velvet");
    change("Colours for line 1", "8");
    choose("Medium (15 × 15 cm)");
    choose("Standard");
    choose("Pinked");
    change("Number of books", "100");
    change("Date required", "2027-01-15");
    change("Notes", "Logo on the spine");
    wait(SEND_DELAY_MS);

    expect(sentJobs(calls)).toHaveLength(2);
    expect(lastSent(calls)).toEqual({
      fabricLines: [{ fabricId: "velvet", colours: 8 }],
      bookSizeId: "medium",
      coverTypeId: "standard",
      edgeFinishId: "pinked",
      numberOfBooks: 100,
      dateRequired: "2027-01-15",
      notes: "Logo on the spine",
      marginPercent: 30,
    });
    expect(await screen.findByText("8 of 40 swatches")).toBeInTheDocument();
  });

  it("waits for a pause in typing and sends one request", async () => {
    const calls = mockApi();
    render(<QuoteScreen />);
    await screen.findByText("0 of 40 swatches");

    change("Fabric for line 1", "velvet");
    wait(SEND_DELAY_MS);
    expect(sentJobs(calls)).toHaveLength(2);

    change("Colours for line 1", "1");
    wait(100);
    change("Colours for line 1", "12");
    wait(SEND_DELAY_MS - 1);
    expect(sentJobs(calls)).toHaveLength(2);

    wait(1);
    expect(sentJobs(calls)).toHaveLength(3);
    expect(lastSent(calls).fabricLines).toEqual([{ fabricId: "velvet", colours: 12 }]);
  });

  it("ignores a late answer to an older request", async () => {
    const calls = mockApi({ holdReplies: true });
    render(<QuoteScreen />);
    await screen.findByLabelText("Fabric for line 1");
    calls[0].reply(0);
    await screen.findByText("0 of 40 swatches");

    change("Fabric for line 1", "velvet");
    change("Colours for line 1", "5");
    wait(SEND_DELAY_MS);
    change("Colours for line 1", "12");
    wait(SEND_DELAY_MS);
    expect(sentJobs(calls)).toHaveLength(3);

    calls[2].reply(12);
    expect(await screen.findByText("12 of 40 swatches")).toBeInTheDocument();

    await act(async () => {
      calls[1].reply(5);
    });
    expect(screen.getByText("12 of 40 swatches")).toBeInTheDocument();
    expect(screen.queryByText("5 of 40 swatches")).not.toBeInTheDocument();
  });

  it("adds and removes fabric lines, and the counter follows the response", async () => {
    const calls = mockApi();
    render(<QuoteScreen />);
    await screen.findByText("0 of 40 swatches");

    fireEvent.click(screen.getByRole("button", { name: "Add fabric" }));
    change("Fabric for line 1", "velvet");
    change("Colours for line 1", "8");
    change("Fabric for line 2", "chenille");
    change("Colours for line 2", "6");
    wait(SEND_DELAY_MS);
    expect(await screen.findByText("14 of 40 swatches")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove line 1" }));
    expect(screen.queryByLabelText("Fabric for line 2")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Fabric for line 1")).toHaveValue("chenille");
    wait(SEND_DELAY_MS);
    expect(lastSent(calls).fabricLines).toEqual([{ fabricId: "chenille", colours: 6 }]);
    expect(await screen.findByText("6 of 40 swatches")).toBeInTheDocument();
  });

  it("restores the opening state on Clear job and sends the opening job", async () => {
    const calls = mockApi();
    render(<QuoteScreen />);
    await screen.findByText("0 of 40 swatches");

    change("Fabric for line 1", "velvet");
    change("Colours for line 1", "8");
    fireEvent.click(screen.getByRole("button", { name: "Add fabric" }));
    choose("Small (10 × 10 cm)");
    choose("Custom print");
    choose("Straight cut");
    change("Number of books", "50");
    change("Date required", "2027-02-01");
    change("Notes", "Rush if possible");
    change("Margin percent", "40");
    wait(MARGIN_SEND_DELAY_MS);
    await screen.findByText("8 of 40 swatches");

    fireEvent.click(screen.getByRole("button", { name: "Clear job" }));

    expect(screen.getByLabelText("Fabric for line 1")).toHaveValue("");
    expect(screen.getByLabelText("Colours for line 1")).toHaveValue(null);
    expect(screen.getByLabelText("Colours for line 1")).toBeDisabled();
    expect(screen.queryByLabelText("Fabric for line 2")).not.toBeInTheDocument();
    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
    expect(screen.getByLabelText("Number of books")).toHaveValue(null);
    expect(screen.getByLabelText("Date required")).toHaveValue("");
    expect(screen.getByLabelText("Notes")).toHaveValue("");
    expect(screen.getByLabelText("Margin percent")).toHaveValue(30);

    wait(SEND_DELAY_MS);
    expect(lastSent(calls)).toEqual(openingJob);
    expect(await screen.findByText("0 of 40 swatches")).toBeInTheDocument();
  });
});

const issue = (field: string, kind: Issue["kind"], message: string): Issue => ({
  field,
  rule: "B1",
  kind,
  message,
});

/** What the real API answers for the opening job. */
const openingIssues = [
  issue("fabricLines.0.fabricId", "missing", "Choose a fabric."),
  issue("fabricLines.0.colours", "missing", "Enter the number of colours."),
  issue("bookSizeId", "missing", "Choose a book size."),
  issue("coverTypeId", "missing", "Choose a cover type."),
  issue("edgeFinishId", "missing", "Choose an edge finish."),
  issue("numberOfBooks", "missing", "Enter the number of books."),
  issue("dateRequired", "missing", "Enter the date required."),
];

const answerWith = (issues: Issue[]) => (): QuoteResponse => ({
  valid: false,
  summary: { distinctSwatches: 0, bookCapacity: 40 },
  issues,
});

const area = (name: string) => screen.getByRole("region", { name });
const listItems = (name: string) =>
  within(within(area("Proposed quote")).getByRole("list", { name })).getAllByRole("listitem").map(
    (item) => item.textContent,
  );

describe("what is missing or wrong", () => {
  it("opens with the missing list in the quote area and no errors beside fields", async () => {
    mockApi({ respond: answerWith(openingIssues) });
    render(<QuoteScreen />);
    await within(area("Proposed quote")).findByRole("list", { name: "To see a quote:" });

    expect(listItems("To see a quote:")).toEqual(openingIssues.map((each) => each.message));
    expect(within(area("Proposed quote")).queryByRole("list", { name: "Fix these first:" })).not.toBeInTheDocument();
    for (const each of openingIssues) {
      expect(within(area("Job data")).queryByText(each.message)).not.toBeInTheDocument();
    }
    for (const label of ["Fabric for line 1", "Colours for line 1", "Number of books", "Date required"]) {
      expect(screen.getByLabelText(label)).not.toHaveAccessibleDescription();
      expect(screen.getByLabelText(label)).not.toHaveAttribute("aria-invalid");
    }
  });

  it("shows an error beside a field only after the field has been used", async () => {
    mockApi({ respond: answerWith(openingIssues) });
    render(<QuoteScreen />);
    await screen.findByRole("list", { name: "To see a quote:" });

    fireEvent.blur(screen.getByLabelText("Number of books"));
    expect(screen.getByLabelText("Number of books")).toHaveAccessibleDescription("Enter the number of books.");
    expect(screen.getByLabelText("Number of books")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Date required")).not.toHaveAccessibleDescription();

    fireEvent.blur(screen.getByRole("radio", { name: "Small (10 × 10 cm)" }));
    expect(screen.getByRole("group", { name: "Book size" })).toHaveAccessibleDescription("Choose a book size.");
    expect(screen.getByRole("group", { name: "Cover" })).not.toHaveAccessibleDescription();
  });

  it("shows an issue for fabricLines.1.colours on the second line only", async () => {
    mockApi({
      respond: answerWith([issue("fabricLines.1.colours", "missing", "Enter the number of colours.")]),
    });
    render(<QuoteScreen />);
    await screen.findByRole("list", { name: "To see a quote:" });

    fireEvent.click(screen.getByRole("button", { name: "Add fabric" }));
    change("Fabric for line 1", "velvet");
    change("Fabric for line 2", "chenille");
    leave("Colours for line 1");
    leave("Colours for line 2");
    wait(SEND_DELAY_MS);

    await waitFor(() =>
      expect(screen.getByLabelText("Colours for line 2")).toHaveAccessibleDescription(
        "Enter the number of colours.",
      ),
    );
    expect(screen.getByLabelText("Colours for line 1")).not.toHaveAccessibleDescription();
  });

  it("shows an issue for the whole fabric list under the list once a line is used", async () => {
    const capacity = "A book can hold at most 40 distinct swatches. This one has 45.";
    mockApi({ respond: answerWith([issue("fabricLines", "invalid", capacity)]) });
    render(<QuoteScreen />);
    await screen.findByRole("list", { name: "Fix these first:" });
    const fabrics = screen.getByRole("group", { name: "Fabrics" });
    expect(fabrics).not.toHaveAccessibleDescription();

    change("Fabric for line 1", "velvet");
    change("Colours for line 1", "45");
    // The answer on screen is for the old lines, so nothing shows until the new one arrives.
    expect(fabrics).not.toHaveAccessibleDescription();
    wait(SEND_DELAY_MS);
    await waitFor(() => expect(fabrics).toHaveAccessibleDescription(capacity));
    expect(within(fabrics).getByText(capacity)).toBeInTheDocument();
  });

  it("lists invalid entries under Fix these first, then missing ones under To see a quote, each once", async () => {
    mockApi({
      respond: answerWith([
        issue("fabricLines", "invalid", "A book can hold at most 40 distinct swatches. This one has 45."),
        issue("fabricLines.0.colours", "missing", "Enter the number of colours."),
        issue("fabricLines.1.colours", "missing", "Enter the number of colours."),
        issue("numberOfBooks", "missing", "Enter the number of books."),
        issue("dateRequired", "invalid", "Too soon. The earliest possible date is 22 Dec 2026."),
      ]),
    });
    render(<QuoteScreen />);
    const fixFirst = await screen.findByRole("list", { name: "Fix these first:" });
    const toSee = screen.getByRole("list", { name: "To see a quote:" });

    expect(listItems("Fix these first:")).toEqual([
      "A book can hold at most 40 distinct swatches. This one has 45.",
      "Too soon. The earliest possible date is 22 Dec 2026.",
    ]);
    expect(listItems("To see a quote:")).toEqual(["Enter the number of colours.", "Enter the number of books."]);
    expect(fixFirst.compareDocumentPosition(toSee) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("gives every field a name and keeps it in the keyboard order", async () => {
    mockApi();
    render(<QuoteScreen />);
    await screen.findByText("0 of 40 swatches");
    fireEvent.click(screen.getByRole("button", { name: "Add fabric" }));
    change("Fabric for line 1", "velvet");
    change("Fabric for line 2", "chenille");

    const controls = area("Job data").querySelectorAll<HTMLElement>("input, select, textarea, button");
    expect(controls.length).toBeGreaterThan(10);
    for (const control of controls) {
      expect(control).toHaveAccessibleName();
      expect(control).toBeEnabled();
      expect(control.tabIndex).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("messages follow the answer for the current values", () => {
  const coloursField = "fabricLines.0.colours";
  const wholeNumber = "The number of colours must be a whole number of at least 1.";

  /** An answer about line 1's colours only, like the real API's B3. */
  const coloursAnswer = (job: QuoteRequest): QuoteResponse => {
    const colours = job.fabricLines?.[0]?.colours;
    const issues =
      colours === null
        ? [issue(coloursField, "missing", "Enter the number of colours.")]
        : colours === 0
          ? [issue(coloursField, "invalid", wholeNumber)]
          : [];
    const summary = { distinctSwatches: 0, bookCapacity: 40 };
    return issues.length > 0 ? { valid: false, summary, issues } : { valid: true, summary, quote: exampleQuote };
  };

  async function openWithHeldAnswers() {
    const calls = mockApi({ holdReplies: true, respond: coloursAnswer });
    render(<QuoteScreen />);
    await screen.findByLabelText("Colours for line 1");
    calls[0].reply(0);
    await screen.findByRole("list", { name: "To see a quote:" });
    change("Fabric for line 1", "velvet");
    return calls;
  }

  it("does not flash the old missing message when an empty field is filled and left", async () => {
    const calls = await openWithHeldAnswers();
    const colours = screen.getByLabelText("Colours for line 1");

    change("Colours for line 1", "8");
    leave("Colours for line 1");
    expect(colours).not.toHaveAccessibleDescription();

    wait(SEND_DELAY_MS);
    expect(colours).not.toHaveAccessibleDescription();

    await act(async () => {
      calls[1].reply(8);
    });
    await within(area("Proposed quote")).findByRole("definition", { name: "Total excluding VAT" });
    expect(colours).not.toHaveAccessibleDescription();
  });

  it("shows the missing message straight away when a field is left empty", async () => {
    await openWithHeldAnswers();
    leave("Colours for line 1");
    expect(screen.getByLabelText("Colours for line 1")).toHaveAccessibleDescription(
      "Enter the number of colours.",
    );
  });

  it("shows the new answer's message for a changed field once it arrives", async () => {
    const calls = await openWithHeldAnswers();
    const colours = screen.getByLabelText("Colours for line 1");

    change("Colours for line 1", "0");
    expect(colours).not.toHaveAccessibleDescription();

    wait(SEND_DELAY_MS);
    calls[1].reply(0);
    await waitFor(() => expect(colours).toHaveAccessibleDescription(wholeNumber));
  });
});

describe("a line added with Add fabric", () => {
  /** Like the real API: each line without a fabric or colours gets its missing message. */
  const lineAnswer = (job: QuoteRequest): QuoteResponse => ({
    valid: false,
    summary: { distinctSwatches: 0, bookCapacity: 40 },
    issues: (job.fabricLines ?? []).flatMap((line, index) => [
      ...(line.fabricId === null ? [issue(`fabricLines.${index}.fabricId`, "missing", "Choose a fabric.")] : []),
      ...(line.colours === null
        ? [issue(`fabricLines.${index}.colours`, "missing", "Enter the number of colours.")]
        : []),
    ]),
  });

  async function openAndAddLine() {
    const calls = mockApi({ respond: lineAnswer });
    render(<QuoteScreen />);
    await screen.findByRole("list", { name: "To see a quote:" });
    fireEvent.click(screen.getByRole("button", { name: "Add fabric" }));
    wait(SEND_DELAY_MS);
    await waitFor(() => expect(calls).toHaveLength(2));
    await act(async () => {});
    return calls;
  }

  it("shows no messages until it is used", async () => {
    await openAndAddLine();
    for (const label of ["Fabric for line 1", "Colours for line 1", "Fabric for line 2", "Colours for line 2"]) {
      expect(screen.getByLabelText(label)).not.toHaveAccessibleDescription();
    }
  });

  it("keeps Colours quiet after a fabric is chosen, until Colours is left", async () => {
    await openAndAddLine();
    change("Fabric for line 2", "velvet");
    leave("Fabric for line 2");
    wait(SEND_DELAY_MS);
    await act(async () => {});

    expect(screen.getByLabelText("Fabric for line 2")).not.toHaveAccessibleDescription();
    expect(screen.getByLabelText("Colours for line 2")).not.toHaveAccessibleDescription();

    leave("Colours for line 2");
    expect(screen.getByLabelText("Colours for line 2")).toHaveAccessibleDescription("Enter the number of colours.");
  });
});

describe("the colours box", () => {
  it("is disabled until its line has a fabric", async () => {
    mockApi();
    render(<QuoteScreen />);
    await screen.findByText("0 of 40 swatches");
    expect(screen.getByLabelText("Colours for line 1")).toBeDisabled();

    change("Fabric for line 1", "velvet");
    expect(screen.getByLabelText("Colours for line 1")).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Add fabric" }));
    expect(screen.getByLabelText("Colours for line 2")).toBeDisabled();
    expect(screen.getByLabelText("Colours for line 1")).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Remove line 1" }));
    expect(screen.getByLabelText("Colours for line 1")).toBeDisabled();
  });

  it("belongs to a fabric that can be changed but not set back to none", async () => {
    mockApi();
    render(<QuoteScreen />);
    await screen.findByText("0 of 40 swatches");
    const fabric = screen.getByLabelText("Fabric for line 1");

    expect(within(fabric).getByRole("option", { name: "Choose a fabric" })).toBeDisabled();
    expect(within(fabric).getByRole("option", { name: "Velvet" })).toBeEnabled();
  });
});

describe("the Remove button", () => {
  it("is hidden while there is only one line", async () => {
    mockApi();
    render(<QuoteScreen />);
    await screen.findByText("0 of 40 swatches");
    expect(screen.queryByRole("button", { name: /^Remove line/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add fabric" }));
    expect(screen.getByRole("button", { name: "Remove line 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove line 2" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove line 2" }));
    expect(screen.queryByRole("button", { name: /^Remove line/ })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Fabric for line 1")).toBeInTheDocument();
  });
});

describe("the quote", () => {
  const answerQuote = (quote: Quote) => (): QuoteResponse => ({
    valid: true,
    summary: { distinctSwatches: 18, bookCapacity: 40 },
    quote,
  });
  /** An amount in the quote area, found by the name of its line. */
  const figure = (name: string) => within(area("Proposed quote")).getByRole("definition", { name });
  const showsQuote = () =>
    within(area("Proposed quote")).findByRole("definition", { name: "Total excluding VAT" });

  /** Worked example 2: worked example 1 due 10 days away. */
  const rushQuote: Quote = {
    ...exampleQuote,
    rushCharge: 10149,
    basePrice: 146794,
    margin: 44038,
    price: 190832,
    pricePerBook: 1908,
    total: 201632,
  };

  it('shows worked example 1 with "Total excluding VAT" £1,884.39', async () => {
    mockApi({ respond: answerQuote(exampleQuote) });
    render(<QuoteScreen />);
    expect((await showsQuote()).textContent).toBe("£1,884.39");

    expect(figure("Complexity").textContent).toBe("Medium");
    expect(
      within(area("Proposed quote")).getByText("18 distinct swatches; hardest fabric rating: moderate"),
    ).toBeInTheDocument();
    for (const [name, amount] of [
      ["Materials", "£430.00"],
      ["Fabric", "£0.00"],
      ["Worker time, 28.2 hours", "£507.45"],
      ["Machine time, 14.3 hours", "£429.00"],
      ["Base price", "£1,366.45"],
      ["Price", "£1,776.39"],
      ["Price per book", "£17.76"],
      ["Shipping, 9 cartons", "£108.00"],
    ]) {
      expect(figure(name).textContent).toBe(amount);
    }
    expect(
      within(area("Proposed quote")).getByRole("status", { name: "Margin" }).textContent,
    ).toBe("£409.94");
    expect(within(area("Proposed quote")).queryByRole("list")).not.toBeInTheDocument();
  });

  it("leaves out the rush charge when it is zero", async () => {
    mockApi({ respond: answerQuote(exampleQuote) });
    render(<QuoteScreen />);
    await showsQuote();
    expect(within(area("Proposed quote")).queryByRole("definition", { name: "Rush charge" })).not.toBeInTheDocument();
  });

  it("shows the rush charge when there is one", async () => {
    mockApi({ respond: answerQuote(rushQuote) });
    render(<QuoteScreen />);
    expect((await showsQuote()).textContent).toBe("£2,016.32");
    expect(figure("Rush charge").textContent).toBe("£101.49");
    expect(figure("Base price").textContent).toBe("£1,467.94");
  });

  it("names a single carton in the singular", async () => {
    mockApi({ respond: answerQuote({ ...exampleQuote, cartons: 1, shipping: 1200, total: 178839 }) });
    render(<QuoteScreen />);
    await showsQuote();
    expect(figure("Shipping, 1 carton").textContent).toBe("£12.00");
  });

  it("starts the margin box at the catalogue default and sends a changed margin with the job", async () => {
    const calls = mockApi({ respond: answerQuote(exampleQuote) });
    render(<QuoteScreen />);
    await showsQuote();
    const margin = screen.getByLabelText("Margin percent");
    expect(margin).toHaveValue(30);
    expect(margin).toHaveAccessibleDescription("Allowed from 20% to 50%");
    expect(sentJobs(calls)).toEqual([openingJob]);

    change("Margin percent", "40");
    wait(MARGIN_SEND_DELAY_MS);
    expect(sentJobs(calls)).toHaveLength(2);
    expect(lastSent(calls)).toEqual({ ...openingJob, marginPercent: 40 });

    // A later change to the form still carries the margin in the box.
    change("Number of books", "100");
    wait(SEND_DELAY_MS);
    expect(lastSent(calls)).toEqual({ ...openingJob, numberOfBooks: 100, marginPercent: 40 });

    change("Margin percent", "");
    wait(MARGIN_SEND_DELAY_MS);
    expect(lastSent(calls).marginPercent).toBeNull();
  });

  it("waits longer after a margin change than after a change to the form", async () => {
    const calls = mockApi({ respond: answerQuote(exampleQuote) });
    render(<QuoteScreen />);
    await showsQuote();

    // A pause after "4" on the way to 45 sends nothing: 4 is below the minimum.
    change("Margin percent", "4");
    wait(SEND_DELAY_MS);
    expect(sentJobs(calls)).toHaveLength(1);
    change("Margin percent", "45");
    wait(MARGIN_SEND_DELAY_MS - 1);
    expect(sentJobs(calls)).toHaveLength(1);
    wait(1);
    expect(sentJobs(calls)).toHaveLength(2);
    expect(lastSent(calls).marginPercent).toBe(45);

    // The form keeps the shorter wait.
    change("Number of books", "100");
    wait(SEND_DELAY_MS);
    expect(sentJobs(calls)).toHaveLength(3);
    expect(lastSent(calls)).toMatchObject({ numberOfBooks: 100, marginPercent: 45 });
  });

  it("keeps the margin box, with focus and its message beside it, when the margin makes the job invalid", async () => {
    const tooHigh = "The margin must be between 20% and 50%.";
    mockApi({
      respond: (job) =>
        job.marginPercent === 60
          ? answerWith([issue("marginPercent", "invalid", tooHigh)])()
          : answerQuote(exampleQuote)(),
    });
    render(<QuoteScreen />);
    await showsQuote();
    const margin = screen.getByLabelText("Margin percent");
    margin.focus();

    change("Margin percent", "60");
    // The answer on screen is for 30, so no message yet.
    expect(margin).not.toHaveAttribute("aria-invalid");
    wait(MARGIN_SEND_DELAY_MS);
    await screen.findByRole("list", { name: "Fix these first:" });

    expect(screen.getByLabelText("Margin percent")).toBe(margin);
    expect(margin).toHaveFocus();
    expect(margin).toHaveValue(60);
    expect(margin).toHaveAttribute("aria-invalid", "true");
    expect(margin).toHaveAccessibleDescription(`${tooHigh} Allowed from 20% to 50%`);
    expect(listItems("Fix these first:")).toEqual([tooHigh]);
    expect(within(area("Proposed quote")).queryByRole("definition")).not.toBeInTheDocument();
    expect(within(area("Proposed quote")).queryByRole("status")).not.toBeInTheDocument();

    // Changed again: the message is for 60, so it goes until the answer for 40 arrives.
    change("Margin percent", "40");
    expect(margin).not.toHaveAttribute("aria-invalid");
    wait(MARGIN_SEND_DELAY_MS);
    expect((await showsQuote()).textContent).toBe("£1,884.39");
    expect(margin).toHaveFocus();
  });

  it("shows the margin message only once the box has been used", async () => {
    const tooHigh = "The margin must be between 20% and 50%.";
    mockApi({ respond: answerWith([issue("marginPercent", "invalid", tooHigh)]) });
    render(<QuoteScreen />);
    await screen.findByRole("list", { name: "Fix these first:" });
    expect(screen.getByLabelText("Margin percent")).not.toHaveAttribute("aria-invalid");

    leave("Margin percent");
    expect(screen.getByLabelText("Margin percent")).toHaveAccessibleDescription(
      `${tooHigh} Allowed from 20% to 50%`,
    );
  });
});
