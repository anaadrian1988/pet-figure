import { visitorCountry } from "@/lib/region";

/** GET /api/country → the country the visitor seems to be in. For the menu, which is also on pages that don't read the request. */
export function GET(request: Request) {
  return Response.json({ country: visitorCountry(request.headers) }, { headers: { "Cache-Control": "private, max-age=300" } });
}
