import type {
  CreateItemTypePayload,
  ItemTypeOutput,
  PaginatedItemsOutput,
  PaginatedItemTypesOutput,
  QueryItemTypePayload,
  UpdateItemTypePayload,
} from "../../types/api.contracts";
import { apiClient } from "../api.client";

interface ItemTypeEnvelope {
  status: string;
  itemType: ItemTypeOutput;
}

export async function getItemTypes(
  query: QueryItemTypePayload = {},
): Promise<PaginatedItemTypesOutput> {
  const { data } = await apiClient.get<PaginatedItemTypesOutput>("/api/item-types", {
    params: {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      ...(query.search ? { search: query.search } : {}),
      ...(query.includeDeleted ? { includeDeleted: true } : {}),
      ...(query.sortBy ? { sortBy: query.sortBy } : {}),
      ...(query.sortOrder ? { sortOrder: query.sortOrder } : {}),
    },
  });
  return data;
}

export async function getItemTypeById(id: string): Promise<ItemTypeOutput> {
  const { data } = await apiClient.get<ItemTypeEnvelope>(`/api/item-types/${id}`);
  return data.itemType;
}

export async function getItemTypeItems(
  id: string,
  page = 1,
  limit = 20,
): Promise<PaginatedItemsOutput> {
  const { data } = await apiClient.get<PaginatedItemsOutput>(`/api/item-types/${id}/items`, {
    params: { page, limit },
  });
  return data;
}

export async function createItemType(payload: CreateItemTypePayload): Promise<ItemTypeOutput> {
  const { data } = await apiClient.post<ItemTypeEnvelope>("/api/item-types", payload);
  return data.itemType;
}

export async function updateItemType(
  id: string,
  payload: UpdateItemTypePayload,
): Promise<ItemTypeOutput> {
  const { data } = await apiClient.put<ItemTypeEnvelope>(`/api/item-types/${id}`, payload);
  return data.itemType;
}

export async function restoreItemType(id: string): Promise<ItemTypeOutput> {
  const { data } = await apiClient.patch<ItemTypeEnvelope>(`/api/item-types/${id}/restore`);
  return data.itemType;
}

export async function deleteItemType(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(`/api/item-types/${id}`);
  return data;
}
