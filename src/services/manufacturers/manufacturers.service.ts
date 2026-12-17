import type {
  CreateManufacturerPayload,
  ManufacturerOutput,
  PaginatedManufacturerItemsOutput,
  PaginatedManufacturersOutput,
  QueryManufacturerPayload,
  UpdateManufacturerPayload,
} from "../../types/api.contracts";
import { apiClient } from "../api.client";

interface ManufacturerEnvelope {
  status: string;
  manufacturer: ManufacturerOutput;
}

export async function getManufacturers(
  query: QueryManufacturerPayload = {},
): Promise<PaginatedManufacturersOutput> {
  const { data } = await apiClient.get<PaginatedManufacturersOutput>("/api/manufacturers", {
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

export async function getManufacturerById(id: string): Promise<ManufacturerOutput> {
  const { data } = await apiClient.get<ManufacturerEnvelope>(`/api/manufacturers/${id}`);
  return data.manufacturer;
}

export async function getManufacturerItems(
  id: string,
  page = 1,
  limit = 20,
): Promise<PaginatedManufacturerItemsOutput> {
  const { data } = await apiClient.get<PaginatedManufacturerItemsOutput>(
    `/api/manufacturers/${id}/items`,
    {
      params: { page, limit },
    },
  );
  return data;
}

export async function createManufacturer(
  payload: CreateManufacturerPayload,
): Promise<ManufacturerOutput> {
  const { data } = await apiClient.post<ManufacturerEnvelope>("/api/manufacturers", payload);
  return data.manufacturer;
}

export async function updateManufacturer(
  id: string,
  payload: UpdateManufacturerPayload,
): Promise<ManufacturerOutput> {
  const { data } = await apiClient.put<ManufacturerEnvelope>(`/api/manufacturers/${id}`, payload);
  return data.manufacturer;
}

export async function activateManufacturer(id: string): Promise<ManufacturerOutput> {
  const { data } = await apiClient.patch<ManufacturerEnvelope>(`/api/manufacturers/${id}/activate`);
  return data.manufacturer;
}

export async function deactivateManufacturer(id: string): Promise<ManufacturerOutput> {
  const { data } = await apiClient.patch<ManufacturerEnvelope>(
    `/api/manufacturers/${id}/deactivate`,
  );
  return data.manufacturer;
}

export async function restoreManufacturer(id: string): Promise<ManufacturerOutput> {
  const { data } = await apiClient.patch<ManufacturerEnvelope>(`/api/manufacturers/${id}/restore`);
  return data.manufacturer;
}

export async function deleteManufacturer(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(`/api/manufacturers/${id}`);
  return data;
}
