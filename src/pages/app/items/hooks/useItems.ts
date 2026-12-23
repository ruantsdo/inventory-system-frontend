import { useCallback, useEffect, useMemo } from "react";
import { useItemsStore } from "../../../../stores/app/items";
import { useAuthStore } from "../../../../stores/auth";
import { hasPermission } from "../../../../utils/permissions.utils";

export function useItems() {
  const {
    items,
    total,
    page,
    limit,
    totalPages,
    search,
    itemTypeId,
    manufacturerId,
    supplierId,
    isActive,
    includeDeleted,
    sortBy,
    sortOrder,
    itemTypesList,
    manufacturersList,
    suppliersList,
    selectedDetail,
    loadingDetail,
    editingItem,
    isFormModalOpen,
    attributesTarget,
    saving,
    savingAttributes,
    mutating,
    loading,
    error,
    fetchItems,
    loadAuxiliaryCatalogs,
    resolveItemTypeSchema,
    setPage,
    setSearch,
    setItemTypeId,
    setManufacturerId,
    setSupplierId,
    setIsActive,
    setIncludeDeleted,
    setSort,
    resetFilters,
    fetchItemDetail,
    clearSelectedDetail,
    openCreateModal,
    openEditModal,
    closeFormModal,
    openAttributesModal,
    closeAttributesModal,
    saveItem,
    saveItemAttributes,
    activateItem,
    deactivateItem,
    deleteItem,
    restoreItem,
  } = useItemsStore();

  const currentSession = useAuthStore((state) => state.currentSession);

  const canCreate = hasPermission(currentSession, "items.create");
  const canUpdate = hasPermission(currentSession, "items.update");
  const canManageAttributes = hasPermission(currentSession, "items.manage_attributes");
  const canActivate = hasPermission(currentSession, "items.activate");
  const canDeactivate = hasPermission(currentSession, "items.deactivate");
  const canDelete = hasPermission(currentSession, "items.delete");
  const canRestore = hasPermission(currentSession, "items.restore");
  const canViewItemTypes = hasPermission(currentSession, "item_types.view");
  const canViewManufacturers = hasPermission(currentSession, "manufacturers.view");
  const canViewSuppliers = hasPermission(currentSession, "suppliers.view");
  const canViewBatches = hasPermission(currentSession, "batches.view");

  useEffect(() => {
    void [
      page,
      search,
      itemTypeId,
      manufacturerId,
      supplierId,
      isActive,
      includeDeleted,
      sortBy,
      sortOrder,
    ];
    fetchItems();
  }, [
    fetchItems,
    page,
    search,
    itemTypeId,
    manufacturerId,
    supplierId,
    isActive,
    includeDeleted,
    sortBy,
    sortOrder,
  ]);

  useEffect(() => {
    loadAuxiliaryCatalogs({
      canViewItemTypes,
      canViewManufacturers,
      canViewSuppliers,
    });
  }, [loadAuxiliaryCatalogs, canViewItemTypes, canViewManufacturers, canViewSuppliers]);

  const itemTypeOptions = useMemo(
    () => itemTypesList.map((t) => ({ value: t.id, label: t.title })),
    [itemTypesList],
  );

  const manufacturerOptions = useMemo(
    () =>
      manufacturersList.map((m) => ({
        value: m.id,
        label: m.tradeName ? `${m.name} (${m.tradeName})` : m.name,
      })),
    [manufacturersList],
  );

  const supplierOptions = useMemo(
    () =>
      suppliersList.map((s) => ({
        value: s.id,
        label: s.tradeName ? `${s.name} (${s.tradeName})` : s.name,
      })),
    [suppliersList],
  );

  const handlePageChange = useCallback((newPage: number) => setPage(newPage), [setPage]);

  const handleSearchChange = useCallback((value: string) => setSearch(value), [setSearch]);

  const handleItemTypeFilterChange = useCallback(
    (value: string | null) => setItemTypeId(value ?? undefined),
    [setItemTypeId],
  );

  const handleManufacturerFilterChange = useCallback(
    (value: string | null) => setManufacturerId(value ?? undefined),
    [setManufacturerId],
  );

  const handleSupplierFilterChange = useCallback(
    (value: string | null) => setSupplierId(value ?? undefined),
    [setSupplierId],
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

  const handleViewDetail = useCallback((id: string) => fetchItemDetail(id), [fetchItemDetail]);

  const refetch = useCallback(() => fetchItems(true), [fetchItems]);

  return {
    items,
    total,
    page,
    limit,
    totalPages,
    search,
    itemTypeId,
    manufacturerId,
    supplierId,
    isActive,
    includeDeleted,
    sortBy,
    sortOrder,
    selectedDetail,
    loadingDetail,
    editingItem,
    isFormModalOpen,
    attributesTarget,
    saving,
    savingAttributes,
    mutating,
    loading,
    error,
    canCreate,
    canUpdate,
    canManageAttributes,
    canActivate,
    canDeactivate,
    canDelete,
    canRestore,
    canViewItemTypes,
    canViewManufacturers,
    canViewSuppliers,
    canViewBatches,
    itemTypeOptions,
    manufacturerOptions,
    supplierOptions,
    resolveItemTypeSchema,
    handlePageChange,
    handleSearchChange,
    handleItemTypeFilterChange,
    handleManufacturerFilterChange,
    handleSupplierFilterChange,
    handleIsActiveFilterChange,
    handleIncludeDeletedChange,
    handleSortChange: setSort,
    handleResetFilters: resetFilters,
    handleViewDetail,
    handleCloseDetail: clearSelectedDetail,
    handleOpenCreate: openCreateModal,
    handleOpenEdit: openEditModal,
    handleCloseForm: closeFormModal,
    handleOpenAttributes: openAttributesModal,
    handleCloseAttributes: closeAttributesModal,
    handleSave: saveItem,
    handleSaveAttributes: saveItemAttributes,
    handleActivate: activateItem,
    handleDeactivate: deactivateItem,
    handleDelete: deleteItem,
    handleRestore: restoreItem,
    refetch,
  };
}
