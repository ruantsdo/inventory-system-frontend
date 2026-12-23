import type { BatchStatusType } from "./api.contracts";

export type {
  AdjustBatchPayload,
  BatchOutput,
  BatchStatusType,
  CreateBatchPayload,
  ExpireBatchPayload,
  QuarantineBatchPayload,
  ReceiveBatchPayload,
  ReleaseBatchPayload,
  UpdateBatchPayload,
} from "./api.contracts";

export type BatchStatusAction = "quarantine" | "release" | "expire";
export type BatchQuantityAction = "receive" | "adjust";

export const BATCH_STATUS_META: Record<BatchStatusType, { label: string; color: string }> = {
  OPEN: { label: "Aberto", color: "blue" },
  QUARANTINED: { label: "Em Quarentena", color: "orange" },
  RELEASED: { label: "Liberado", color: "green" },
  CONSUMED: { label: "Consumido", color: "gray" },
  EXPIRED: { label: "Vencido", color: "red" },
};

export const BATCH_ALLOWED_TRANSITIONS: Record<BatchStatusType, readonly BatchStatusAction[]> = {
  OPEN: ["release", "quarantine", "expire"],
  QUARANTINED: ["release", "expire"],
  RELEASED: ["quarantine", "expire"],
  CONSUMED: [],
  EXPIRED: [],
};

export interface BatchFormValues {
  itemId: string;
  supplierId: string;
  manufacturerId: string;
  batchCode: string;
  expirationDate: string | null;
  quantityReceived: number | string;
  quantityAvailable: number | string;
  unitCost: number | string;
  status: "OPEN" | "QUARANTINED";
}

export const EMPTY_BATCH_FORM: BatchFormValues = {
  itemId: "",
  supplierId: "",
  manufacturerId: "",
  batchCode: "",
  expirationDate: null,
  quantityReceived: "",
  quantityAvailable: "",
  unitCost: "",
  status: "OPEN",
};

export interface BatchStatusActionFormValues {
  reason: string;
  temperatureRecorded: number | string;
  expirationDate: string | null;
}

export interface BatchReceiveFormValues {
  quantity: number | string;
  unitCost: number | string;
  notes: string;
}

export interface BatchAdjustFormValues {
  physicalCountedQty: number | string;
  reason: string;
}
