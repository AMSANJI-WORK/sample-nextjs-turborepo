import { createServer } from "node:http";
import {
  ApiError,
  tenant,
  slug,
  adjustment,
  basket,
  reply,
} from "@kiln/contracts";
import { createStore } from "./store";
import { ZodError } from "zod";
let db = createStore();
function handle(method: string, path: string, body: string) {
  if (path === "/reset" && method === "POST") {
    db = createStore();
    return reply(200, { reset: true });
  }
  const [, scope, key] = path.split("/");
  const t = tenant.parse(scope);
  if (method === "GET")
    return reply(200, key ? db.get(t, slug.parse(key)) : db.list(t));
  if (method === "PATCH")
    return reply(
      200,
      db.adjust(t, slug.parse(key), adjustment.parse(JSON.parse(body))),
    );
  if (method === "POST" && key === "checkout")
    return reply(200, db.checkout(t, basket.parse(JSON.parse(body))));
  return reply(404, null, "NOT_FOUND");
}
createServer(async (req, res) => {
  let response: Response;
  try {
    if (req.headers.origin) throw new ApiError(403, "LOCAL_ONLY");
    let body = "";
    for await (const part of req) {
      body += part;
      if (body.length > 4096) throw new ApiError(413, "TOO_LARGE");
    }
    response = handle(req.method ?? "", req.url ?? "", body);
  } catch (error) {
    if (error instanceof ApiError)
      response = reply(error.status, null, error.code);
    else if (error instanceof ZodError || error instanceof SyntaxError)
      response = reply(400, null, "INVALID_INPUT");
    else response = reply(500, null, "INTERNAL");
  }
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(await response.text());
}).listen(3102, "127.0.0.1", () =>
  console.log("Demo catalog listening at 127.0.0.1:3102"),
);
