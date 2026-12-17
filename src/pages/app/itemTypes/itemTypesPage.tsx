import { Alert, Box, Group, Pagination, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useCallback, useState } from "react";
import { FaExclamationTriangle, FaTags } from "react-icons/fa";
import { ActionConfirmModal, LinkedItemsModal, ResourcePageHeader } from "../../../components";
import * as itemTypesService from "../../../services/itemTypes";
import type { ItemTypeOutput } from "../../../types/api.contracts";
import { ItemTypeDetailModal } from "./components/ItemTypeDetailModal";
import { ItemTypeFormModal } from "./components/ItemTypeFormModal";
import { ItemTypesFilters } from "./components/ItemTypesFilters";
import { ItemTypesTable } from "./components/ItemTypesTable";
import { useItemTypes } from "./hooks/useItemTypes";

export function ItemTypesPage() {
  const {
    itemTypes,
    page,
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
    handleSortChange,
    handleResetFilters,
    handleViewDetail,
    handleCloseDetail,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseForm,
    handleSave,
    handleDelete,
    handleRestore,
    refetch,
  } = useItemTypes();

  const [confirmOpened, { open: openConfirm, close: closeConfirm }] = useDisclosure(false);
  const [linkedItemsOpened, { open: openLinkedItems, close: closeLinkedItems }] =
    useDisclosure(false);
  const [confirmTarget, setConfirmTarget] = useState<ItemTypeOutput | null>(null);
  const [confirmAction, setConfirmAction] = useState<"delete" | "restore">("delete");

  const handleDeleteClick = (itemType: ItemTypeOutput) => {
    setConfirmTarget(itemType);
    setConfirmAction("delete");
    openConfirm();
  };

  const handleRestoreClick = (itemType: ItemTypeOutput) => {
    setConfirmTarget(itemType);
    setConfirmAction("restore");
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

  const fetchLinkedItems = useCallback(
    async (targetPage: number, pageLimit: number) => {
      if (!selectedDetail) {
        return { data: [], total: 0, totalPages: 0 };
      }
      const res = await itemTypesService.getItemTypeItems(selectedDetail.id, targetPage, pageLimit);
      return {
        data: res.data,
        total: res.total,
        totalPages: res.totalPages,
      };
    },
    [selectedDetail],
  );

  return (
    <Box className="flex flex-col gap-6">
      <ResourcePageHeader
        icon={<FaTags size={20} color="var(--primary)" />}
        title="Tipos de Itens"
        description="Gerenciamento de categorias e esquemas de atributos dos itens"
        loading={loading}
        onRefresh={refetch}
        refreshBtnId="item-types-refresh-btn"
        createLabel="Novo Tipo de Item"
        createBtnId="item-types-create-btn"
        onCreateNew={handleOpenCreate}
        canCreate={canCreate}
      />

      <ItemTypesFilters
        search={search}
        onSearchChange={handleSearchChange}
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
          title="Erro ao carregar tipos de itens"
          color="red"
          variant="light"
          radius="md"
        >
          {error}
        </Alert>
      )}

      <ItemTypesTable
        itemTypes={itemTypes}
        loading={loading}
        canUpdate={canUpdate}
        canDelete={canDelete}
        canRestore={canRestore}
        onViewDetail={handleViewDetail}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteClick}
        onRestore={handleRestoreClick}
      />

      {!loading && itemTypes.length > 0 && (
        <Group justify="space-between" align="center">
          <Text size="sm" c="var(--text-secondary)">
            Página <strong>{page}</strong> · {itemTypes.length} registros exibidos
          </Text>

          {totalPages > 1 && (
            <Pagination
              id="item-types-pagination"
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

      <ItemTypeDetailModal
        opened={!!selectedDetail || loadingDetail}
        onClose={handleCloseDetail}
        detail={selectedDetail}
        loading={loadingDetail}
        canViewItems={canViewItems}
        onViewItems={openLinkedItems}
      />

      <ItemTypeFormModal
        opened={isFormModalOpen}
        onClose={handleCloseForm}
        editing={editingItemType}
        saving={saving}
        onSave={handleSave}
      />

      <LinkedItemsModal
        opened={linkedItemsOpened}
        onClose={closeLinkedItems}
        title="Itens Vinculados ao Tipo"
        subtitle={selectedDetail?.title}
        fetchPage={fetchLinkedItems}
      />

      <ActionConfirmModal
        opened={confirmOpened}
        onClose={closeConfirm}
        action={confirmAction}
        title={confirmAction === "delete" ? "Remover tipo de item?" : "Restaurar tipo de item?"}
        description={
          confirmAction === "delete"
            ? "Esta ação removerá o tipo de item da listagem ativa. Tipos com itens vinculados não podem ser removidos."
            : "O tipo de item voltará a ficar disponível para uso no sistema."
        }
        confirmBtnId={
          confirmAction === "delete"
            ? "item-type-confirm-delete-btn"
            : "item-type-confirm-restore-btn"
        }
        cancelBtnId="item-type-confirm-cancel-btn"
        loading={mutating}
        onConfirm={handleConfirmAction}
        itemDetails={
          confirmTarget
            ? {
                avatar: {
                  icon: <FaTags size={16} color="var(--primary)" />,
                },
                title: confirmTarget.title,
                subtitle: confirmTarget.slug,
                badge: confirmTarget._count
                  ? `${confirmTarget._count.items} itens vinculados`
                  : undefined,
              }
            : undefined
        }
      />
    </Box>
  );
}
