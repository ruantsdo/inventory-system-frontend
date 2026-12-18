import type {
  CreateSupplierPayload,
  QuerySupplierPayload,
  SupplierOutput,
  UpdateSupplierPayload,
} from "../../../types/api.contracts";

export type SupplierSortBy = NonNullable<QuerySupplierPayload["sortBy"]>;
export type SupplierSortOrder = NonNullable<QuerySupplierPayload["sortOrder"]>;

export interface SuppliersState {
  suppliers: SupplierOutput[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  search: string;
  isActive: boolean | undefined;
  includeDeleted: boolean;
  sortBy: SupplierSortBy;
  sortOrder: SupplierSortOrder;

  selectedDetail: SupplierOutput | null;
  loadingDetail: boolean;

  editingSupplier: SupplierOutput | null;
  isFormModalOpen: boolean;
  saving: boolean;
  mutating: boolean;

  loading: boolean;
  error: string | null;

  fetchSuppliers: (force?: boolean) => Promise<void>;
  reset: () => void;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setIsActive: (isActive: boolean | undefined) => void;
  setIncludeDeleted: (includeDeleted: boolean) => void;
  setSort: (sortBy: SupplierSortBy, sortOrder: SupplierSortOrder) => void;
  resetFilters: () => void;

  fetchSupplierDetail: (id: string) => Promise<void>;
  clearSelectedDetail: () => void;

  openCreateModal: () => void;
  openEditModal: (supplier: SupplierOutput) => void;
  closeFormModal: () => void;

  saveSupplier: (
    payload: CreateSupplierPayload | UpdateSupplierPayload,
    id?: string,
  ) => Promise<void>;
  activateSupplier: (id: string) => Promise<void>;
  deactivateSupplier: (id: string) => Promise<void>;
  deleteSupplier: (id: string) => Promise<void>;
  restoreSupplier: (id: string) => Promise<void>;
}
