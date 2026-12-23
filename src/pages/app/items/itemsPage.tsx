import { Alert, Box, Group, Pagination, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useCallback, useState } from "react";
import { FaBoxes, FaExclamationTriangle } from "react-icons/fa";
import {
  ActionConfirmModal,
  type ActionConfirmType,
  ResourcePageHeader,
} from "../../../components";
import * as itemsService from "../../../services/items";
import type { ItemOutput } from "../../../types/api.contracts";
import { ItemAttributesModal } from "./components/ItemAttributesModal";
import { ItemBatchesModal } from "./components/ItemBatchesModal";
import { ItemDetailModal } from "./components/ItemDetailModal";
import { ItemFormModal } from "./components/ItemFormModal";
import { ItemsFilters } from "./components/ItemsFilters";
import { ItemsTable } from "./components/ItemsTable";
import { useItems } from "./hooks/useItems";

const CONFIRM_COPY: Record<
  "delete" | "deactivate" | "reactivate" | "restore",
  { title: string; description: string }
> = {
  delete: {
    title: "Remover item?",
    description:
      "Esta ação removerá o item da listagem ativa. Itens vinculados a lotes, estoque ou solicitações não podem ser removidos.",
  },
  deactivate: {
    title: "Desativar item?",
    description: "O item ficará inativo para novas movimentações até ser reativado.",
  },
  reactivate: {
    title: "Ativar item?",
    description: "O item voltará a ficar ativo e disponível para movimentações.",
  },
  restore: {
    title: "Restaurar item?",
    description: "O item será restaurado para o catálogo do sistema.",
  },
};

export function ItemsPage() {
  const {
    items,
    page,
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
    handleSortChange,
    handleResetFilters,
    handleViewDetail,
    handleCloseDetail,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseForm,
    handleOpenAttributes,
    handleCloseAttributes,
    handleSave,
    handleSaveAttributes,
    handleActivate,
    handleDeactivate,
    handleDelete,
    handleRestore,
    refetch,
  } = useItems();

  const [confirmOpened, { open: openConfirm, close: closeConfirm }] = useDisclosure(false);
  const [batchesOpened, { open: openBatches, close: closeBatches }] = useDisclosure(false);
  const [confirmTarget, setConfirmTarget] = useState<ItemOutput | null>(null);
  const [confirmAction, setConfirmAction] = useState<
    "delete" | "deactivate" | "reactivate" | "restore"
  >("delete");

  const fetchItemBatches = useCallback(
    async (targetPage: number, pageLimit: number) => {
      if (!selectedDetail) {
        return { data: [], total: 0, page: 1, limit: pageLimit, totalPages: 0 };
      }
      return itemsService.getItemBatches(selectedDetail.id, targetPage, pageLimit);
    },
    [selectedDetail],
  );

  const openConfirmation = (
    item: ItemOutput,
    action: "delete" | "deactivate" | "reactivate" | "restore",
  ) => {
    setConfirmTarget(item);
    setConfirmAction(action);
    openConfirm();
  };

  const handleConfirmAction = async () => {
    if (!confirmTarget) return;
    try {
      if (confirmAction === "delete") {
        await handleDelete(confirmTarget.id);
      } else if (confirmAction === "deactivate") {
        await handleDeactivate(confirmTarget.id);
      } else if (confirmAction === "reactivate") {
        await handleActivate(confirmTarget.id);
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
        icon={<FaBoxes size={20} color="var(--primary)" />}
        title="Controle de Itens"
        description="Gerenciamento de catálogo, especificações e atributos dos itens"
        loading={loading}
        onRefresh={refetch}
        refreshBtnId="items-refresh-btn"
        createLabel="Novo Item"
        createBtnId="items-create-btn"
        onCreateNew={handleOpenCreate}
        canCreate={canCreate}
      />

      <ItemsFilters
        search={search}
        onSearchChange={handleSearchChange}
        itemTypeId={itemTypeId}
        onItemTypeChange={handleItemTypeFilterChange}
        itemTypeOptions={itemTypeOptions}
        showItemTypeFilter={canViewItemTypes}
        manufacturerId={manufacturerId}
        onManufacturerChange={handleManufacturerFilterChange}
        manufacturerOptions={manufacturerOptions}
        showManufacturerFilter={canViewManufacturers}
        supplierId={supplierId}
        onSupplierChange={handleSupplierFilterChange}
        supplierOptions={supplierOptions}
        showSupplierFilter={canViewSuppliers}
        isActiveFilter={isActive === undefined ? null : String(isActive)}
        onIsActiveChange={handleIsActiveFilterChange}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        canRestore={canRestore}
        includeDeleted={includeDeleted}
        onIncludeDeletedChange={handleIncludeDeletedChange}
        onResetFilters={handleResetFilters}
      />

      {error && !loading && (
        <Alert
          icon={<FaExclamationTriangle size={14} />}
          title="Erro ao carregar itens"
          color="red"
          variant="light"
          radius="md"
        >
          {error}
        </Alert>
      )}

      <ItemsTable
        items={items}
        loading={loading}
        canUpdate={canUpdate}
        canManageAttributes={canManageAttributes}
        canActivate={canActivate}
        canDeactivate={canDeactivate}
        canDelete={canDelete}
        canRestore={canRestore}
        onViewDetail={handleViewDetail}
        onEdit={handleOpenEdit}
        onEditAttributes={handleOpenAttributes}
        onToggleActive={(item) =>
          openConfirmation(item, item.isActive ? "deactivate" : "reactivate")
        }
        onDelete={(item) => openConfirmation(item, "delete")}
        onRestore={(item) => openConfirmation(item, "restore")}
      />

      {!loading && items.length > 0 && (
        <Group justify="space-between" align="center">
          <Text size="sm" c="var(--text-secondary)">
            Página <strong>{page}</strong> · {items.length} registros exibidos
          </Text>

          {totalPages > 1 && (
            <Pagination
              id="items-pagination"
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

      <ItemDetailModal
        opened={!!selectedDetail || loadingDetail}
        onClose={handleCloseDetail}
        detail={selectedDetail}
        loading={loadingDetail}
        canViewBatches={canViewBatches}
        onViewBatches={openBatches}
        resolveItemTypeSchema={resolveItemTypeSchema}
      />

      <ItemBatchesModal
        opened={batchesOpened}
        onClose={closeBatches}
        itemName={selectedDetail?.name}
        unitOfMeasurement={selectedDetail?.unitOfMeasurement}
        fetchPage={fetchItemBatches}
      />

      <ItemFormModal
        opened={isFormModalOpen}
        onClose={handleCloseForm}
        editing={editingItem}
        saving={saving}
        onSave={handleSave}
        itemTypeOptions={itemTypeOptions}
        manufacturerOptions={manufacturerOptions}
        supplierOptions={supplierOptions}
        resolveItemTypeSchema={resolveItemTypeSchema}
      />

      <ItemAttributesModal
        opened={!!attributesTarget}
        onClose={handleCloseAttributes}
        item={attributesTarget}
        saving={savingAttributes}
        onSave={handleSaveAttributes}
        resolveItemTypeSchema={resolveItemTypeSchema}
      />

      <ActionConfirmModal
        opened={confirmOpened}
        onClose={closeConfirm}
        action={confirmAction as ActionConfirmType}
        title={CONFIRM_COPY[confirmAction].title}
        description={CONFIRM_COPY[confirmAction].description}
        confirmBtnId={`item-confirm-${confirmAction}-btn`}
        cancelBtnId="item-confirm-cancel-btn"
        loading={mutating}
        onConfirm={handleConfirmAction}
        itemDetails={
          confirmTarget
            ? {
                avatar: {
                  icon: <FaBoxes size={16} color="var(--primary)" />,
                },
                title: confirmTarget.name,
                subtitle: confirmTarget.identifier,
                badge: confirmTarget.itemType?.title,
              }
            : undefined
        }
      />
    </Box>
  );
}
