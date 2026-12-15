import { data } from "@/data/loader";
import { buildCatalogue } from "@/engine/catalogue";

export function GET() {
  return Response.json(buildCatalogue(data));
}
