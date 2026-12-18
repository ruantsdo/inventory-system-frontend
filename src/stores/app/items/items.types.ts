import type {
  AttributesSchema,
  CreateItemPayload,
  ItemOutput,
  ItemTypeOutput,
  ManufacturerOutput,
  QueryItemPayload,
  SupplierOutput,
  UpdateItemAttributesPayload,
  UpdateItemPayload,
} from "../../../types/api.contracts";

export type ItemSortBy = NonNullable<QueryItemPayload["sortBy"]>;
export type ItemSortOrder = NonNullable<QueryItemPayload["sortOrder"]>;

export interface AuxiliaryCatalogFlags {
  itemTypes: boolean;
  manufacturers: boolean;
  suppliers: boolean;
}

export interface AuxiliaryCatalogPermissions {
  canViewItemTypes: boolean;
  canViewManufacturers: boolean;
  canViewSuppliers: boolean;
}

export interface ItemsState {
  items: ItemOutput[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  search: string;
  itemTypeId: string | undefined;
  manufacturerId: string | undefined;
  supplierId: string | undefined;
  isActive: boolean | undefined;
  includeDeleted: boolean;
  sortBy: ItemSortBy;
  sortOrder: ItemSortOrder;

  itemTypesList: ItemTypeOutput[];
  manufacturersList: ManufacturerOutput[];
  suppliersList: SupplierOutput[];
  itemTypeSchemasCache: Record<string, AttributesSchema | null>;
  catalogsLoaded: AuxiliaryCatalogFlags;
  catalogsLoading: AuxiliaryCatalogFlags;

  selectedDetail: ItemOutput | null;
  loadingDetail: boolean;

  editingItem: ItemOutput | null;
  isFormModalOpen: boolean;
  attributesTarget: ItemOutput | null;
  saving: boolean;
  savingAttributes: boolean;
  mutating: boolean;

  loading: boolean;
  error: string | null;

  fetchItems: (force?: boolean) => Promise<void>;
  loadAuxiliaryCatalogs: (perms: AuxiliaryCatalogPermissions) => Promise<void>;
  resolveItemTypeSchema: (itemTypeId: string) => Promise<AttributesSchema | null>;
  invalidateItemTypesCatalog: () => void;
  invalidateManufacturersCatalog: () => void;
  invalidateSuppliersCatalog: () => void;
  reset: () => void;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setItemTypeId: (itemTypeId: string | undefined) => void;
  setManufacturerId: (manufacturerId: string | undefined) => void;
  setSupplierId: (supplierId: string | undefined) => void;
  setIsActive: (isActive: boolean | undefined) => void;
  setIncludeDeleted: (includeDeleted: boolean) => void;
  setSort: (sortBy: ItemSortBy, sortOrder: ItemSortOrder) => void;
  resetFilters: () => void;

  fetchItemDetail: (id: string) => Promise<void>;
  clearSelectedDetail: () => void;

  openCreateModal: () => void;
  openEditModal: (item: ItemOutput) => void;
  closeFormModal: () => void;

  openAttributesModal: (item: ItemOutput) => void;
  closeAttributesModal: () => void;

  saveItem: (payload: CreateItemPayload | UpdateItemPayload, id?: string) => Promise<void>;
  saveItemAttributes: (id: string, payload: UpdateItemAttributesPayload) => Promise<void>;
  activateItem: (id: string) => Promise<void>;
  deactivateItem: (id: string) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  restoreItem: (id: string) => Promise<void>;
}
