import type {
  CreateSupplierPayload,
  PaginatedSupplierItemsOutput,
  PaginatedSuppliersOutput,
  QuerySupplierPayload,
  SupplierOutput,
  UpdateSupplierPayload,
} from "../../types/api.contracts";
import { apiClient } from "../api.client";

interface SupplierEnvelope {
  status: string;
  supplier: SupplierOutput;
}

export async function getSuppliers(
  query: QuerySupplierPayload = {},
): Promise<PaginatedSuppliersOutput> {
  const { data } = await apiClient.get<PaginatedSuppliersOutput>("/api/suppliers", {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.search ? { search: query.search } : {}),
      ...(query.cityId ? { cityId: query.cityId } : {}),
      ...(query.country ? { country: query.country } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.includeDeleted ? { includeDeleted: true } : {}),
      ...(query.sortBy ? { sortBy: query.sortBy } : {}),
      ...(query.sortOrder ? { sortOrder: query.sortOrder } : {}),
    },
  });
  return data;
}

export async function getSupplierById(id: string): Promise<SupplierOutput> {
  const { data } = await apiClient.get<SupplierEnvelope>(`/api/suppliers/${id}`);
  return data.supplier;
}

export async function getSupplierItems(
  id: string,
  page = 1,
  limit = 20,
): Promise<PaginatedSupplierItemsOutput> {
  const { data } = await apiClient.get<PaginatedSupplierItemsOutput>(`/api/suppliers/${id}/items`, {
    params: { page, limit },
  });
  return data;
}

export async function createSupplier(payload: CreateSupplierPayload): Promise<SupplierOutput> {
  const { data } = await apiClient.post<SupplierEnvelope>("/api/suppliers", payload);
  return data.supplier;
}

export async function updateSupplier(
  id: string,
  payload: UpdateSupplierPayload,
): Promise<SupplierOutput> {
  const { data } = await apiClient.put<SupplierEnvelope>(`/api/suppliers/${id}`, payload);
  return data.supplier;
}

export async function activateSupplier(id: string): Promise<SupplierOutput> {
  const { data } = await apiClient.patch<SupplierEnvelope>(`/api/suppliers/${id}/activate`);
  return data.supplier;
}

export async function deactivateSupplier(id: string): Promise<SupplierOutput> {
  const { data } = await apiClient.patch<SupplierEnvelope>(`/api/suppliers/${id}/deactivate`);
  return data.supplier;
}

export async function restoreSupplier(id: string): Promise<SupplierOutput> {
  const { data } = await apiClient.patch<SupplierEnvelope>(`/api/suppliers/${id}/restore`);
  return data.supplier;
}

export async function deleteSupplier(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(`/api/suppliers/${id}`);
  return data;
}
