import { render, screen, within } from "@testing-library/react";
import Home from "./page";

const catalogue = {
  fabrics: [{ id: "velvet", name: "Velvet" }],
  bookSizes: [{ id: "medium", name: "Medium", swatchSize: "15 × 15 cm" }],
  coverTypes: [{ id: "standard", name: "Standard" }],
  edgeFinishes: [{ id: "pinked", name: "Pinked" }],
  margin: { defaultPercent: 30, minPercent: 20, maxPercent: 50 },
  minimumLeadDays: 7,
};

// Numbers the real API would not give for the empty job, so the screen can
// only show them by reading the response.
const quoteResponse = {
  valid: false,
  summary: { distinctSwatches: 7, bookCapacity: 30 },
  issues: [
    {
      field: "fabricLines",
      rule: "B1",
      kind: "missing",
      message: "Add a fabric and its colours.",
    },
  ],
};

const loadFailed =
  "The quote could not be loaded. Refresh the page to try again.";

function mockApi({ catalogueStatus = 200, quoteStatus = 200 } = {}) {
  const fetchMock = jest.fn(async (url: string) => {
    if (url === "/api/catalogue") {
      return { status: catalogueStatus, json: async () => catalogue };
    }
    if (url === "/api/quote") {
      return { status: quoteStatus, json: async () => quoteResponse };
    }
    throw new Error(`Unexpected request to ${url}`);
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "fetch");
});

describe("screen shell", () => {
  it("shows the page and column headings", async () => {
    mockApi();
    render(<Home />);
    await screen.findByText("7 of 30 swatches");
    expect(
      screen.getByRole("heading", { level: 1, name: "Sample book quote" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Job data" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Proposed quote" }),
    ).toBeInTheDocument();
  });

  it("shows the swatch counter from the response summary", async () => {
    mockApi();
    render(<Home />);
    const jobArea = screen.getByRole("region", { name: "Job data" });
    expect(
      await within(jobArea).findByText("7 of 30 swatches"),
    ).toBeInTheDocument();
  });

  it("lists the issue messages in the quote area", async () => {
    mockApi();
    render(<Home />);
    const quoteArea = screen.getByRole("region", { name: "Proposed quote" });
    expect(
      await within(quoteArea).findByText("Add a fabric and its colours."),
    ).toBeInTheDocument();
  });

  it("fetches the catalogue, then sends the opening job with one empty line", async () => {
    const fetchMock = mockApi();
    render(<Home />);
    await screen.findByText("7 of 30 swatches");
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/catalogue",
      "/api/quote",
    ]);
    const init = (fetchMock.mock.calls[1] as unknown[])[1] as RequestInit;
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({
      fabricLines: [{ fabricId: null, colours: null }],
      bookSizeId: null,
      coverTypeId: null,
      edgeFinishId: null,
      numberOfBooks: null,
      dateRequired: null,
      notes: null,
      marginPercent: 30,
    });
  });

  it("shows the load failure message and sends no job when the catalogue fails", async () => {
    const fetchMock = mockApi({ catalogueStatus: 500 });
    render(<Home />);
    const quoteArea = screen.getByRole("region", { name: "Proposed quote" });
    expect(await within(quoteArea).findByRole("alert")).toHaveTextContent(
      loadFailed,
    );
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/catalogue",
    ]);
    // The allowed range comes from the catalogue, so there is no margin box.
    expect(screen.queryByLabelText("Margin percent")).not.toBeInTheDocument();
  });

  it("shows the load failure message when the quote request fails", async () => {
    mockApi({ quoteStatus: 400 });
    render(<Home />);
    expect(await screen.findByRole("alert")).toHaveTextContent(loadFailed);
    expect(screen.queryByText(/swatches$/)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Margin percent")).toHaveValue(30);
  });
});
