import { useCallback, useEffect } from "react";
import { useManufacturersStore } from "../../../../stores/app/manufacturers";
import { useAuthStore } from "../../../../stores/auth";
import { hasPermission } from "../../../../utils/permissions.utils";

export function useManufacturers() {
  const {
    manufacturers,
    total,
    page,
    limit,
    totalPages,
    search,
    isActive,
    includeDeleted,
    sortBy,
    sortOrder,
    selectedDetail,
    loadingDetail,
    editingManufacturer,
    isFormModalOpen,
    saving,
    mutating,
    loading,
    error,
    fetchManufacturers,
    setPage,
    setSearch,
    setIsActive,
    setIncludeDeleted,
    setSort,
    resetFilters,
    fetchManufacturerDetail,
    clearSelectedDetail,
    openCreateModal,
    openEditModal,
    closeFormModal,
    saveManufacturer,
    activateManufacturer,
    deactivateManufacturer,
    deleteManufacturer,
    restoreManufacturer,
  } = useManufacturersStore();

  const currentSession = useAuthStore((state) => state.currentSession);

  const canCreate = hasPermission(currentSession, "manufacturers.create");
  const canUpdate = hasPermission(currentSession, "manufacturers.update");
  const canActivate = hasPermission(currentSession, "manufacturers.activate");
  const canDeactivate = hasPermission(currentSession, "manufacturers.deactivate");
  const canDelete = hasPermission(currentSession, "manufacturers.delete");
  const canRestore = hasPermission(currentSession, "manufacturers.restore");
  const canViewItems = hasPermission(currentSession, "items.view");

  useEffect(() => {
    void [page, search, isActive, includeDeleted, sortBy, sortOrder];
    fetchManufacturers();
  }, [fetchManufacturers, page, search, isActive, includeDeleted, sortBy, sortOrder]);

  const handlePageChange = useCallback((newPage: number) => setPage(newPage), [setPage]);

  const handleSearchChange = useCallback((value: string) => setSearch(value), [setSearch]);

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
    (id: string) => fetchManufacturerDetail(id),
    [fetchManufacturerDetail],
  );

  const refetch = useCallback(() => fetchManufacturers(true), [fetchManufacturers]);

  return {
    manufacturers,
    total,
    page,
    limit,
    totalPages,
    search,
    isActive,
    includeDeleted,
    sortBy,
    sortOrder,
    selectedDetail,
    loadingDetail,
    editingManufacturer,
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
    canViewItems,
    handlePageChange,
    handleSearchChange,
    handleIsActiveFilterChange,
    handleIncludeDeletedChange,
    handleSortChange: setSort,
    handleResetFilters: resetFilters,
    handleViewDetail,
    handleCloseDetail: clearSelectedDetail,
    handleOpenCreate: openCreateModal,
    handleOpenEdit: openEditModal,
    handleCloseForm: closeFormModal,
    handleSave: saveManufacturer,
    handleActivate: activateManufacturer,
    handleDeactivate: deactivateManufacturer,
    handleDelete: deleteManufacturer,
    handleRestore: restoreManufacturer,
    refetch,
  };
}
