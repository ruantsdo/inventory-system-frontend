import { useCallback, useEffect } from "react";
import { useItemTypesStore } from "../../../../stores/app/itemTypes";
import { useAuthStore } from "../../../../stores/auth";
import { hasPermission } from "../../../../utils/permissions.utils";

export function useItemTypes() {
  const {
    itemTypes,
    total,
    page,
    limit,
    totalPages,
    search,
    includeDeleted,
    sortBy,
    sortOrder,
    selectedDetail,
    loadingDetail,
    editingItemType,
    isFormModalOpen,
    saving,
    mutating,
    loading,
    error,
    fetchItemTypes,
    setPage,
    setSearch,
    setIncludeDeleted,
    setSort,
    resetFilters,
    fetchItemTypeDetail,
    clearSelectedDetail,
    openCreateModal,
    openEditModal,
    closeFormModal,
    saveItemType,
    deleteItemType,
    restoreItemType,
  } = useItemTypesStore();

  const currentSession = useAuthStore((state) => state.currentSession);

  const canCreate = hasPermission(currentSession, "item_types.create");
  const canUpdate = hasPermission(currentSession, "item_types.update");
  const canDelete = hasPermission(currentSession, "item_types.delete");
  const canRestore = hasPermission(currentSession, "item_types.restore");
  const canViewItems = hasPermission(currentSession, "items.view");

  useEffect(() => {
    fetchItemTypes();
  }, [fetchItemTypes, page, search, includeDeleted, sortBy, sortOrder]);

  const handlePageChange = useCallback((newPage: number) => setPage(newPage), [setPage]);

  const handleSearchChange = useCallback((value: string) => setSearch(value), [setSearch]);

  const handleIncludeDeletedChange = useCallback(
    (checked: boolean) => setIncludeDeleted(checked),
    [setIncludeDeleted],
  );

  const handleViewDetail = useCallback(
    (id: string) => fetchItemTypeDetail(id),
    [fetchItemTypeDetail],
  );

  const refetch = useCallback(() => fetchItemTypes(true), [fetchItemTypes]);

  return {
    itemTypes,
    total,
    page,
    limit,
    totalPages,
    search,
    includeDeleted,
    sortBy,
    sortOrder,
    selectedDetail,
    loadingDetail,
    editingItemType,
    isFormModalOpen,
    saving,
    mutating,
    loading,
    error,
    canCreate,
    canUpdate,
    canDelete,
    canRestore,
    canViewItems,
    handlePageChange,
    handleSearchChange,
    handleIncludeDeletedChange,
    handleSortChange: setSort,
    handleResetFilters: resetFilters,
    handleViewDetail,
    handleCloseDetail: clearSelectedDetail,
    handleOpenCreate: openCreateModal,
    handleOpenEdit: openEditModal,
    handleCloseForm: closeFormModal,
    handleSave: saveItemType,
    handleDelete: deleteItemType,
    handleRestore: restoreItemType,
    refetch,
  };
}
