import type { PaginatedSuppliersOutput, QuerySupplierPayload } from "../../types/api.contracts";
import { apiClient } from "../api.client";

export async function getSuppliers(
  query: QuerySupplierPayload = {},
): Promise<PaginatedSuppliersOutput> {
  const { data } = await apiClient.get<PaginatedSuppliersOutput>("/api/suppliers", {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.search ? { search: query.search } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.includeDeleted ? { includeDeleted: true } : {}),
    },
  });
  return data;
}
