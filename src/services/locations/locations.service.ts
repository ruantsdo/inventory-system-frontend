import type {
  CreateLocationPayload,
  LocationOutput,
  PaginatedLocationsOutput,
  QueryLocationPayload,
  UpdateLocationPayload,
} from "../../types/api.contracts";
import { apiClient } from "../api.client";

interface LocationEnvelope {
  status: string;
  location: LocationOutput;
}

export async function getLocations(
  query: QueryLocationPayload = {},
): Promise<PaginatedLocationsOutput> {
  const { data } = await apiClient.get<PaginatedLocationsOutput>("/api/locations", {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.search ? { search: query.search } : {}),
      ...(query.facilityId ? { facilityId: query.facilityId } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.includeDeleted ? { includeDeleted: true } : {}),
      ...(query.sortBy ? { sortBy: query.sortBy } : {}),
      ...(query.sortOrder ? { sortOrder: query.sortOrder } : {}),
    },
  });
  return data;
}

export async function getLocationById(id: string): Promise<LocationOutput> {
  const { data } = await apiClient.get<LocationEnvelope>(`/api/locations/${id}`);
  return data.location;
}

export async function createLocation(payload: CreateLocationPayload): Promise<LocationOutput> {
  const { data } = await apiClient.post<LocationEnvelope>("/api/locations", payload);
  return data.location;
}

export async function updateLocation(
  id: string,
  payload: UpdateLocationPayload,
): Promise<LocationOutput> {
  const { data } = await apiClient.put<LocationEnvelope>(`/api/locations/${id}`, payload);
  return data.location;
}

export async function activateLocation(id: string): Promise<LocationOutput> {
  const { data } = await apiClient.patch<LocationEnvelope>(`/api/locations/${id}/activate`);
  return data.location;
}

export async function deactivateLocation(id: string): Promise<LocationOutput> {
  const { data } = await apiClient.patch<LocationEnvelope>(`/api/locations/${id}/deactivate`);
  return data.location;
}

export async function restoreLocation(id: string): Promise<LocationOutput> {
  const { data } = await apiClient.patch<LocationEnvelope>(`/api/locations/${id}/restore`);
  return data.location;
}

export async function deleteLocation(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(`/api/locations/${id}`);
  return data;
}
