import type {
  AdjustBatchPayload,
  BatchOutput,
  BatchStatusType,
  CreateBatchPayload,
  ExpireBatchPayload,
  ItemOutput,
  ManufacturerOutput,
  QuarantineBatchPayload,
  QueryBatchPayload,
  ReceiveBatchPayload,
  ReleaseBatchPayload,
  SupplierOutput,
  UpdateBatchPayload,
} from "../../../types/api.contracts";
import type { BatchQuantityAction, BatchStatusAction } from "../../../types/batches";

export type BatchSortBy = NonNullable<QueryBatchPayload["sortBy"]>;
export type BatchSortOrder = NonNullable<QueryBatchPayload["sortOrder"]>;

export interface BatchStatusActionTarget {
  batch: BatchOutput;
  action: BatchStatusAction;
}

export interface BatchQuantityActionTarget {
  batch: BatchOutput;
  action: BatchQuantityAction;
}

export interface BatchCatalogPermissions {
  canViewItems: boolean;
  canViewManufacturers: boolean;
  canViewSuppliers: boolean;
}

export interface BatchesState {
  batches: BatchOutput[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  search: string;
  itemId: string | undefined;
  supplierId: string | undefined;
  manufacturerId: string | undefined;
  status: BatchStatusType | undefined;
  expiringBefore: string | null;
  expiringAfter: string | null;
  onlyAvailable: boolean;
  includeDeleted: boolean;
  sortBy: BatchSortBy;
  sortOrder: BatchSortOrder;

  itemsList: ItemOutput[];
  manufacturersList: ManufacturerOutput[];
  suppliersList: SupplierOutput[];
  catalogsLoading: {
    items: boolean;
    manufacturers: boolean;
    suppliers: boolean;
  };

  selectedDetail: BatchOutput | null;
  loadingDetail: boolean;

  editingBatch: BatchOutput | null;
  editingExpiredDateBatch: BatchOutput | null;
  isFormModalOpen: boolean;
  statusActionTarget: BatchStatusActionTarget | null;
  quantityActionTarget: BatchQuantityActionTarget | null;
  saving: boolean;
  mutating: boolean;

  loading: boolean;
  error: string | null;

  fetchBatches: (force?: boolean) => Promise<void>;
  loadAuxiliaryCatalogs: (permissions: BatchCatalogPermissions) => Promise<void>;
  reset: () => void;

  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setItemId: (itemId: string | undefined) => void;
  setSupplierId: (supplierId: string | undefined) => void;
  setManufacturerId: (manufacturerId: string | undefined) => void;
  setStatus: (status: BatchStatusType | undefined) => void;
  setExpiringBefore: (date: string | null) => void;
  setExpiringAfter: (date: string | null) => void;
  setOnlyAvailable: (onlyAvailable: boolean) => void;
  setIncludeDeleted: (includeDeleted: boolean) => void;
  setSort: (sortBy: BatchSortBy, sortOrder: BatchSortOrder) => void;
  resetFilters: () => void;

  fetchBatchDetail: (id: string) => Promise<void>;
  clearSelectedDetail: () => void;

  openCreateModal: () => void;
  openEditModal: (batch: BatchOutput) => void;
  closeFormModal: () => void;
  openExpiredDateModal: (batch: BatchOutput) => void;
  closeExpiredDateModal: () => void;
  openStatusActionModal: (batch: BatchOutput, action: BatchStatusAction) => void;
  closeStatusActionModal: () => void;
  openQuantityActionModal: (batch: BatchOutput, action: BatchQuantityAction) => void;
  closeQuantityActionModal: () => void;

  saveBatch: (payload: CreateBatchPayload | UpdateBatchPayload, id?: string) => Promise<void>;
  updateExpiredBatchDate: (id: string, payload: UpdateBatchPayload) => Promise<void>;
  quarantineBatch: (id: string, payload: QuarantineBatchPayload) => Promise<void>;
  releaseBatch: (id: string, payload?: ReleaseBatchPayload) => Promise<void>;
  expireBatch: (id: string, payload?: ExpireBatchPayload) => Promise<void>;
  receiveBatch: (id: string, payload: ReceiveBatchPayload) => Promise<void>;
  adjustBatch: (id: string, payload: AdjustBatchPayload) => Promise<void>;
  deleteBatch: (id: string) => Promise<void>;
  restoreBatch: (id: string) => Promise<void>;
}
