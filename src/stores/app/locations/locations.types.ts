import type {
  CreateLocationPayload,
  LocationOutput,
  QueryLocationPayload,
  UpdateLocationPayload,
} from "../../../types/api.contracts";

export type LocationSortBy = NonNullable<QueryLocationPayload["sortBy"]>;
export type LocationSortOrder = NonNullable<QueryLocationPayload["sortOrder"]>;

export interface LocationsState {
  locations: LocationOutput[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  search: string;
  facilityId: string | undefined;
  isActive: boolean | undefined;
  includeDeleted: boolean;
  sortBy: LocationSortBy;
  sortOrder: LocationSortOrder;

  selectedDetail: LocationOutput | null;
  loadingDetail: boolean;

  editingLocation: LocationOutput | null;
  isFormModalOpen: boolean;
  saving: boolean;
  mutating: boolean;

  loading: boolean;
  error: string | null;

  fetchLocations: (force?: boolean) => Promise<void>;
  reset: () => void;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setFacilityId: (facilityId: string | undefined) => void;
  setIsActive: (isActive: boolean | undefined) => void;
  setIncludeDeleted: (includeDeleted: boolean) => void;
  setSort: (sortBy: LocationSortBy, sortOrder: LocationSortOrder) => void;
  resetFilters: () => void;

  fetchLocationDetail: (id: string) => Promise<void>;
  clearSelectedDetail: () => void;

  openCreateModal: () => void;
  openEditModal: (location: LocationOutput) => void;
  closeFormModal: () => void;

  saveLocation: (
    payload: CreateLocationPayload | UpdateLocationPayload,
    id?: string,
  ) => Promise<void>;
  activateLocation: (id: string) => Promise<void>;
  deactivateLocation: (id: string) => Promise<void>;
  deleteLocation: (id: string) => Promise<void>;
  restoreLocation: (id: string) => Promise<void>;
}
