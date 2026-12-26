import type { Product } from "../schemas";
import type { Locale } from "@kiln/messages";
export type StockFormProps = { item: Product; lang: Locale };
export type Draft = {
  value: string;
  version: number;
  state: "idle" | "bad" | "failed" | "conflict" | "saved";
};
