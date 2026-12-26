import { fixture } from "@kiln/config";
import {
  ApiError,
  tenant,
  basket,
  receipt,
  request,
  reply,
} from "@kiln/contracts";
import { ZodError } from "zod";
export async function POST(
  req: Request,
  { params }: { params: Promise<{ tenant: string }> },
) {
  try {
    const t = tenant.parse((await params).tenant);
    const lines = basket.parse(await req.json());
    return reply(
      200,
      await request(fixture + "/" + t + "/checkout", receipt, {
        method: "POST",
        body: JSON.stringify(lines),
      }),
    );
  } catch (err) {
    if (err instanceof ApiError)
      return reply(err.status >= 400 ? err.status : 502, null, err.code);
    if (err instanceof ZodError || err instanceof SyntaxError)
      return reply(400, null, "INVALID_INPUT");
    return reply(503, null, "UNAVAILABLE");
  }
}
