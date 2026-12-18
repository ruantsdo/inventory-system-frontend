import { notifications } from "@mantine/notifications";
import { create } from "zustand";
import * as itemsService from "../../../services/items";
import * as itemTypesService from "../../../services/itemTypes";
import * as manufacturersService from "../../../services/manufacturers";
import * as suppliersService from "../../../services/suppliers";
import type {
  AttributesSchema,
  CreateItemPayload,
  ItemOutput,
  UpdateItemAttributesPayload,
  UpdateItemPayload,
} from "../../../types/api.contracts";
import type { AuxiliaryCatalogFlags, AuxiliaryCatalogPermissions, ItemsState } from "./items.types";

const QUERY_CACHE_TTL_MS = 45000;

interface ItemsCacheEntry {
  data: ItemOutput[];
  total: number;
  totalPages: number;
  fetchedAt: number;
}

const itemsQueryCache = new Map<string, ItemsCacheEntry>();
const inFlightSchemaPromises = new Map<string, Promise<AttributesSchema | null>>();
let inFlightItemsKey: string | null = null;
let itemsRequestSeq = 0;

const INITIAL_FLAGS: AuxiliaryCatalogFlags = {
  itemTypes: false,
  manufacturers: false,
  suppliers: false,
};

const INITIAL_ITEMS_STATE = {
  items: [] as ItemOutput[],
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  search: "",
  itemTypeId: undefined as string | undefined,
  manufacturerId: undefined as string | undefined,
  supplierId: undefined as string | undefined,
  isActive: undefined as boolean | undefined,
  includeDeleted: false,
  sortBy: "name" as const,
  sortOrder: "asc" as const,
  itemTypesList: [],
  manufacturersList: [],
  suppliersList: [],
  itemTypeSchemasCache: {} as Record<string, AttributesSchema | null>,
  catalogsLoaded: { ...INITIAL_FLAGS },
  catalogsLoading: { ...INITIAL_FLAGS },
  selectedDetail: null as ItemOutput | null,
  loadingDetail: false,
  editingItem: null as ItemOutput | null,
  isFormModalOpen: false,
  attributesTarget: null as ItemOutput | null,
  saving: false,
  savingAttributes: false,
  mutating: false,
  loading: false,
  error: null as string | null,
};

export const useItemsStore = create<ItemsState>((set, get) => ({
  ...INITIAL_ITEMS_STATE,

  fetchItems: async (force = false) => {
    const {
      page,
      limit,
      search,
      itemTypeId,
      manufacturerId,
      supplierId,
      isActive,
      includeDeleted,
      sortBy,
      sortOrder,
    } = get();
    const requestKey = JSON.stringify({
      page,
      limit,
      search: search || undefined,
      itemTypeId,
      manufacturerId,
      supplierId,
      isActive,
      includeDeleted,
      sortBy,
      sortOrder,
    });

    if (!force) {
      const cached = itemsQueryCache.get(requestKey);
      if (cached && Date.now() - cached.fetchedAt < QUERY_CACHE_TTL_MS) {
        set({
          items: cached.data,
          total: cached.total,
          totalPages: cached.totalPages,
          error: null,
          loading: false,
        });
        return;
      }
      if (inFlightItemsKey === requestKey) {
        return;
      }
    }

    const seq = ++itemsRequestSeq;
    inFlightItemsKey = requestKey;
    set({ loading: true, error: null });

    try {
      const result = await itemsService.getItems({
        page,
        limit,
        search: search || undefined,
        itemTypeId,
        manufacturerId,
        supplierId,
        isActive,
        includeDeleted,
        sortBy,
        sortOrder,
      });
      if (seq !== itemsRequestSeq) return;
      itemsQueryCache.set(requestKey, {
        data: result.data,
        total: result.total,
        totalPages: result.totalPages,
        fetchedAt: Date.now(),
      });
      set({
        items: result.data,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch {
      if (seq !== itemsRequestSeq) return;
      set({ error: "Não foi possível carregar os itens. Tente novamente." });
    } finally {
      if (seq === itemsRequestSeq) {
        inFlightItemsKey = null;
        set({ loading: false });
      }
    }
  },

  loadAuxiliaryCatalogs: async ({
    canViewItemTypes,
    canViewManufacturers,
    canViewSuppliers,
  }: AuxiliaryCatalogPermissions) => {
    const { catalogsLoaded, catalogsLoading } = get();

    const loadCatalogEntry = <T>(
      key: keyof AuxiliaryCatalogFlags,
      listKey: "itemTypesList" | "manufacturersList" | "suppliersList",
      permitted: boolean,
      fetcher: () => Promise<{ data: T[] }>,
    ): Promise<void> | null => {
      if (!permitted || catalogsLoaded[key] || catalogsLoading[key]) {
        return null;
      }
      set((state) => ({
        catalogsLoading: { ...state.catalogsLoading, [key]: true },
      }));
      return fetcher()
        .then((res) => {
          set((state) => ({
            [listKey]: res.data,
            catalogsLoaded: { ...state.catalogsLoaded, [key]: true },
          }));
        })
        .catch(() => {
          set((state) => ({
            [listKey]: [],
            catalogsLoaded: { ...state.catalogsLoaded, [key]: false },
          }));
        })
        .finally(() => {
          set((state) => ({
            catalogsLoading: { ...state.catalogsLoading, [key]: false },
          }));
        });
    };

    const tasks = [
      loadCatalogEntry("itemTypes", "itemTypesList", canViewItemTypes, () =>
        itemTypesService.getItemTypes({ page: 1, limit: 100, sortBy: "title", sortOrder: "asc" }),
      ),
      loadCatalogEntry("manufacturers", "manufacturersList", canViewManufacturers, () =>
        manufacturersService.getManufacturers({ page: 1, limit: 100 }),
      ),
      loadCatalogEntry("suppliers", "suppliersList", canViewSuppliers, () =>
        suppliersService.getSuppliers({ page: 1, limit: 100 }),
      ),
    ].filter((task): task is Promise<void> => task !== null);

    if (tasks.length > 0) {
      await Promise.all(tasks);
    }
  },

  resolveItemTypeSchema: async (itemTypeId: string) => {
    if (!itemTypeId) return null;
    const { itemTypesList, itemTypeSchemasCache } = get();
    const fromList = itemTypesList.find((t) => t.id === itemTypeId);
    if (fromList) {
      return fromList.attributesSchema;
    }
    if (Object.hasOwn(itemTypeSchemasCache, itemTypeId)) {
      return itemTypeSchemasCache[itemTypeId] ?? null;
    }
    const existingPromise = inFlightSchemaPromises.get(itemTypeId);
    if (existingPromise) {
      return existingPromise;
    }

    const request = itemTypesService
      .getItemTypeById(itemTypeId)
      .then((itemType) => {
        set((state) => ({
          itemTypeSchemasCache: {
            ...state.itemTypeSchemasCache,
            [itemTypeId]: itemType.attributesSchema,
          },
        }));
        return itemType.attributesSchema;
      })
      .catch(() => {
        set((state) => ({
          itemTypeSchemasCache: {
            ...state.itemTypeSchemasCache,
            [itemTypeId]: null,
          },
        }));
        return null;
      })
      .finally(() => {
        inFlightSchemaPromises.delete(itemTypeId);
      });

    inFlightSchemaPromises.set(itemTypeId, request);
    return request;
  },

  invalidateItemTypesCatalog: () => {
    inFlightSchemaPromises.clear();
    set((state) => ({
      catalogsLoaded: { ...state.catalogsLoaded, itemTypes: false },
      itemTypeSchemasCache: {},
    }));
  },

  invalidateManufacturersCatalog: () =>
    set((state) => ({
      catalogsLoaded: { ...state.catalogsLoaded, manufacturers: false },
    })),

  invalidateSuppliersCatalog: () =>
    set((state) => ({
      catalogsLoaded: { ...state.catalogsLoaded, suppliers: false },
    })),

  reset: () => {
    itemsRequestSeq++;
    inFlightItemsKey = null;
    itemsQueryCache.clear();
    inFlightSchemaPromises.clear();
    set({
      ...INITIAL_ITEMS_STATE,
      catalogsLoaded: { ...INITIAL_FLAGS },
      catalogsLoading: { ...INITIAL_FLAGS },
    });
  },

  setPage: (page) => set({ page }),

  setSearch: (search) => set({ search, page: 1 }),

  setItemTypeId: (itemTypeId) => set({ itemTypeId, page: 1 }),

  setManufacturerId: (manufacturerId) => set({ manufacturerId, page: 1 }),

  setSupplierId: (supplierId) => set({ supplierId, page: 1 }),

  setIsActive: (isActive) => set({ isActive, page: 1 }),

  setIncludeDeleted: (includeDeleted) => set({ includeDeleted, page: 1 }),

  setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, page: 1 }),

  resetFilters: () =>
    set({
      search: "",
      itemTypeId: undefined,
      manufacturerId: undefined,
      supplierId: undefined,
      isActive: undefined,
      includeDeleted: false,
      sortBy: "name",
      sortOrder: "asc",
      page: 1,
    }),

  fetchItemDetail: async (id: string) => {
    set({ loadingDetail: true });
    try {
      const result = await itemsService.getItemById(id);
      set({ selectedDetail: result });
    } catch {
      set({ selectedDetail: null });
    } finally {
      set({ loadingDetail: false });
    }
  },

  clearSelectedDetail: () => set({ selectedDetail: null }),

  openCreateModal: () => set({ isFormModalOpen: true, editingItem: null }),

  openEditModal: (item) => set({ isFormModalOpen: true, editingItem: item }),

  closeFormModal: () => set({ isFormModalOpen: false, editingItem: null }),

  openAttributesModal: (item) => set({ attributesTarget: item }),

  closeAttributesModal: () => set({ attributesTarget: null }),

  saveItem: async (payload, id) => {
    set({ saving: true });
    try {
      if (id) {
        await itemsService.updateItem(id, payload as UpdateItemPayload);
        notifications.show({
          title: "Item atualizado",
          message: "Item atualizado com sucesso.",
          color: "var(--status-success)",
        });
      } else {
        await itemsService.createItem(payload as CreateItemPayload);
        notifications.show({
          title: "Item cadastrado",
          message: "Item cadastrado com sucesso.",
          color: "var(--status-success)",
        });
      }
      itemsQueryCache.clear();
      set({ isFormModalOpen: false, editingItem: null, page: 1 });
      await get().fetchItems(true);
    } finally {
      set({ saving: false });
    }
  },

  saveItemAttributes: async (id: string, payload: UpdateItemAttributesPayload) => {
    set({ savingAttributes: true });
    try {
      await itemsService.updateItemAttributes(id, payload);
      notifications.show({
        title: "Atributos atualizados",
        message: "Atributos do item atualizados com sucesso.",
        color: "var(--status-success)",
      });
      itemsQueryCache.clear();
      set({ attributesTarget: null });
      await get().fetchItems(true);
    } finally {
      set({ savingAttributes: false });
    }
  },

  activateItem: async (id: string) => {
    set({ mutating: true });
    try {
      await itemsService.activateItem(id);
      notifications.show({
        title: "Item ativado",
        message: "Item ativado com sucesso.",
        color: "var(--status-success)",
      });
      itemsQueryCache.clear();
      await get().fetchItems(true);
    } finally {
      set({ mutating: false });
    }
  },

  deactivateItem: async (id: string) => {
    set({ mutating: true });
    try {
      await itemsService.deactivateItem(id);
      notifications.show({
        title: "Item desativado",
        message: "Item desativado com sucesso.",
        color: "var(--status-success)",
      });
      itemsQueryCache.clear();
      await get().fetchItems(true);
    } finally {
      set({ mutating: false });
    }
  },

  deleteItem: async (id: string) => {
    set({ mutating: true });
    try {
      await itemsService.deleteItem(id);
      notifications.show({
        title: "Item removido",
        message: "Item removido com sucesso.",
        color: "var(--status-success)",
      });
      itemsQueryCache.clear();
      await get().fetchItems(true);
    } finally {
      set({ mutating: false });
    }
  },

  restoreItem: async (id: string) => {
    set({ mutating: true });
    try {
      await itemsService.restoreItem(id);
      notifications.show({
        title: "Item restaurado",
        message: "Item restaurado com sucesso.",
        color: "var(--status-success)",
      });
      itemsQueryCache.clear();
      await get().fetchItems(true);
    } finally {
      set({ mutating: false });
    }
  },
}));
