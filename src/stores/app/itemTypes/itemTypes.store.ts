import { notifications } from "@mantine/notifications";
import { create } from "zustand";
import * as itemTypesService from "../../../services/itemTypes";
import type {
  CreateItemTypePayload,
  ItemTypeOutput,
  UpdateItemTypePayload,
} from "../../../types/api.contracts";
import { useItemsStore } from "../items";
import type { ItemTypesState } from "./itemTypes.types";

const QUERY_CACHE_TTL_MS = 45000;

interface ItemTypesCacheEntry {
  data: ItemTypeOutput[];
  total: number;
  totalPages: number;
  fetchedAt: number;
}

const itemTypesQueryCache = new Map<string, ItemTypesCacheEntry>();
let inFlightItemTypesKey: string | null = null;
let itemTypesRequestSeq = 0;

const INITIAL_ITEM_TYPES_STATE = {
  itemTypes: [] as ItemTypeOutput[],
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  search: "",
  includeDeleted: false,
  sortBy: "title" as const,
  sortOrder: "asc" as const,
  selectedDetail: null as ItemTypeOutput | null,
  loadingDetail: false,
  editingItemType: null as ItemTypeOutput | null,
  isFormModalOpen: false,
  saving: false,
  mutating: false,
  loading: false,
  error: null as string | null,
};

export const useItemTypesStore = create<ItemTypesState>((set, get) => ({
  ...INITIAL_ITEM_TYPES_STATE,

  fetchItemTypes: async (force = false) => {
    const { page, limit, search, includeDeleted, sortBy, sortOrder } = get();
    const requestKey = JSON.stringify({
      page,
      limit,
      search: search || undefined,
      includeDeleted,
      sortBy,
      sortOrder,
    });

    if (!force) {
      const cached = itemTypesQueryCache.get(requestKey);
      if (cached && Date.now() - cached.fetchedAt < QUERY_CACHE_TTL_MS) {
        set({
          itemTypes: cached.data,
          total: cached.total,
          totalPages: cached.totalPages,
          error: null,
          loading: false,
        });
        return;
      }
      if (inFlightItemTypesKey === requestKey) {
        return;
      }
    }

    const seq = ++itemTypesRequestSeq;
    inFlightItemTypesKey = requestKey;
    set({ loading: true, error: null });

    try {
      const result = await itemTypesService.getItemTypes({
        page,
        limit,
        search: search || undefined,
        includeDeleted,
        sortBy,
        sortOrder,
      });
      if (seq !== itemTypesRequestSeq) return;
      itemTypesQueryCache.set(requestKey, {
        data: result.data,
        total: result.total,
        totalPages: result.totalPages,
        fetchedAt: Date.now(),
      });
      set({
        itemTypes: result.data,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch {
      if (seq !== itemTypesRequestSeq) return;
      set({ error: "Não foi possível carregar os tipos de itens. Tente novamente." });
    } finally {
      if (seq === itemTypesRequestSeq) {
        inFlightItemTypesKey = null;
        set({ loading: false });
      }
    }
  },

  reset: () => {
    itemTypesRequestSeq++;
    inFlightItemTypesKey = null;
    itemTypesQueryCache.clear();
    set({ ...INITIAL_ITEM_TYPES_STATE });
  },

  setPage: (page) => set({ page }),

  setSearch: (search) => set({ search, page: 1 }),

  setIncludeDeleted: (includeDeleted) => set({ includeDeleted, page: 1 }),

  setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, page: 1 }),

  resetFilters: () =>
    set({
      search: "",
      includeDeleted: false,
      sortBy: "title",
      sortOrder: "asc",
      page: 1,
    }),

  fetchItemTypeDetail: async (id: string) => {
    set({ loadingDetail: true });
    try {
      const result = await itemTypesService.getItemTypeById(id);
      set({ selectedDetail: result });
    } catch {
      set({ selectedDetail: null });
    } finally {
      set({ loadingDetail: false });
    }
  },

  clearSelectedDetail: () => set({ selectedDetail: null }),

  openCreateModal: () => set({ isFormModalOpen: true, editingItemType: null }),

  openEditModal: (itemType) => set({ isFormModalOpen: true, editingItemType: itemType }),

  closeFormModal: () => set({ isFormModalOpen: false, editingItemType: null }),

  saveItemType: async (payload, id) => {
    set({ saving: true });
    try {
      if (id) {
        await itemTypesService.updateItemType(id, payload as UpdateItemTypePayload);
        notifications.show({
          title: "Tipo de item atualizado",
          message: "Tipo de item atualizado com sucesso.",
          color: "var(--status-success)",
        });
      } else {
        await itemTypesService.createItemType(payload as CreateItemTypePayload);
        notifications.show({
          title: "Tipo de item cadastrado",
          message: "Tipo de item cadastrado com sucesso.",
          color: "var(--status-success)",
        });
      }
      itemTypesQueryCache.clear();
      useItemsStore.getState().invalidateItemTypesCatalog();
      set({ isFormModalOpen: false, editingItemType: null, page: 1 });
      await get().fetchItemTypes(true);
    } finally {
      set({ saving: false });
    }
  },

  deleteItemType: async (id: string) => {
    set({ mutating: true });
    try {
      await itemTypesService.deleteItemType(id);
      notifications.show({
        title: "Tipo de item removido",
        message: "Tipo de item removido com sucesso.",
        color: "var(--status-success)",
      });
      itemTypesQueryCache.clear();
      useItemsStore.getState().invalidateItemTypesCatalog();
      await get().fetchItemTypes(true);
    } finally {
      set({ mutating: false });
    }
  },

  restoreItemType: async (id: string) => {
    set({ mutating: true });
    try {
      await itemTypesService.restoreItemType(id);
      notifications.show({
        title: "Tipo de item restaurado",
        message: "Tipo de item restaurado com sucesso.",
        color: "var(--status-success)",
      });
      itemTypesQueryCache.clear();
      useItemsStore.getState().invalidateItemTypesCatalog();
      await get().fetchItemTypes(true);
    } finally {
      set({ mutating: false });
    }
  },
}));
