"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request, keys } from "@kiln/contracts";
import {
  catalog,
  product,
  type Slug,
  type Tenant,
  type Adjustment,
} from "./schemas";
export function useCatalog(scope: Tenant) {
  return useQuery({
    queryKey: keys.list(scope),
    queryFn: ({ signal }) =>
      request("/api/inventory/" + scope, catalog, { signal }),
  });
}
export function usePiece(scope: Tenant, id: Slug) {
  return useQuery({
    queryKey: keys.detail(scope, id),
    queryFn: ({ signal }) =>
      request("/api/inventory/" + scope + "/" + id, product, { signal }),
  });
}
export function useStockMutation(scope: Tenant, id: Slug) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (patch: Adjustment) =>
      request("/api/inventory/" + scope + "/" + id, product, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onSuccess: async (item) => {
      client.setQueryData(keys.detail(scope, id), item);
      await Promise.all([
        client.invalidateQueries({ queryKey: keys.list(scope) }),
        client.invalidateQueries({ queryKey: keys.detail(scope, id) }),
      ]);
    },
  });
}
