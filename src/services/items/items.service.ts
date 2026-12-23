import type {
  CreateItemPayload,
  ItemOutput,
  PaginatedItemBatchesOutput,
  PaginatedItemsOutput,
  QueryItemPayload,
  UpdateItemAttributesPayload,
  UpdateItemPayload,
} from "../../types/api.contracts";
import { apiClient } from "../api.client";

interface ItemEnvelope {
  status: string;
  item: ItemOutput;
}

export async function getItems(query: QueryItemPayload = {}): Promise<PaginatedItemsOutput> {
  const { data } = await apiClient.get<PaginatedItemsOutput>("/api/items", {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.search ? { search: query.search } : {}),
      ...(query.itemTypeId ? { itemTypeId: query.itemTypeId } : {}),
      ...(query.manufacturerId ? { manufacturerId: query.manufacturerId } : {}),
      ...(query.supplierId ? { supplierId: query.supplierId } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.includeDeleted ? { includeDeleted: true } : {}),
      ...(query.sortBy ? { sortBy: query.sortBy } : {}),
      ...(query.sortOrder ? { sortOrder: query.sortOrder } : {}),
    },
  });
  return data;
}

export async function getItemById(id: string): Promise<ItemOutput> {
  const { data } = await apiClient.get<ItemEnvelope>(`/api/items/${id}`);
  return data.item;
}

export async function getItemBatches(
  id: string,
  page = 1,
  limit = 20,
): Promise<PaginatedItemBatchesOutput> {
  const { data } = await apiClient.get<PaginatedItemBatchesOutput>(`/api/items/${id}/batches`, {
    params: { page, limit },
  });
  return data;
}

export async function createItem(payload: CreateItemPayload): Promise<ItemOutput> {
  const { data } = await apiClient.post<ItemEnvelope>("/api/items", payload);
  return data.item;
}

export async function updateItem(id: string, payload: UpdateItemPayload): Promise<ItemOutput> {
  const { data } = await apiClient.put<ItemEnvelope>(`/api/items/${id}`, payload);
  return data.item;
}

export async function updateItemAttributes(
  id: string,
  payload: UpdateItemAttributesPayload,
): Promise<ItemOutput> {
  const { data } = await apiClient.patch<ItemEnvelope>(`/api/items/${id}/attributes`, payload);
  return data.item;
}

export async function activateItem(id: string): Promise<ItemOutput> {
  const { data } = await apiClient.patch<ItemEnvelope>(`/api/items/${id}/activate`);
  return data.item;
}

export async function deactivateItem(id: string): Promise<ItemOutput> {
  const { data } = await apiClient.patch<ItemEnvelope>(`/api/items/${id}/deactivate`);
  return data.item;
}

export async function restoreItem(id: string): Promise<ItemOutput> {
  const { data } = await apiClient.patch<ItemEnvelope>(`/api/items/${id}/restore`);
  return data.item;
}

export async function deleteItem(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(`/api/items/${id}`);
  return data;
}
