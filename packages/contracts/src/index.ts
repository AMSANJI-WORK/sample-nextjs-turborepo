import { z } from "zod";
export const tenant = z.enum(["ember", "juniper"]);
export type Tenant = z.infer<typeof tenant>;
export const slug = z.enum(["arc", "reel", "drop", "loop", "flare", "cove"]);
export type Slug = z.infer<typeof slug>;
export const adjustment = z.strictObject({
  stock: z.number().int().min(0).max(999),
  version: z.number().int().positive(),
});
export type Adjustment = z.infer<typeof adjustment>;
export const product = adjustment.extend({
  id: slug,
  tenant,
  price: z.number().int().positive(),
  color: z.string(),
  height: z.number(),
});
export type Product = z.infer<typeof product>;
export const catalog = z.array(product);
export const basket = z
  .array(
    z.strictObject({ id: slug, quantity: z.number().int().min(1).max(999) }),
  )
  .min(1)
  .max(6)
  .refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length);
export type Basket = z.infer<typeof basket>;
export const receipt = z.object({ total: z.number().int().nonnegative() });
export const keys = {
  list: (t: Tenant) => ["inventory", t] as const,
  detail: (t: Tenant, id: Slug) => ["piece", t, id] as const,
};
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly requestId?: string | null,
  ) {
    super(code);
  }
}
const envelope = z.object({
  statusCode: z.number(),
  success: z.boolean(),
  message: z.string().nullable(),
  data: z.unknown(),
  errors: z
    .array(z.object({ code: z.string(), message: z.string() }))
    .nullable(),
});
export async function decode<T>(
  response: Response,
  schema: z.ZodType<T>,
): Promise<T> {
  const correlation = response.headers.get("x-correlation-id");
  const parsed = envelope.safeParse(await response.json().catch(() => null));
  const invalid = () =>
    new ApiError(response.status, "INVALID_RESPONSE", correlation);
  if (
    !parsed.success ||
    parsed.data.statusCode !== response.status ||
    parsed.data.success !== response.ok
  )
    throw invalid();
  const body = parsed.data;
  if (!response.ok)
    throw new ApiError(
      response.status,
      body.errors?.[0]?.code ?? "INVALID_RESPONSE",
      correlation,
    );
  const result = schema.safeParse(body.data);
  if (!result.success || body.errors !== null) throw invalid();
  return result.data;
}
export async function request<T>(
  url: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
) {
  const response = await fetch(url, { cache: "no-store", ...init });
  return decode(response, schema);
}
export function reply(status: number, data: unknown, code?: string) {
  return Response.json(
    {
      statusCode: status,
      success: !code,
      message: code ?? null,
      data,
      errors: code ? [{ code, message: code }] : null,
    },
    {
      status,
      headers: {
        "X-Correlation-Id": crypto.randomUUID(),
        "Cache-Control": "no-store",
      },
    },
  );
}
