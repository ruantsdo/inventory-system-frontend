import type {
  BatchOutput,
  BatchStatusType,
  CreateBatchPayload,
  ItemOutput,
  UpdateBatchPayload,
} from "../types/api.contracts";
import {
  BATCH_ALLOWED_TRANSITIONS,
  type BatchFormValues,
  type BatchStatusAction,
} from "../types/batches";
import {
  diffDateOnlyDays,
  extractIsoDateOnly,
  isDateOnlyAfterToday,
  isDateOnlyExpired,
} from "./date.utils";

const QUANTITY_FORMATTER = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 4,
});

const CURRENCY_FORMATTER = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function parseBatchNumber(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  return Number.isFinite(num) ? num : null;
}

export function formatBatchQuantity(
  value: number | string | null | undefined,
  unit?: string,
): string {
  const num = parseBatchNumber(value);
  if (num === null) return "—";
  const formatted = QUANTITY_FORMATTER.format(num);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatBatchCurrency(value: number | string | null | undefined): string | null {
  const num = parseBatchNumber(value);
  if (num === null) return null;
  return CURRENCY_FORMATTER.format(num);
}

export function getBatchExpirationState(
  expirationDate: string | Date | null,
  status: BatchStatusType,
): "expired" | "expiring_soon" | "ok" | "none" {
  if (!expirationDate || status === "CONSUMED") return "none";
  const diffDays = diffDateOnlyDays(expirationDate);
  if (diffDays === null) return "none";
  if (diffDays < 0 || status === "EXPIRED") return "expired";
  if (diffDays <= 30) return "expiring_soon";
  return "ok";
}

export function roundBatchQuantity(value: number): number {
  const rounded = Math.round(value * 10000) / 10000;
  return rounded === 0 ? 0 : rounded;
}

export function hasFutureExpirationDate(expirationDate: string | Date | null): boolean {
  return isDateOnlyAfterToday(expirationDate);
}

export function isBatchExpired(batch: Pick<BatchOutput, "status" | "expirationDate">): boolean {
  return batch.status === "EXPIRED" || isDateOnlyExpired(batch.expirationDate);
}

export function getEffectiveBatchStatus(
  batch: Pick<BatchOutput, "status" | "expirationDate">,
): BatchStatusType {
  if (batch.status === "CONSUMED") return "CONSUMED";
  if (isBatchExpired(batch)) return "EXPIRED";
  return batch.status;
}

export function canEditBatch(batch: BatchOutput): boolean {
  return !batch.isDeleted && !isBatchExpired(batch);
}

export function canEditExpiredBatchDate(batch: BatchOutput): boolean {
  return !batch.isDeleted && isBatchExpired(batch);
}

export function isExpirationDateRequiredForItem(item?: ItemOutput | null): boolean {
  return item?.itemType?.slug !== "equipamento";
}

export function getMinAllowedReceivedQty(
  batch: Pick<BatchOutput, "quantityReceived" | "quantityAvailable">,
): number {
  const received = parseBatchNumber(batch.quantityReceived) ?? 0;
  const available = parseBatchNumber(batch.quantityAvailable) ?? 0;
  return Math.max(1, roundBatchQuantity(received - available));
}

export function canReceiveBatch(batch: BatchOutput): boolean {
  return !batch.isDeleted && batch.status !== "CONSUMED" && !isBatchExpired(batch);
}

export function canAdjustBatch(batch: BatchOutput): boolean {
  return !batch.isDeleted && !isBatchExpired(batch);
}

export function canTransitionBatchStatus(batch: BatchOutput, action: BatchStatusAction): boolean {
  return (
    !batch.isDeleted &&
    !isBatchExpired(batch) &&
    BATCH_ALLOWED_TRANSITIONS[batch.status].includes(action)
  );
}

function normalizeDateForPayload(value: string | null): string | null {
  return extractIsoDateOnly(value);
}

export function buildCreateBatchPayload(values: BatchFormValues): CreateBatchPayload {
  const quantityReceived = parseBatchNumber(values.quantityReceived) ?? 1;
  const quantityAvailable = parseBatchNumber(values.quantityAvailable);
  const unitCost = parseBatchNumber(values.unitCost);

  return {
    itemId: values.itemId.trim(),
    supplierId: values.supplierId.trim() || null,
    manufacturerId: values.manufacturerId.trim() || null,
    batchCode: values.batchCode.trim() || null,
    expirationDate: normalizeDateForPayload(values.expirationDate),
    quantityReceived,
    ...(quantityAvailable !== null ? { quantityAvailable } : {}),
    unitCost,
    status: values.status,
  };
}

export function buildUpdateBatchPayload(values: BatchFormValues): UpdateBatchPayload {
  return {
    supplierId: values.supplierId.trim() || null,
    manufacturerId: values.manufacturerId.trim() || null,
    batchCode: values.batchCode.trim() || null,
    expirationDate: normalizeDateForPayload(values.expirationDate),
    unitCost: parseBatchNumber(values.unitCost),
  };
}

export function buildUpdateExpiredDatePayload(expirationDate: string | null): UpdateBatchPayload {
  return {
    expirationDate: extractIsoDateOnly(expirationDate),
  };
}

export function isBatchFormUnchanged(
  values: BatchFormValues,
  editing: BatchOutput | null,
): boolean {
  if (!editing) return false;
  const editingDate = extractIsoDateOnly(editing.expirationDate);
  const nextDate = normalizeDateForPayload(values.expirationDate);
  return (
    values.supplierId.trim() === (editing.supplierId ?? "") &&
    values.manufacturerId.trim() === (editing.manufacturerId ?? "") &&
    values.batchCode.trim() === (editing.batchCode ?? "") &&
    nextDate === editingDate &&
    parseBatchNumber(values.unitCost) === parseBatchNumber(editing.unitCost)
  );
}
