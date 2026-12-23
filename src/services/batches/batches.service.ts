import type {
  AdjustBatchPayload,
  BatchOutput,
  CreateBatchPayload,
  ExpireBatchPayload,
  PaginatedBatchesOutput,
  QuarantineBatchPayload,
  QueryAvailableBatchPayload,
  QueryBatchPayload,
  ReceiveBatchPayload,
  ReleaseBatchPayload,
  UpdateBatchPayload,
} from "../../types/api.contracts";
import { extractIsoDateOnly } from "../../utils/date.utils";
import { apiClient } from "../api.client";

interface BatchEnvelope {
  status: string;
  batch: BatchOutput;
}

function buildCommonQueryParams(query: QueryAvailableBatchPayload) {
  const expiringBefore = extractIsoDateOnly(query.expiringBefore);
  const expiringAfter = extractIsoDateOnly(query.expiringAfter);
  return {
    page: query.page ?? 1,
    limit: query.limit ?? 20,
    ...(query.search ? { search: query.search } : {}),
    ...(query.itemId ? { itemId: query.itemId } : {}),
    ...(query.supplierId ? { supplierId: query.supplierId } : {}),
    ...(query.manufacturerId ? { manufacturerId: query.manufacturerId } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(expiringBefore ? { expiringBefore } : {}),
    ...(expiringAfter ? { expiringAfter } : {}),
    ...(query.sortBy ? { sortBy: query.sortBy } : {}),
    ...(query.sortOrder ? { sortOrder: query.sortOrder } : {}),
  };
}

function buildQueryParams(query: QueryBatchPayload) {
  return {
    ...buildCommonQueryParams(query),
    ...(query.onlyAvailable ? { onlyAvailable: true } : {}),
    ...(query.includeDeleted ? { includeDeleted: true } : {}),
  };
}

export async function getBatches(query: QueryBatchPayload = {}): Promise<PaginatedBatchesOutput> {
  const { data } = await apiClient.get<PaginatedBatchesOutput>("/api/batches", {
    params: buildQueryParams(query),
  });
  return data;
}

export async function getAvailableBatches(
  query: QueryAvailableBatchPayload = {},
): Promise<PaginatedBatchesOutput> {
  const { data } = await apiClient.get<PaginatedBatchesOutput>("/api/batches/available", {
    params: buildCommonQueryParams(query),
  });
  return data;
}

export async function getBatchById(id: string): Promise<BatchOutput> {
  const { data } = await apiClient.get<BatchEnvelope>(`/api/batches/${id}`);
  return data.batch;
}

export async function createBatch(payload: CreateBatchPayload): Promise<BatchOutput> {
  const { data } = await apiClient.post<BatchEnvelope>("/api/batches", payload);
  return data.batch;
}

export async function updateBatch(id: string, payload: UpdateBatchPayload): Promise<BatchOutput> {
  const { data } = await apiClient.put<BatchEnvelope>(`/api/batches/${id}`, payload);
  return data.batch;
}

export async function quarantineBatch(
  id: string,
  payload: QuarantineBatchPayload,
): Promise<BatchOutput> {
  const { data } = await apiClient.patch<BatchEnvelope>(`/api/batches/${id}/quarantine`, payload);
  return data.batch;
}

export async function releaseBatch(
  id: string,
  payload?: ReleaseBatchPayload,
): Promise<BatchOutput> {
  const { data } = await apiClient.patch<BatchEnvelope>(
    `/api/batches/${id}/release`,
    payload ?? {},
  );
  return data.batch;
}

export async function expireBatch(id: string, payload?: ExpireBatchPayload): Promise<BatchOutput> {
  const { data } = await apiClient.patch<BatchEnvelope>(`/api/batches/${id}/expire`, payload ?? {});
  return data.batch;
}

export async function receiveBatch(id: string, payload: ReceiveBatchPayload): Promise<BatchOutput> {
  const { data } = await apiClient.patch<BatchEnvelope>(`/api/batches/${id}/receive`, payload);
  return data.batch;
}

export async function adjustBatch(id: string, payload: AdjustBatchPayload): Promise<BatchOutput> {
  const { data } = await apiClient.patch<BatchEnvelope>(`/api/batches/${id}/adjust`, payload);
  return data.batch;
}

export async function restoreBatch(id: string): Promise<BatchOutput> {
  const { data } = await apiClient.patch<BatchEnvelope>(`/api/batches/${id}/restore`);
  return data.batch;
}

export async function deleteBatch(id: string): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(`/api/batches/${id}`);
  return data;
}
