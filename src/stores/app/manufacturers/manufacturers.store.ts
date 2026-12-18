import { notifications } from "@mantine/notifications";
import { create } from "zustand";
import * as manufacturersService from "../../../services/manufacturers";
import type {
  CreateManufacturerPayload,
  ManufacturerOutput,
  UpdateManufacturerPayload,
} from "../../../types/api.contracts";
import { useItemsStore } from "../items";
import type { ManufacturersState } from "./manufacturers.types";

const QUERY_CACHE_TTL_MS = 45000;

interface ManufacturersCacheEntry {
  data: ManufacturerOutput[];
  total: number;
  totalPages: number;
  fetchedAt: number;
}

const manufacturersQueryCache = new Map<string, ManufacturersCacheEntry>();
let inFlightManufacturersKey: string | null = null;
let manufacturersRequestSeq = 0;

const INITIAL_MANUFACTURERS_STATE = {
  manufacturers: [] as ManufacturerOutput[],
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  search: "",
  isActive: undefined as boolean | undefined,
  includeDeleted: false,
  sortBy: "name" as const,
  sortOrder: "asc" as const,
  selectedDetail: null as ManufacturerOutput | null,
  loadingDetail: false,
  editingManufacturer: null as ManufacturerOutput | null,
  isFormModalOpen: false,
  saving: false,
  mutating: false,
  loading: false,
  error: null as string | null,
};

export const useManufacturersStore = create<ManufacturersState>((set, get) => ({
  ...INITIAL_MANUFACTURERS_STATE,

  fetchManufacturers: async (force = false) => {
    const { page, limit, search, isActive, includeDeleted, sortBy, sortOrder } = get();
    const requestKey = JSON.stringify({
      page,
      limit,
      search: search || undefined,
      isActive,
      includeDeleted,
      sortBy,
      sortOrder,
    });

    if (!force) {
      const cached = manufacturersQueryCache.get(requestKey);
      if (cached && Date.now() - cached.fetchedAt < QUERY_CACHE_TTL_MS) {
        set({
          manufacturers: cached.data,
          total: cached.total,
          totalPages: cached.totalPages,
          error: null,
          loading: false,
        });
        return;
      }
      if (inFlightManufacturersKey === requestKey) {
        return;
      }
    }

    const seq = ++manufacturersRequestSeq;
    inFlightManufacturersKey = requestKey;
    set({ loading: true, error: null });

    try {
      const result = await manufacturersService.getManufacturers({
        page,
        limit,
        search: search || undefined,
        isActive,
        includeDeleted,
        sortBy,
        sortOrder,
      });
      if (seq !== manufacturersRequestSeq) return;
      manufacturersQueryCache.set(requestKey, {
        data: result.data,
        total: result.total,
        totalPages: result.totalPages,
        fetchedAt: Date.now(),
      });
      set({
        manufacturers: result.data,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch {
      if (seq !== manufacturersRequestSeq) return;
      set({ error: "Não foi possível carregar os fabricantes. Tente novamente." });
    } finally {
      if (seq === manufacturersRequestSeq) {
        inFlightManufacturersKey = null;
        set({ loading: false });
      }
    }
  },

  reset: () => {
    manufacturersRequestSeq++;
    inFlightManufacturersKey = null;
    manufacturersQueryCache.clear();
    set({ ...INITIAL_MANUFACTURERS_STATE });
  },

  setPage: (page) => set({ page }),

  setSearch: (search) => set({ search, page: 1 }),

  setIsActive: (isActive) => set({ isActive, page: 1 }),

  setIncludeDeleted: (includeDeleted) => set({ includeDeleted, page: 1 }),

  setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, page: 1 }),

  resetFilters: () =>
    set({
      search: "",
      isActive: undefined,
      includeDeleted: false,
      sortBy: "name",
      sortOrder: "asc",
      page: 1,
    }),

  fetchManufacturerDetail: async (id: string) => {
    set({ loadingDetail: true });
    try {
      const result = await manufacturersService.getManufacturerById(id);
      set({ selectedDetail: result });
    } catch {
      set({ selectedDetail: null });
    } finally {
      set({ loadingDetail: false });
    }
  },

  clearSelectedDetail: () => set({ selectedDetail: null }),

  openCreateModal: () => set({ isFormModalOpen: true, editingManufacturer: null }),

  openEditModal: (manufacturer) =>
    set({ isFormModalOpen: true, editingManufacturer: manufacturer }),

  closeFormModal: () => set({ isFormModalOpen: false, editingManufacturer: null }),

  saveManufacturer: async (payload, id) => {
    set({ saving: true });
    try {
      if (id) {
        await manufacturersService.updateManufacturer(id, payload as UpdateManufacturerPayload);
        notifications.show({
          title: "Fabricante atualizado",
          message: "Fabricante atualizado com sucesso.",
          color: "var(--status-success)",
        });
      } else {
        await manufacturersService.createManufacturer(payload as CreateManufacturerPayload);
        notifications.show({
          title: "Fabricante cadastrado",
          message: "Fabricante cadastrado com sucesso.",
          color: "var(--status-success)",
        });
      }
      manufacturersQueryCache.clear();
      useItemsStore.getState().invalidateManufacturersCatalog();
      set({ isFormModalOpen: false, editingManufacturer: null, page: 1 });
      await get().fetchManufacturers(true);
    } finally {
      set({ saving: false });
    }
  },

  activateManufacturer: async (id: string) => {
    set({ mutating: true });
    try {
      await manufacturersService.activateManufacturer(id);
      notifications.show({
        title: "Fabricante ativado",
        message: "Fabricante ativado com sucesso.",
        color: "var(--status-success)",
      });
      manufacturersQueryCache.clear();
      useItemsStore.getState().invalidateManufacturersCatalog();
      await get().fetchManufacturers(true);
    } finally {
      set({ mutating: false });
    }
  },

  deactivateManufacturer: async (id: string) => {
    set({ mutating: true });
    try {
      await manufacturersService.deactivateManufacturer(id);
      notifications.show({
        title: "Fabricante desativado",
        message: "Fabricante desativado com sucesso.",
        color: "var(--status-success)",
      });
      manufacturersQueryCache.clear();
      useItemsStore.getState().invalidateManufacturersCatalog();
      await get().fetchManufacturers(true);
    } finally {
      set({ mutating: false });
    }
  },

  deleteManufacturer: async (id: string) => {
    set({ mutating: true });
    try {
      await manufacturersService.deleteManufacturer(id);
      notifications.show({
        title: "Fabricante removido",
        message: "Fabricante removido com sucesso.",
        color: "var(--status-success)",
      });
      manufacturersQueryCache.clear();
      useItemsStore.getState().invalidateManufacturersCatalog();
      await get().fetchManufacturers(true);
    } finally {
      set({ mutating: false });
    }
  },

  restoreManufacturer: async (id: string) => {
    set({ mutating: true });
    try {
      await manufacturersService.restoreManufacturer(id);
      notifications.show({
        title: "Fabricante restaurado",
        message: "Fabricante restaurado com sucesso.",
        color: "var(--status-success)",
      });
      manufacturersQueryCache.clear();
      useItemsStore.getState().invalidateManufacturersCatalog();
      await get().fetchManufacturers(true);
    } finally {
      set({ mutating: false });
    }
  },
}));
