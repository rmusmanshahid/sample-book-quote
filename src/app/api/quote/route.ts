import { data } from "@/data/loader";
import { quoteJob } from "@/engine/quoteJob";
import { parseQuoteRequest } from "./request-schema";
import { londonToday } from "./today";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "The request body is not valid JSON." },
      { status: 400 },
    );
  }

  const parsed = parseQuoteRequest(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  return Response.json(quoteJob(parsed.job, data, londonToday(new Date())));
}
