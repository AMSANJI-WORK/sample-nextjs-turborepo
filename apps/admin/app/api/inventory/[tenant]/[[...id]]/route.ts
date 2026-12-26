import { fixture } from "@kiln/config";
import {
  ApiError,
  adjustment,
  catalog,
  product,
  reply,
  request,
  slug,
  tenant,
} from "@kiln/contracts";
import { ZodError } from "zod";
type Context = { params: Promise<{ tenant: string; id?: string[] }> };
async function route(req: Request, { params }: Context) {
  try {
    const input = await params;
    const scope = tenant.parse(input.tenant);
    const url = fixture + "/" + scope;
    if (!input.id && req.method === "GET")
      return reply(200, await request(url, catalog));
    if (input.id?.length !== 1) return reply(404, null, "NOT_FOUND");
    const path = url + "/" + slug.parse(input.id[0]);
    if (req.method === "GET") return reply(200, await request(path, product));
    const body = adjustment.parse(await req.json());
    return reply(
      200,
      await request(path, product, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    );
  } catch (err) {
    if (err instanceof ApiError)
      return reply(err.status >= 400 ? err.status : 502, null, err.code);
    if (err instanceof SyntaxError || err instanceof ZodError)
      return reply(400, null, "INVALID_INPUT");
    return reply(503, null, "UNAVAILABLE");
  }
}
export { route as GET, route as PATCH };
