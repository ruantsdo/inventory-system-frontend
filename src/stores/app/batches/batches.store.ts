import { notifications } from "@mantine/notifications";
import { create } from "zustand";
import * as batchesService from "../../../services/batches";
import * as itemsService from "../../../services/items";
import * as manufacturersService from "../../../services/manufacturers";
import * as suppliersService from "../../../services/suppliers";
import type {
  AdjustBatchPayload,
  BatchOutput,
  BatchStatusType,
  CreateBatchPayload,
  ExpireBatchPayload,
  ItemOutput,
  ManufacturerOutput,
  QuarantineBatchPayload,
  QueryAvailableBatchPayload,
  QueryBatchPayload,
  ReceiveBatchPayload,
  ReleaseBatchPayload,
  SupplierOutput,
  UpdateBatchPayload,
} from "../../../types/api.contracts";
import { canEditBatch, canEditExpiredBatchDate } from "../../../utils";
import type {
  BatchCatalogPermissions,
  BatchesState,
  BatchQuantityActionTarget,
  BatchStatusActionTarget,
} from "./batches.types";

const QUERY_CACHE_TTL_MS = 45000;
const CATALOG_CACHE_TTL_MS = 60000;

interface BatchesCacheEntry {
  data: BatchOutput[];
  total: number;
  totalPages: number;
  fetchedAt: number;
}

type CatalogKey = "items" | "manufacturers" | "suppliers";

const batchesQueryCache = new Map<string, BatchesCacheEntry>();
let inFlightBatchesKey: string | null = null;
let batchesRequestSeq = 0;

const catalogsLoadedAt: Record<CatalogKey, number> = {
  items: 0,
  manufacturers: 0,
  suppliers: 0,
};

const inFlightCatalogPromises = new Map<CatalogKey, Promise<void>>();

function getFreshBatchesCache(requestKey: string, force: boolean): BatchesCacheEntry | null {
  if (force) return null;
  const cached = batchesQueryCache.get(requestKey);
  if (cached && Date.now() - cached.fetchedAt < QUERY_CACHE_TTL_MS) {
    return cached;
  }
  return null;
}

function buildAvailableBatchesQuery(state: BatchesState): QueryAvailableBatchPayload {
  return {
    page: state.page,
    limit: state.limit,
    search: state.search || undefined,
    itemId: state.itemId,
    supplierId: state.supplierId,
    manufacturerId: state.manufacturerId,
    status: state.status,
    expiringBefore: state.expiringBefore || undefined,
    expiringAfter: state.expiringAfter || undefined,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  };
}

function buildBatchesQuery(state: BatchesState): QueryBatchPayload {
  return {
    ...buildAvailableBatchesQuery(state),
    includeDeleted: state.includeDeleted,
  };
}

function prepareBatchesRequest(state: BatchesState) {
  const useAvailableRoute = state.onlyAvailable;
  const query = useAvailableRoute ? buildAvailableBatchesQuery(state) : buildBatchesQuery(state);
  const requestKey = JSON.stringify({ route: useAvailableRoute ? "available" : "all", query });
  const execute = () =>
    useAvailableRoute
      ? batchesService.getAvailableBatches(query)
      : batchesService.getBatches(query);
  return { requestKey, execute };
}

function isCatalogFresh(key: CatalogKey): boolean {
  const loadedAt = catalogsLoadedAt[key];
  return loadedAt > 0 && Date.now() - loadedAt < CATALOG_CACHE_TTL_MS;
}

function showSuccess(title: string, message: string) {
  notifications.show({
    title,
    message,
    color: "var(--status-success)",
  });
}

const INITIAL_BATCHES_STATE = {
  batches: [] as BatchOutput[],
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  search: "",
  itemId: undefined as string | undefined,
  supplierId: undefined as string | undefined,
  manufacturerId: undefined as string | undefined,
  status: undefined as BatchStatusType | undefined,
  expiringBefore: null as string | null,
  expiringAfter: null as string | null,
  onlyAvailable: true,
  includeDeleted: false,
  sortBy: "expirationDate" as const,
  sortOrder: "asc" as const,
  itemsList: [] as ItemOutput[],
  manufacturersList: [] as ManufacturerOutput[],
  suppliersList: [] as SupplierOutput[],
  catalogsLoading: {
    items: false,
    manufacturers: false,
    suppliers: false,
  },
  selectedDetail: null as BatchOutput | null,
  loadingDetail: false,
  editingBatch: null as BatchOutput | null,
  editingExpiredDateBatch: null as BatchOutput | null,
  isFormModalOpen: false,
  statusActionTarget: null as BatchStatusActionTarget | null,
  quantityActionTarget: null as BatchQuantityActionTarget | null,
  saving: false,
  mutating: false,
  loading: false,
  error: null as string | null,
};

function clearAllCaches() {
  batchesRequestSeq++;
  inFlightBatchesKey = null;
  batchesQueryCache.clear();
  catalogsLoadedAt.items = 0;
  catalogsLoadedAt.manufacturers = 0;
  catalogsLoadedAt.suppliers = 0;
  inFlightCatalogPromises.clear();
}

export const useBatchesStore = create<BatchesState>((set, get) => {
  const runCatalogLoad = <T>(
    key: CatalogKey,
    listField: "itemsList" | "manufacturersList" | "suppliersList",
    allowed: boolean,
    fetcher: () => Promise<{ data: T[] }>,
  ): Promise<void> | null => {
    if (!allowed || isCatalogFresh(key)) return null;
    const existing = inFlightCatalogPromises.get(key);
    if (existing) return existing;

    set((state) => ({
      catalogsLoading: { ...state.catalogsLoading, [key]: true },
    }));

    const task = fetcher()
      .then((res) => {
        catalogsLoadedAt[key] = Date.now();
        set({ [listField]: res.data } as Partial<BatchesState>);
      })
      .catch(() => {
        return;
      })
      .finally(() => {
        inFlightCatalogPromises.delete(key);
        set((state) => ({
          catalogsLoading: { ...state.catalogsLoading, [key]: false },
        }));
      });

    inFlightCatalogPromises.set(key, task);
    return task;
  };

  const runBatchMutation = async (
    action: () => Promise<BatchOutput>,
    title: string,
    message: string,
    clearTarget: Partial<BatchesState>,
  ) => {
    set({ mutating: true });
    try {
      const updated = await action();
      showSuccess(title, message);
      batchesQueryCache.clear();
      set((state) => ({
        ...clearTarget,
        selectedDetail: state.selectedDetail?.id === updated.id ? updated : state.selectedDetail,
      }));
      await get().fetchBatches(true);
    } finally {
      set({ mutating: false });
    }
  };

  return {
    ...INITIAL_BATCHES_STATE,

    fetchBatches: async (force = false) => {
      const { requestKey, execute } = prepareBatchesRequest(get());
      const cached = getFreshBatchesCache(requestKey, force);

      if (cached) {
        set({
          batches: cached.data,
          total: cached.total,
          totalPages: cached.totalPages,
          error: null,
          loading: false,
        });
        return;
      }
      if (!force && inFlightBatchesKey === requestKey) return;

      const seq = ++batchesRequestSeq;
      inFlightBatchesKey = requestKey;
      set({ loading: true, error: null });

      try {
        const result = await execute();
        if (seq !== batchesRequestSeq) return;
        batchesQueryCache.set(requestKey, {
          data: result.data,
          total: result.total,
          totalPages: result.totalPages,
          fetchedAt: Date.now(),
        });
        set({
          batches: result.data,
          total: result.total,
          totalPages: result.totalPages,
        });
      } catch {
        if (seq !== batchesRequestSeq) return;
        set({ error: "Não foi possível carregar os lotes. Tente novamente." });
      } finally {
        if (seq === batchesRequestSeq) {
          inFlightBatchesKey = null;
          set({ loading: false });
        }
      }
    },

    loadAuxiliaryCatalogs: async (permissions: BatchCatalogPermissions) => {
      const tasks = [
        runCatalogLoad("items", "itemsList", permissions.canViewItems, () =>
          itemsService.getItems({ page: 1, limit: 100, sortBy: "name", sortOrder: "asc" }),
        ),
        runCatalogLoad("manufacturers", "manufacturersList", permissions.canViewManufacturers, () =>
          manufacturersService.getManufacturers({ page: 1, limit: 100 }),
        ),
        runCatalogLoad("suppliers", "suppliersList", permissions.canViewSuppliers, () =>
          suppliersService.getSuppliers({ page: 1, limit: 100 }),
        ),
      ].filter((task): task is Promise<void> => task !== null);

      if (tasks.length > 0) {
        await Promise.all(tasks);
      }
    },

    reset: () => {
      clearAllCaches();
      set({ ...INITIAL_BATCHES_STATE });
    },

    setPage: (page) => set({ page }),
    setSearch: (search) => set({ search, page: 1 }),
    setItemId: (itemId) => set({ itemId, page: 1 }),
    setSupplierId: (supplierId) => set({ supplierId, page: 1 }),
    setManufacturerId: (manufacturerId) => set({ manufacturerId, page: 1 }),
    setStatus: (status) => set({ status, page: 1 }),
    setExpiringBefore: (expiringBefore) => set({ expiringBefore, page: 1 }),
    setExpiringAfter: (expiringAfter) => set({ expiringAfter, page: 1 }),
    setOnlyAvailable: (onlyAvailable) =>
      set((state) => ({
        onlyAvailable,
        includeDeleted: onlyAvailable ? false : state.includeDeleted,
        status:
          onlyAvailable && (state.status === "EXPIRED" || state.status === "CONSUMED")
            ? undefined
            : state.status,
        page: 1,
      })),
    setIncludeDeleted: (includeDeleted) =>
      set((state) => ({
        includeDeleted,
        onlyAvailable: includeDeleted ? false : state.onlyAvailable,
        page: 1,
      })),
    setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, page: 1 }),

    resetFilters: () =>
      set({
        search: "",
        itemId: undefined,
        supplierId: undefined,
        manufacturerId: undefined,
        status: undefined,
        expiringBefore: null,
        expiringAfter: null,
        onlyAvailable: true,
        includeDeleted: false,
        sortBy: "expirationDate",
        sortOrder: "asc",
        page: 1,
      }),

    fetchBatchDetail: async (id: string) => {
      set({ loadingDetail: true });
      try {
        const result = await batchesService.getBatchById(id);
        set({ selectedDetail: result });
      } catch {
        set({ selectedDetail: null });
      } finally {
        set({ loadingDetail: false });
      }
    },

    clearSelectedDetail: () => set({ selectedDetail: null }),
    openCreateModal: () => set({ isFormModalOpen: true, editingBatch: null }),
    openEditModal: (batch) => {
      if (!canEditBatch(batch)) return;
      set({ isFormModalOpen: true, editingBatch: batch });
    },
    closeFormModal: () => set({ isFormModalOpen: false, editingBatch: null }),
    openExpiredDateModal: (batch) => {
      if (!canEditExpiredBatchDate(batch)) return;
      set({ editingExpiredDateBatch: batch });
    },
    closeExpiredDateModal: () => set({ editingExpiredDateBatch: null }),
    openStatusActionModal: (batch, action) => set({ statusActionTarget: { batch, action } }),
    closeStatusActionModal: () => set({ statusActionTarget: null }),
    openQuantityActionModal: (batch, action) => set({ quantityActionTarget: { batch, action } }),
    closeQuantityActionModal: () => set({ quantityActionTarget: null }),

    saveBatch: async (payload, id) => {
      set({ saving: true });
      try {
        if (id) {
          const updated = await batchesService.updateBatch(id, payload as UpdateBatchPayload);
          showSuccess("Lote atualizado", "Lote atualizado com sucesso.");
          set((state) => ({
            isFormModalOpen: false,
            editingBatch: null,
            page: 1,
            selectedDetail: state.selectedDetail?.id === id ? updated : state.selectedDetail,
          }));
        } else {
          await batchesService.createBatch(payload as CreateBatchPayload);
          showSuccess("Lote cadastrado", "Lote cadastrado com sucesso.");
          set({ isFormModalOpen: false, editingBatch: null, page: 1 });
        }
        batchesQueryCache.clear();
        await get().fetchBatches(true);
      } finally {
        set({ saving: false });
      }
    },

    updateExpiredBatchDate: async (id: string, payload: UpdateBatchPayload) => {
      set({ saving: true });
      try {
        const updated = await batchesService.updateBatch(id, payload);
        if (updated.status === "OPEN") {
          showSuccess(
            "Validade atualizada e lote reaberto",
            "A data de validade foi atualizada e o lote retornou para o status aberto.",
          );
        } else {
          showSuccess(
            "Validade atualizada",
            "A data de validade foi atualizada. O lote permanece vencido.",
          );
        }
        batchesQueryCache.clear();
        set((state) => ({
          editingExpiredDateBatch: null,
          selectedDetail: state.selectedDetail?.id === id ? updated : state.selectedDetail,
        }));
        await get().fetchBatches(true);
      } finally {
        set({ saving: false });
      }
    },

    quarantineBatch: async (id: string, payload: QuarantineBatchPayload) =>
      runBatchMutation(
        () => batchesService.quarantineBatch(id, payload),
        "Lote em quarentena",
        "O lote foi colocado em quarentena com sucesso.",
        { statusActionTarget: null },
      ),

    releaseBatch: async (id: string, payload?: ReleaseBatchPayload) =>
      runBatchMutation(
        () => batchesService.releaseBatch(id, payload),
        "Lote liberado",
        "O lote foi liberado para uso com sucesso.",
        { statusActionTarget: null },
      ),

    expireBatch: async (id: string, payload?: ExpireBatchPayload) =>
      runBatchMutation(
        () => batchesService.expireBatch(id, payload),
        "Lote marcado como vencido",
        "O status do lote foi atualizado para vencido.",
        { statusActionTarget: null },
      ),

    receiveBatch: async (id: string, payload: ReceiveBatchPayload) =>
      runBatchMutation(
        async () => {
          try {
            return await batchesService.receiveBatch(id, payload);
          } catch (error) {
            batchesQueryCache.clear();
            void get().fetchBatches(true);
            throw error;
          }
        },
        "Recebimento atualizado",
        "Quantidade recebida do lote atualizada com sucesso.",
        { quantityActionTarget: null },
      ),

    adjustBatch: async (id: string, payload: AdjustBatchPayload) =>
      runBatchMutation(
        () => batchesService.adjustBatch(id, payload),
        "Ajuste registrado",
        "Contagem física do lote ajustada com sucesso.",
        { quantityActionTarget: null },
      ),

    deleteBatch: async (id: string) => {
      set({ mutating: true });
      try {
        await batchesService.deleteBatch(id);
        showSuccess("Lote removido", "Lote removido com sucesso.");
        batchesQueryCache.clear();
        set((state) => ({
          selectedDetail: state.selectedDetail?.id === id ? null : state.selectedDetail,
        }));
        await get().fetchBatches(true);
      } finally {
        set({ mutating: false });
      }
    },

    restoreBatch: async (id: string) =>
      runBatchMutation(
        () => batchesService.restoreBatch(id),
        "Lote restaurado",
        "Lote restaurado com sucesso.",
        {},
      ),
  };
});
