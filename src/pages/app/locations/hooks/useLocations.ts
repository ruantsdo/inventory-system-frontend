import { useCallback, useEffect, useMemo, useState } from "react";
import { getAllFacilitiesForSession } from "../../../../services/facilities";
import { useLocationsStore } from "../../../../stores/app/locations";
import { useAuthStore } from "../../../../stores/auth";
import type { FacilityForSession } from "../../../../types/api.contracts";
import { hasPermission } from "../../../../utils/permissions.utils";

export function useLocations() {
  const {
    locations,
    total,
    page,
    limit,
    totalPages,
    search,
    facilityId,
    isActive,
    includeDeleted,
    sortBy,
    sortOrder,
    selectedDetail,
    loadingDetail,
    editingLocation,
    isFormModalOpen,
    saving,
    mutating,
    loading,
    error,
    fetchLocations,
    setPage,
    setSearch,
    setFacilityId,
    setIsActive,
    setIncludeDeleted,
    setSort,
    resetFilters,
    fetchLocationDetail,
    clearSelectedDetail,
    openCreateModal,
    openEditModal,
    closeFormModal,
    saveLocation,
    activateLocation,
    deactivateLocation,
    deleteLocation,
    restoreLocation,
  } = useLocationsStore();

  const currentSession = useAuthStore((state) => state.currentSession);
  const [fallbackFacilities, setFallbackFacilities] = useState<FacilityForSession[]>([]);

  const canCreate = hasPermission(currentSession, "locations.create");
  const canUpdate = hasPermission(currentSession, "locations.update");
  const canActivate = hasPermission(currentSession, "locations.activate");
  const canDeactivate = hasPermission(currentSession, "locations.deactivate");
  const canDelete = hasPermission(currentSession, "locations.delete");
  const canRestore = hasPermission(currentSession, "locations.restore");

  const activeFacilityId = currentSession?.activeContext?.facilityId ?? null;
  const activeFacilityName = currentSession?.activeContext?.facilityName ?? null;
  const isGlobalContext = !activeFacilityId || activeFacilityId === "ALL";

  const sessionFacilities = useMemo(
    () => (currentSession?.facilities ?? []).filter((f) => f.id !== "ALL"),
    [currentSession?.facilities],
  );

  useEffect(() => {
    if (!isGlobalContext || sessionFacilities.length > 0) return;
    let active = true;
    getAllFacilitiesForSession()
      .then((list) => {
        if (!active) return;
        setFallbackFacilities(list.filter((f) => f.id !== "ALL"));
      })
      .catch(() => {
        if (!active) return;
        setFallbackFacilities([]);
      });
    return () => {
      active = false;
    };
  }, [isGlobalContext, sessionFacilities.length]);

  const facilityOptions = useMemo(() => {
    const source = sessionFacilities.length > 0 ? sessionFacilities : fallbackFacilities;
    return source.map((f) => ({ value: f.id, label: f.name }));
  }, [sessionFacilities, fallbackFacilities]);

  useEffect(() => {
    void [activeFacilityId, page, search, facilityId, isActive, includeDeleted, sortBy, sortOrder];
    fetchLocations();
  }, [
    fetchLocations,
    activeFacilityId,
    page,
    search,
    facilityId,
    isActive,
    includeDeleted,
    sortBy,
    sortOrder,
  ]);

  const handlePageChange = useCallback((newPage: number) => setPage(newPage), [setPage]);

  const handleSearchChange = useCallback((value: string) => setSearch(value), [setSearch]);

  const handleFacilityFilterChange = useCallback(
    (value: string | null) => setFacilityId(value || undefined),
    [setFacilityId],
  );

  const handleIsActiveFilterChange = useCallback(
    (value: string | null) => {
      if (value === "true") setIsActive(true);
      else if (value === "false") setIsActive(false);
      else setIsActive(undefined);
    },
    [setIsActive],
  );

  const handleIncludeDeletedChange = useCallback(
    (checked: boolean) => setIncludeDeleted(checked),
    [setIncludeDeleted],
  );

  const handleViewDetail = useCallback(
    (id: string) => fetchLocationDetail(id),
    [fetchLocationDetail],
  );

  const refetch = useCallback(() => fetchLocations(true), [fetchLocations]);

  return {
    locations,
    total,
    page,
    limit,
    totalPages,
    search,
    facilityId,
    isActive,
    includeDeleted,
    sortBy,
    sortOrder,
    selectedDetail,
    loadingDetail,
    editingLocation,
    isFormModalOpen,
    saving,
    mutating,
    loading,
    error,
    canCreate,
    canUpdate,
    canActivate,
    canDeactivate,
    canDelete,
    canRestore,
    activeFacilityId,
    activeFacilityName,
    isGlobalContext,
    facilityOptions,
    handlePageChange,
    handleSearchChange,
    handleFacilityFilterChange,
    handleIsActiveFilterChange,
    handleIncludeDeletedChange,
    handleSortChange: setSort,
    handleResetFilters: resetFilters,
    handleViewDetail,
    handleCloseDetail: clearSelectedDetail,
    handleOpenCreate: openCreateModal,
    handleOpenEdit: openEditModal,
    handleCloseForm: closeFormModal,
    handleSave: saveLocation,
    handleActivate: activateLocation,
    handleDeactivate: deactivateLocation,
    handleDelete: deleteLocation,
    handleRestore: restoreLocation,
    refetch,
  };
}
