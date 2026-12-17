import { notifications } from "@mantine/notifications";
import { create } from "zustand";
import * as suppliersService from "../../../services/suppliers";
import type {
  CreateSupplierPayload,
  SupplierOutput,
  UpdateSupplierPayload,
} from "../../../types/api.contracts";
import { useItemsStore } from "../items";
import type { SuppliersState } from "./suppliers.types";

const QUERY_CACHE_TTL_MS = 45000;

interface SuppliersCacheEntry {
  data: SupplierOutput[];
  total: number;
  totalPages: number;
  fetchedAt: number;
}

const suppliersQueryCache = new Map<string, SuppliersCacheEntry>();
let inFlightSuppliersKey: string | null = null;
let suppliersRequestSeq = 0;

const INITIAL_SUPPLIERS_STATE = {
  suppliers: [] as SupplierOutput[],
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  search: "",
  isActive: undefined as boolean | undefined,
  includeDeleted: false,
  sortBy: "name" as const,
  sortOrder: "asc" as const,
  selectedDetail: null as SupplierOutput | null,
  loadingDetail: false,
  editingSupplier: null as SupplierOutput | null,
  isFormModalOpen: false,
  saving: false,
  mutating: false,
  loading: false,
  error: null as string | null,
};

export const useSuppliersStore = create<SuppliersState>((set, get) => ({
  ...INITIAL_SUPPLIERS_STATE,

  fetchSuppliers: async (force = false) => {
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
      const cached = suppliersQueryCache.get(requestKey);
      if (cached && Date.now() - cached.fetchedAt < QUERY_CACHE_TTL_MS) {
        set({
          suppliers: cached.data,
          total: cached.total,
          totalPages: cached.totalPages,
          error: null,
          loading: false,
        });
        return;
      }
      if (inFlightSuppliersKey === requestKey) {
        return;
      }
    }

    const seq = ++suppliersRequestSeq;
    inFlightSuppliersKey = requestKey;
    set({ loading: true, error: null });

    try {
      const result = await suppliersService.getSuppliers({
        page,
        limit,
        search: search || undefined,
        isActive,
        includeDeleted,
        sortBy,
        sortOrder,
      });
      if (seq !== suppliersRequestSeq) return;
      suppliersQueryCache.set(requestKey, {
        data: result.data,
        total: result.total,
        totalPages: result.totalPages,
        fetchedAt: Date.now(),
      });
      set({
        suppliers: result.data,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch {
      if (seq !== suppliersRequestSeq) return;
      set({ error: "Não foi possível carregar os fornecedores. Tente novamente." });
    } finally {
      if (seq === suppliersRequestSeq) {
        inFlightSuppliersKey = null;
        set({ loading: false });
      }
    }
  },

  reset: () => {
    suppliersRequestSeq++;
    inFlightSuppliersKey = null;
    suppliersQueryCache.clear();
    set({ ...INITIAL_SUPPLIERS_STATE });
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

  fetchSupplierDetail: async (id: string) => {
    set({ loadingDetail: true });
    try {
      const result = await suppliersService.getSupplierById(id);
      set({ selectedDetail: result });
    } catch {
      set({ selectedDetail: null });
    } finally {
      set({ loadingDetail: false });
    }
  },

  clearSelectedDetail: () => set({ selectedDetail: null }),

  openCreateModal: () => set({ isFormModalOpen: true, editingSupplier: null }),

  openEditModal: (supplier) => set({ isFormModalOpen: true, editingSupplier: supplier }),

  closeFormModal: () => set({ isFormModalOpen: false, editingSupplier: null }),

  saveSupplier: async (payload, id) => {
    set({ saving: true });
    try {
      if (id) {
        await suppliersService.updateSupplier(id, payload as UpdateSupplierPayload);
        notifications.show({
          title: "Fornecedor atualizado",
          message: "Fornecedor atualizado com sucesso.",
          color: "var(--status-success)",
        });
      } else {
        await suppliersService.createSupplier(payload as CreateSupplierPayload);
        notifications.show({
          title: "Fornecedor cadastrado",
          message: "Fornecedor cadastrado com sucesso.",
          color: "var(--status-success)",
        });
      }
      suppliersQueryCache.clear();
      useItemsStore.getState().invalidateSuppliersCatalog();
      set({ isFormModalOpen: false, editingSupplier: null, page: 1 });
      await get().fetchSuppliers(true);
    } finally {
      set({ saving: false });
    }
  },

  activateSupplier: async (id: string) => {
    set({ mutating: true });
    try {
      await suppliersService.activateSupplier(id);
      notifications.show({
        title: "Fornecedor ativado",
        message: "Fornecedor ativado com sucesso.",
        color: "var(--status-success)",
      });
      suppliersQueryCache.clear();
      useItemsStore.getState().invalidateSuppliersCatalog();
      await get().fetchSuppliers(true);
    } finally {
      set({ mutating: false });
    }
  },

  deactivateSupplier: async (id: string) => {
    set({ mutating: true });
    try {
      await suppliersService.deactivateSupplier(id);
      notifications.show({
        title: "Fornecedor desativado",
        message: "Fornecedor desativado com sucesso.",
        color: "var(--status-success)",
      });
      suppliersQueryCache.clear();
      useItemsStore.getState().invalidateSuppliersCatalog();
      await get().fetchSuppliers(true);
    } finally {
      set({ mutating: false });
    }
  },

  deleteSupplier: async (id: string) => {
    set({ mutating: true });
    try {
      await suppliersService.deleteSupplier(id);
      notifications.show({
        title: "Fornecedor removido",
        message: "Fornecedor removido com sucesso.",
        color: "var(--status-success)",
      });
      suppliersQueryCache.clear();
      useItemsStore.getState().invalidateSuppliersCatalog();
      await get().fetchSuppliers(true);
    } finally {
      set({ mutating: false });
    }
  },

  restoreSupplier: async (id: string) => {
    set({ mutating: true });
    try {
      await suppliersService.restoreSupplier(id);
      notifications.show({
        title: "Fornecedor restaurado",
        message: "Fornecedor restaurado com sucesso.",
        color: "var(--status-success)",
      });
      suppliersQueryCache.clear();
      useItemsStore.getState().invalidateSuppliersCatalog();
      await get().fetchSuppliers(true);
    } finally {
      set({ mutating: false });
    }
  },
}));
