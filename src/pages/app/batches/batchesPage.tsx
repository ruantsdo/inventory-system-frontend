import { Alert, Box, Group, Pagination, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useState } from "react";
import { FaExclamationTriangle, FaLayerGroup } from "react-icons/fa";
import {
  ActionConfirmModal,
  type ActionConfirmType,
  ResourcePageHeader,
} from "../../../components";
import type { BatchOutput } from "../../../types/api.contracts";
import { BatchDetailModal } from "./components/BatchDetailModal";
import { BatchExpiredDateModal } from "./components/BatchExpiredDateModal";
import { BatchesFilters } from "./components/BatchesFilters";
import { BatchesTable } from "./components/BatchesTable";
import { BatchFormModal } from "./components/BatchFormModal";
import { BatchQuantityActionModal } from "./components/BatchQuantityActionModal";
import { BatchStatusActionModal } from "./components/BatchStatusActionModal";
import { useBatches } from "./hooks/useBatches";

type BatchConfirmAction = "delete" | "restore";

const CONFIRM_COPY: Record<BatchConfirmAction, { title: string; description: string }> = {
  delete: {
    title: "Remover lote?",
    description:
      "Esta ação removerá o lote da listagem ativa. Lotes vinculados a estoque, movimentações ou solicitações não podem ser removidos.",
  },
  restore: {
    title: "Restaurar lote?",
    description: "O lote voltará a ficar disponível na listagem do sistema.",
  },
};

export function BatchesPage() {
  const {
    batches,
    page,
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
    handleExpiringBeforeChange,
    handleExpiringAfterChange,
    handleOnlyAvailableChange,
    handleIncludeDeletedChange,
    handleSortChange,
    handleResetFilters,
    handleViewDetail,
    handleCloseDetail,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseForm,
    handleOpenExpiredDateModal,
    handleCloseExpiredDateModal,
    handleOpenStatusAction,
    handleCloseStatusAction,
    handleOpenQuantityAction,
    handleCloseQuantityAction,
    handleSave,
    handleUpdateExpiredDate,
    handleQuarantine,
    handleRelease,
    handleExpire,
    handleReceive,
    handleAdjust,
    handleDelete,
    handleRestore,
    refetch,
  } = useBatches();

  const [confirmOpened, { open: openConfirm, close: closeConfirm }] = useDisclosure(false);
  const [confirmTarget, setConfirmTarget] = useState<BatchOutput | null>(null);
  const [confirmAction, setConfirmAction] = useState<BatchConfirmAction>("delete");

  const openConfirmation = (batch: BatchOutput, action: BatchConfirmAction) => {
    setConfirmTarget(batch);
    setConfirmAction(action);
    openConfirm();
  };

  const handleConfirmAction = async () => {
    if (!confirmTarget) return;
    try {
      if (confirmAction === "delete") {
        await handleDelete(confirmTarget.id);
      } else {
        await handleRestore(confirmTarget.id);
      }
      setConfirmTarget(null);
      closeConfirm();
    } catch {
      return;
    }
  };

  return (
    <Box className="flex flex-col gap-6">
      <ResourcePageHeader
        icon={<FaLayerGroup size={20} color="var(--primary)" />}
        title="Controle de Lotes"
        description="Gerenciamento de lotes, validades, quarentena e ajustes de saldo"
        loading={loading}
        onRefresh={refetch}
        refreshBtnId="batches-refresh-btn"
        createLabel="Novo Lote"
        createBtnId="batches-create-btn"
        onCreateNew={handleOpenCreate}
        canCreate={canCreate}
      />

      <BatchesFilters
        search={search}
        onSearchChange={handleSearchChange}
        status={status}
        onStatusChange={handleStatusFilterChange}
        canViewItems={canViewItems}
        itemId={itemId}
        itemOptions={itemOptions}
        onItemChange={handleItemFilterChange}
        canViewManufacturers={canViewManufacturers}
        manufacturerId={manufacturerId}
        manufacturerOptions={manufacturerOptions}
        onManufacturerChange={handleManufacturerFilterChange}
        canViewSuppliers={canViewSuppliers}
        supplierId={supplierId}
        supplierOptions={supplierOptions}
        onSupplierChange={handleSupplierFilterChange}
        expiringAfter={expiringAfter}
        onExpiringAfterChange={handleExpiringAfterChange}
        expiringBefore={expiringBefore}
        onExpiringBeforeChange={handleExpiringBeforeChange}
        onlyAvailable={onlyAvailable}
        onOnlyAvailableChange={handleOnlyAvailableChange}
        canRestore={canRestore}
        includeDeleted={includeDeleted}
        onIncludeDeletedChange={handleIncludeDeletedChange}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        onResetFilters={handleResetFilters}
      />

      {error && !loading && (
        <Alert
          icon={<FaExclamationTriangle size={14} />}
          title="Erro ao carregar lotes"
          color="red"
          variant="light"
          radius="md"
        >
          {error}
        </Alert>
      )}

      <BatchesTable
        batches={batches}
        loading={loading}
        canUpdate={canUpdate}
        canUpdateExpiredDate={canUpdateExpiredDate}
        canDelete={canDelete}
        canRestore={canRestore}
        canReceive={canReceive}
        canAdjust={canAdjust}
        canQuarantine={canQuarantine}
        canRelease={canRelease}
        canExpire={canExpire}
        onViewDetail={handleViewDetail}
        onEdit={handleOpenEdit}
        onEditExpiredDate={handleOpenExpiredDateModal}
        onStatusAction={handleOpenStatusAction}
        onQuantityAction={handleOpenQuantityAction}
        onDelete={(batch) => openConfirmation(batch, "delete")}
        onRestore={(batch) => openConfirmation(batch, "restore")}
      />

      {!loading && batches.length > 0 && (
        <Group justify="space-between" align="center">
          <Text size="sm" c="var(--text-secondary)">
            Página <strong>{page}</strong> · {batches.length} registros exibidos
          </Text>

          {totalPages > 1 && (
            <Pagination
              id="batches-pagination"
              total={totalPages}
              value={page}
              onChange={handlePageChange}
              radius="md"
              size="sm"
              color="green"
            />
          )}
        </Group>
      )}

      <BatchDetailModal
        opened={!!selectedDetail || loadingDetail}
        onClose={handleCloseDetail}
        detail={selectedDetail}
        loading={loadingDetail}
      />

      <BatchFormModal
        opened={isFormModalOpen}
        onClose={handleCloseForm}
        editing={editingBatch}
        saving={saving}
        itemOptions={itemOptions}
        itemsById={itemsById}
        manufacturerOptions={manufacturerOptions}
        supplierOptions={supplierOptions}
        onSave={handleSave}
      />

      <BatchExpiredDateModal
        batch={editingExpiredDateBatch}
        saving={saving}
        itemsById={itemsById}
        onClose={handleCloseExpiredDateModal}
        onSave={handleUpdateExpiredDate}
      />

      <BatchStatusActionModal
        target={statusActionTarget}
        loading={mutating}
        onClose={handleCloseStatusAction}
        onQuarantine={handleQuarantine}
        onRelease={handleRelease}
        onExpire={handleExpire}
      />

      <BatchQuantityActionModal
        target={quantityActionTarget}
        loading={mutating}
        onClose={handleCloseQuantityAction}
        onReceive={handleReceive}
        onAdjust={handleAdjust}
      />

      <ActionConfirmModal
        opened={confirmOpened}
        onClose={closeConfirm}
        action={confirmAction as ActionConfirmType}
        title={CONFIRM_COPY[confirmAction].title}
        description={CONFIRM_COPY[confirmAction].description}
        confirmBtnId={`batch-confirm-${confirmAction}-btn`}
        cancelBtnId="batch-confirm-cancel-btn"
        loading={mutating}
        onConfirm={handleConfirmAction}
        itemDetails={
          confirmTarget
            ? {
                avatar: { icon: <FaLayerGroup size={16} color="var(--primary)" /> },
                title: confirmTarget.batchCode || "Sem código",
                subtitle: confirmTarget.item?.name || undefined,
                badge: confirmTarget.item?.identifier || undefined,
              }
            : undefined
        }
      />
    </Box>
  );
}
