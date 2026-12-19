import { notifications } from "@mantine/notifications";
import { create } from "zustand";
import * as locationsService from "../../../services/locations";
import type {
  CreateLocationPayload,
  LocationOutput,
  UpdateLocationPayload,
} from "../../../types/api.contracts";
import type { LocationsState } from "./locations.types";

const QUERY_CACHE_TTL_MS = 45000;

interface LocationsCacheEntry {
  data: LocationOutput[];
  total: number;
  totalPages: number;
  fetchedAt: number;
}

const locationsQueryCache = new Map<string, LocationsCacheEntry>();
let inFlightLocationsKey: string | null = null;
let locationsRequestSeq = 0;

function getFreshLocationsCache(requestKey: string): LocationsCacheEntry | null {
  const cached = locationsQueryCache.get(requestKey);
  if (cached && Date.now() - cached.fetchedAt < QUERY_CACHE_TTL_MS) {
    return cached;
  }
  return null;
}

function buildLocationsQuery(state: LocationsState) {
  return {
    page: state.page,
    limit: state.limit,
    search: state.search || undefined,
    facilityId: state.facilityId,
    isActive: state.isActive,
    includeDeleted: state.includeDeleted,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  };
}

function buildLocationsRequestKey(state: LocationsState): string {
  return JSON.stringify(buildLocationsQuery(state));
}

function resolveCachedEntry(requestKey: string, force: boolean): LocationsCacheEntry | null {
  if (force) return null;
  return getFreshLocationsCache(requestKey);
}

const INITIAL_LOCATIONS_STATE = {
  locations: [] as LocationOutput[],
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  search: "",
  facilityId: undefined as string | undefined,
  isActive: undefined as boolean | undefined,
  includeDeleted: false,
  sortBy: "code" as const,
  sortOrder: "asc" as const,
  selectedDetail: null as LocationOutput | null,
  loadingDetail: false,
  editingLocation: null as LocationOutput | null,
  isFormModalOpen: false,
  saving: false,
  mutating: false,
  loading: false,
  error: null as string | null,
};

export const useLocationsStore = create<LocationsState>((set, get) => ({
  ...INITIAL_LOCATIONS_STATE,

  fetchLocations: async (force = false) => {
    const state = get();
    const requestKey = buildLocationsRequestKey(state);
    const cached = resolveCachedEntry(requestKey, force);

    if (cached) {
      set({
        locations: cached.data,
        total: cached.total,
        totalPages: cached.totalPages,
        error: null,
        loading: false,
      });
      return;
    }
    if (!force && inFlightLocationsKey === requestKey) return;

    const seq = ++locationsRequestSeq;
    inFlightLocationsKey = requestKey;
    set({ loading: true, error: null });

    try {
      const result = await locationsService.getLocations(buildLocationsQuery(state));
      if (seq !== locationsRequestSeq) return;
      locationsQueryCache.set(requestKey, {
        data: result.data,
        total: result.total,
        totalPages: result.totalPages,
        fetchedAt: Date.now(),
      });
      set({
        locations: result.data,
        total: result.total,
        totalPages: result.totalPages,
      });
    } catch {
      if (seq !== locationsRequestSeq) return;
      set({ error: "Não foi possível carregar os locais de estoque. Tente novamente." });
    } finally {
      if (seq === locationsRequestSeq) {
        inFlightLocationsKey = null;
        set({ loading: false });
      }
    }
  },

  reset: () => {
    locationsRequestSeq++;
    inFlightLocationsKey = null;
    locationsQueryCache.clear();
    set({ ...INITIAL_LOCATIONS_STATE });
  },

  setPage: (page) => set({ page }),

  setSearch: (search) => set({ search, page: 1 }),

  setFacilityId: (facilityId) => set({ facilityId, page: 1 }),

  setIsActive: (isActive) => set({ isActive, page: 1 }),

  setIncludeDeleted: (includeDeleted) => set({ includeDeleted, page: 1 }),

  setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder, page: 1 }),

  resetFilters: () =>
    set({
      search: "",
      facilityId: undefined,
      isActive: undefined,
      includeDeleted: false,
      sortBy: "code",
      sortOrder: "asc",
      page: 1,
    }),

  fetchLocationDetail: async (id: string) => {
    set({ loadingDetail: true });
    try {
      const result = await locationsService.getLocationById(id);
      set({ selectedDetail: result });
    } catch {
      set({ selectedDetail: null });
    } finally {
      set({ loadingDetail: false });
    }
  },

  clearSelectedDetail: () => set({ selectedDetail: null }),

  openCreateModal: () => set({ isFormModalOpen: true, editingLocation: null }),

  openEditModal: (location) => set({ isFormModalOpen: true, editingLocation: location }),

  closeFormModal: () => set({ isFormModalOpen: false, editingLocation: null }),

  saveLocation: async (payload, id) => {
    set({ saving: true });
    try {
      if (id) {
        const updated = await locationsService.updateLocation(id, payload as UpdateLocationPayload);
        notifications.show({
          title: "Local atualizado",
          message: "Local de estoque atualizado com sucesso.",
          color: "var(--status-success)",
        });
        set((state) => ({
          isFormModalOpen: false,
          editingLocation: null,
          page: 1,
          selectedDetail: state.selectedDetail?.id === id ? updated : state.selectedDetail,
        }));
      } else {
        await locationsService.createLocation(payload as CreateLocationPayload);
        notifications.show({
          title: "Local cadastrado",
          message: "Local de estoque cadastrado com sucesso.",
          color: "var(--status-success)",
        });
        set({ isFormModalOpen: false, editingLocation: null, page: 1 });
      }
      locationsQueryCache.clear();
      await get().fetchLocations(true);
    } finally {
      set({ saving: false });
    }
  },

  activateLocation: async (id: string) => {
    set({ mutating: true });
    try {
      const updated = await locationsService.activateLocation(id);
      notifications.show({
        title: "Local ativado",
        message: "Local de estoque ativado com sucesso.",
        color: "var(--status-success)",
      });
      locationsQueryCache.clear();
      set((state) => ({
        selectedDetail: state.selectedDetail?.id === id ? updated : state.selectedDetail,
      }));
      await get().fetchLocations(true);
    } finally {
      set({ mutating: false });
    }
  },

  deactivateLocation: async (id: string) => {
    set({ mutating: true });
    try {
      const updated = await locationsService.deactivateLocation(id);
      notifications.show({
        title: "Local desativado",
        message: "Local de estoque desativado com sucesso.",
        color: "var(--status-success)",
      });
      locationsQueryCache.clear();
      set((state) => ({
        selectedDetail: state.selectedDetail?.id === id ? updated : state.selectedDetail,
      }));
      await get().fetchLocations(true);
    } finally {
      set({ mutating: false });
    }
  },

  deleteLocation: async (id: string) => {
    set({ mutating: true });
    try {
      await locationsService.deleteLocation(id);
      notifications.show({
        title: "Local removido",
        message: "Local de estoque removido com sucesso.",
        color: "var(--status-success)",
      });
      locationsQueryCache.clear();
      set((state) => ({
        selectedDetail: state.selectedDetail?.id === id ? null : state.selectedDetail,
      }));
      await get().fetchLocations(true);
    } finally {
      set({ mutating: false });
    }
  },

  restoreLocation: async (id: string) => {
    set({ mutating: true });
    try {
      const updated = await locationsService.restoreLocation(id);
      notifications.show({
        title: "Local restaurado",
        message: "Local de estoque restaurado com sucesso.",
        color: "var(--status-success)",
      });
      locationsQueryCache.clear();
      set((state) => ({
        selectedDetail: state.selectedDetail?.id === id ? updated : state.selectedDetail,
      }));
      await get().fetchLocations(true);
    } finally {
      set({ mutating: false });
    }
  },
}));
