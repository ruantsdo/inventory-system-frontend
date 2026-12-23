import { useCallback, useEffect, useMemo } from "react";
import { useBatchesStore } from "../../../../stores/app/batches";
import { useAuthStore } from "../../../../stores/auth";
import type { BatchStatusType, ItemOutput } from "../../../../types/api.contracts";
import { hasPermission } from "../../../../utils/permissions.utils";

export function useBatches() {
  const {
    batches,
    total,
    page,
    limit,
    totalPages,
    search,
    itemId,
    supplierId,
    manufacturerId,
    status,
    expiringBefore,
    expiringAfter,
    onlyAvailable,
    includeDeleted,
    sortBy,
    sortOrder,
    itemsList,
    manufacturersList,
    suppliersList,
    selectedDetail,
    loadingDetail,
    editingBatch,
    editingExpiredDateBatch,
    isFormModalOpen,
    statusActionTarget,
    quantityActionTarget,
    saving,
    mutating,
    loading,
    error,
    fetchBatches,
    loadAuxiliaryCatalogs,
    setPage,
    setSearch,
    setItemId,
    setSupplierId,
    setManufacturerId,
    setStatus,
    setExpiringBefore,
    setExpiringAfter,
    setOnlyAvailable,
    setIncludeDeleted,
    setSort,
    resetFilters,
    fetchBatchDetail,
    clearSelectedDetail,
    openCreateModal,
    openEditModal,
    closeFormModal,
    openExpiredDateModal,
    closeExpiredDateModal,
    openStatusActionModal,
    closeStatusActionModal,
    openQuantityActionModal,
    closeQuantityActionModal,
    saveBatch,
    updateExpiredBatchDate,
    quarantineBatch,
    releaseBatch,
    expireBatch,
    receiveBatch,
    adjustBatch,
    deleteBatch,
    restoreBatch,
  } = useBatchesStore();

  const currentSession = useAuthStore((state) => state.currentSession);
  const activeFacilityId = currentSession?.activeContext?.facilityId ?? null;

  const canCreate = hasPermission(currentSession, "batches.create");
  const canUpdate = hasPermission(currentSession, "batches.update");
  const canUpdateExpiredDate = hasPermission(currentSession, "batches.update_expired_date");
  const canDelete = hasPermission(currentSession, "batches.delete");
  const canRestore = hasPermission(currentSession, "batches.restore");
  const canReceive = hasPermission(currentSession, "batches.receive");
  const canAdjust = hasPermission(currentSession, "batches.adjust");
  const canQuarantine = hasPermission(currentSession, "batches.quarantine");
  const canRelease = hasPermission(currentSession, "batches.release");
  const canExpire = hasPermission(currentSession, "batches.expire");

  const canViewItems = hasPermission(currentSession, "items.view");
  const canViewManufacturers = hasPermission(currentSession, "manufacturers.view");
  const canViewSuppliers = hasPermission(currentSession, "suppliers.view");

  useEffect(() => {
    void [
      activeFacilityId,
      page,
      search,
      itemId,
      supplierId,
      manufacturerId,
      status,
      expiringBefore,
      expiringAfter,
      onlyAvailable,
      includeDeleted,
      sortBy,
      sortOrder,
    ];
    fetchBatches();
  }, [
    fetchBatches,
    activeFacilityId,
    page,
    search,
    itemId,
    supplierId,
    manufacturerId,
    status,
    expiringBefore,
    expiringAfter,
    onlyAvailable,
    includeDeleted,
    sortBy,
    sortOrder,
  ]);

  useEffect(() => {
    loadAuxiliaryCatalogs({
      canViewItems,
      canViewManufacturers,
      canViewSuppliers,
    });
  }, [loadAuxiliaryCatalogs, canViewItems, canViewManufacturers, canViewSuppliers]);

  const itemOptions = useMemo(
    () => itemsList.map((item) => ({ value: item.id, label: `${item.name} (${item.identifier})` })),
    [itemsList],
  );

  const itemsById = useMemo(() => {
    const map = new Map<string, ItemOutput>();
    for (const item of itemsList) {
      map.set(item.id, item);
    }
    return map;
  }, [itemsList]);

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
  const handleItemFilterChange = useCallback(
    (value: string | null) => setItemId(value || undefined),
    [setItemId],
  );
  const handleSupplierFilterChange = useCallback(
    (value: string | null) => setSupplierId(value || undefined),
    [setSupplierId],
  );
  const handleManufacturerFilterChange = useCallback(
    (value: string | null) => setManufacturerId(value || undefined),
    [setManufacturerId],
  );
  const handleStatusFilterChange = useCallback(
    (value: string | null) => setStatus((value as BatchStatusType) || undefined),
    [setStatus],
  );
  const handleOnlyAvailableChange = useCallback(
    (checked: boolean) => setOnlyAvailable(checked),
    [setOnlyAvailable],
  );
  const handleIncludeDeletedChange = useCallback(
    (checked: boolean) => setIncludeDeleted(checked),
    [setIncludeDeleted],
  );
  const handleViewDetail = useCallback((id: string) => fetchBatchDetail(id), [fetchBatchDetail]);
  const refetch = useCallback(() => fetchBatches(true), [fetchBatches]);

  return {
    batches,
    total,
    page,
    limit,
    totalPages,
    search,
    itemId,
    supplierId,
    manufacturerId,
    status,
    expiringBefore,
    expiringAfter,
    onlyAvailable,
    includeDeleted,
    sortBy,
    sortOrder,
    selectedDetail,
    loadingDetail,
    editingBatch,
    editingExpiredDateBatch,
    isFormModalOpen,
    statusActionTarget,
    quantityActionTarget,
    saving,
    mutating,
    loading,
    error,
    canCreate,
    canUpdate,
    canUpdateExpiredDate,
    canDelete,
    canRestore,
    canReceive,
    canAdjust,
    canQuarantine,
    canRelease,
    canExpire,
    canViewItems,
    canViewManufacturers,
    canViewSuppliers,
    itemOptions,
    itemsById,
    manufacturerOptions,
    supplierOptions,
    handlePageChange,
    handleSearchChange,
    handleItemFilterChange,
    handleSupplierFilterChange,
    handleManufacturerFilterChange,
    handleStatusFilterChange,
    handleExpiringBeforeChange: setExpiringBefore,
    handleExpiringAfterChange: setExpiringAfter,
    handleOnlyAvailableChange,
    handleIncludeDeletedChange,
    handleSortChange: setSort,
    handleResetFilters: resetFilters,
    handleViewDetail,
    handleCloseDetail: clearSelectedDetail,
    handleOpenCreate: openCreateModal,
    handleOpenEdit: openEditModal,
    handleCloseForm: closeFormModal,
    handleOpenExpiredDateModal: openExpiredDateModal,
    handleCloseExpiredDateModal: closeExpiredDateModal,
    handleOpenStatusAction: openStatusActionModal,
    handleCloseStatusAction: closeStatusActionModal,
    handleOpenQuantityAction: openQuantityActionModal,
    handleCloseQuantityAction: closeQuantityActionModal,
    handleSave: saveBatch,
    handleUpdateExpiredDate: updateExpiredBatchDate,
    handleQuarantine: quarantineBatch,
    handleRelease: releaseBatch,
    handleExpire: expireBatch,
    handleReceive: receiveBatch,
    handleAdjust: adjustBatch,
    handleDelete: deleteBatch,
    handleRestore: restoreBatch,
    refetch,
  };
}
