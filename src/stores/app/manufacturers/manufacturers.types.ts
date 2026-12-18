import type {
  CreateManufacturerPayload,
  ManufacturerOutput,
  QueryManufacturerPayload,
  UpdateManufacturerPayload,
} from "../../../types/api.contracts";

export type ManufacturerSortBy = NonNullable<QueryManufacturerPayload["sortBy"]>;
export type ManufacturerSortOrder = NonNullable<QueryManufacturerPayload["sortOrder"]>;

export interface ManufacturersState {
  manufacturers: ManufacturerOutput[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  search: string;
  isActive: boolean | undefined;
  includeDeleted: boolean;
  sortBy: ManufacturerSortBy;
  sortOrder: ManufacturerSortOrder;

  selectedDetail: ManufacturerOutput | null;
  loadingDetail: boolean;

  editingManufacturer: ManufacturerOutput | null;
  isFormModalOpen: boolean;
  saving: boolean;
  mutating: boolean;

  loading: boolean;
  error: string | null;

  fetchManufacturers: (force?: boolean) => Promise<void>;
  reset: () => void;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setIsActive: (isActive: boolean | undefined) => void;
  setIncludeDeleted: (includeDeleted: boolean) => void;
  setSort: (sortBy: ManufacturerSortBy, sortOrder: ManufacturerSortOrder) => void;
  resetFilters: () => void;

  fetchManufacturerDetail: (id: string) => Promise<void>;
  clearSelectedDetail: () => void;

  openCreateModal: () => void;
  openEditModal: (manufacturer: ManufacturerOutput) => void;
  closeFormModal: () => void;

  saveManufacturer: (
    payload: CreateManufacturerPayload | UpdateManufacturerPayload,
    id?: string,
  ) => Promise<void>;
  activateManufacturer: (id: string) => Promise<void>;
  deactivateManufacturer: (id: string) => Promise<void>;
  deleteManufacturer: (id: string) => Promise<void>;
  restoreManufacturer: (id: string) => Promise<void>;
}
