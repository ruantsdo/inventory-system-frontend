import type {
  CreateItemTypePayload,
  ItemTypeOutput,
  QueryItemTypePayload,
  UpdateItemTypePayload,
} from "../../../types/api.contracts";

export type ItemTypeSortBy = NonNullable<QueryItemTypePayload["sortBy"]>;
export type SortOrder = NonNullable<QueryItemTypePayload["sortOrder"]>;

export interface ItemTypesState {
  itemTypes: ItemTypeOutput[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  search: string;
  includeDeleted: boolean;
  sortBy: ItemTypeSortBy;
  sortOrder: SortOrder;

  selectedDetail: ItemTypeOutput | null;
  loadingDetail: boolean;

  editingItemType: ItemTypeOutput | null;
  isFormModalOpen: boolean;
  saving: boolean;
  mutating: boolean;

  loading: boolean;
  error: string | null;

  fetchItemTypes: (force?: boolean) => Promise<void>;
  reset: () => void;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setIncludeDeleted: (includeDeleted: boolean) => void;
  setSort: (sortBy: ItemTypeSortBy, sortOrder: SortOrder) => void;
  resetFilters: () => void;

  fetchItemTypeDetail: (id: string) => Promise<void>;
  clearSelectedDetail: () => void;

  openCreateModal: () => void;
  openEditModal: (itemType: ItemTypeOutput) => void;
  closeFormModal: () => void;

  saveItemType: (
    payload: CreateItemTypePayload | UpdateItemTypePayload,
    id?: string,
  ) => Promise<void>;
  deleteItemType: (id: string) => Promise<void>;
  restoreItemType: (id: string) => Promise<void>;
}
