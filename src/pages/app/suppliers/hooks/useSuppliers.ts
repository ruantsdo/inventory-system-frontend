import { useCallback, useEffect } from "react";
import { useSuppliersStore } from "../../../../stores/app/suppliers";
import { useAuthStore } from "../../../../stores/auth";
import { hasPermission } from "../../../../utils/permissions.utils";

export function useSuppliers() {
  const {
    suppliers,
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
    editingSupplier,
    isFormModalOpen,
    saving,
    mutating,
    loading,
    error,
    fetchSuppliers,
    setPage,
    setSearch,
    setIsActive,
    setIncludeDeleted,
    setSort,
    resetFilters,
    fetchSupplierDetail,
    clearSelectedDetail,
    openCreateModal,
    openEditModal,
    closeFormModal,
    saveSupplier,
    activateSupplier,
    deactivateSupplier,
    deleteSupplier,
    restoreSupplier,
  } = useSuppliersStore();

  const currentSession = useAuthStore((state) => state.currentSession);

  const canCreate = hasPermission(currentSession, "suppliers.create");
  const canUpdate = hasPermission(currentSession, "suppliers.update");
  const canActivate = hasPermission(currentSession, "suppliers.activate");
  const canDeactivate = hasPermission(currentSession, "suppliers.deactivate");
  const canDelete = hasPermission(currentSession, "suppliers.delete");
  const canRestore = hasPermission(currentSession, "suppliers.restore");
  const canViewItems = hasPermission(currentSession, "items.view");

  useEffect(() => {
    void [page, search, isActive, includeDeleted, sortBy, sortOrder];
    fetchSuppliers();
  }, [fetchSuppliers, page, search, isActive, includeDeleted, sortBy, sortOrder]);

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
    (id: string) => fetchSupplierDetail(id),
    [fetchSupplierDetail],
  );

  const refetch = useCallback(() => fetchSuppliers(true), [fetchSuppliers]);

  return {
    suppliers,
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
    editingSupplier,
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
    handleSave: saveSupplier,
    handleActivate: activateSupplier,
    handleDeactivate: deactivateSupplier,
    handleDelete: deleteSupplier,
    handleRestore: restoreSupplier,
    refetch,
  };
}
