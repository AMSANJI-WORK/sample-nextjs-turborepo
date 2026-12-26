import { describe, it, expect } from "vitest";
import { z } from "zod";
import { decode, keys, basket, adjustment } from "./index";
import cases from "./responses.json";
const schema = z.object({
  id: z.string().min(1),
  version: z.number().int().positive(),
});
describe("HTTP boundaries", () => {
  for (const item of cases)
    it(item.case, async () => {
      const result = decode(
        Response.json(item.body, {
          status: item.http,
          headers: { "X-Correlation-Id": "trace-001" },
        }),
        schema,
      );
      if (item.expect === "cache")
        await expect(result).resolves.toEqual(item.body.data);
      else
        await expect(result).rejects.toMatchObject({
          requestId: "trace-001",
          code:
            item.expect === "reject-before-cache"
              ? "INVALID_RESPONSE"
              : item.body.errors?.[0]?.code,
        });
    });
  it("separates scopes and validates stock inputs", () => {
    expect(keys.detail("ember", "arc")).not.toEqual(
      keys.detail("juniper", "arc"),
    );
    expect(adjustment.safeParse({ version: 1, stock: -1 }).success).toBe(false);
    expect(
      basket.safeParse([
        { id: "arc", quantity: 2 },
        { id: "arc", quantity: 2 },
      ]).success,
    ).toBe(false);
  });
});
