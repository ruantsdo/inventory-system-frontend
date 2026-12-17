import { Alert, Box, Group, Pagination, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useCallback, useState } from "react";
import { FaExclamationTriangle, FaTruck } from "react-icons/fa";
import {
  ActionConfirmModal,
  type ActionConfirmType,
  LinkedItemsModal,
  ResourcePageHeader,
} from "../../../components";
import * as suppliersService from "../../../services/suppliers";
import type { SupplierOutput } from "../../../types/api.contracts";
import { SupplierDetailModal } from "./components/SupplierDetailModal";
import { SupplierFormModal } from "./components/SupplierFormModal";
import { SuppliersFilters } from "./components/SuppliersFilters";
import { SuppliersTable } from "./components/SuppliersTable";
import { useSuppliers } from "./hooks/useSuppliers";

const CONFIRM_COPY: Record<
  "delete" | "deactivate" | "reactivate" | "restore",
  { title: string; description: string }
> = {
  delete: {
    title: "Remover fornecedor?",
    description:
      "Esta ação removerá o fornecedor da listagem ativa. Fornecedores com itens ou lotes vinculados não podem ser removidos.",
  },
  deactivate: {
    title: "Desativar fornecedor?",
    description: "O fornecedor ficará inativo para novas compras até ser reativado.",
  },
  reactivate: {
    title: "Ativar fornecedor?",
    description: "O fornecedor voltará a ficar ativo para operações no sistema.",
  },
  restore: {
    title: "Restaurar fornecedor?",
    description: "O fornecedor voltará a ficar disponível no catálogo do sistema.",
  },
};

export function SuppliersPage() {
  const {
    suppliers,
    page,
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
    handleSortChange,
    handleResetFilters,
    handleViewDetail,
    handleCloseDetail,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseForm,
    handleSave,
    handleActivate,
    handleDeactivate,
    handleDelete,
    handleRestore,
    refetch,
  } = useSuppliers();

  const [confirmOpened, { open: openConfirm, close: closeConfirm }] = useDisclosure(false);
  const [itemsOpened, { open: openItems, close: closeItems }] = useDisclosure(false);
  const [confirmTarget, setConfirmTarget] = useState<SupplierOutput | null>(null);
  const [confirmAction, setConfirmAction] = useState<
    "delete" | "deactivate" | "reactivate" | "restore"
  >("delete");

  const openConfirmation = (
    supplier: SupplierOutput,
    action: "delete" | "deactivate" | "reactivate" | "restore",
  ) => {
    setConfirmTarget(supplier);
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

  const fetchLinkedItems = useCallback(
    async (targetPage: number, pageLimit: number) => {
      if (!selectedDetail) {
        return { data: [], total: 0, totalPages: 0 };
      }
      const res = await suppliersService.getSupplierItems(selectedDetail.id, targetPage, pageLimit);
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
        icon={<FaTruck size={20} color="var(--primary)" />}
        title="Controle de Fornecedores"
        description="Gerenciamento de fornecedores, condições comerciais e itens vinculados"
        loading={loading}
        onRefresh={refetch}
        refreshBtnId="suppliers-refresh-btn"
        createLabel="Novo Fornecedor"
        createBtnId="suppliers-create-btn"
        onCreateNew={handleOpenCreate}
        canCreate={canCreate}
      />

      <SuppliersFilters
        search={search}
        onSearchChange={handleSearchChange}
        isActiveFilter={isActive === undefined ? null : String(isActive)}
        onIsActiveFilterChange={handleIsActiveFilterChange}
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
          title="Erro ao carregar fornecedores"
          color="red"
          variant="light"
          radius="md"
        >
          {error}
        </Alert>
      )}

      <SuppliersTable
        suppliers={suppliers}
        loading={loading}
        canUpdate={canUpdate}
        canActivate={canActivate}
        canDeactivate={canDeactivate}
        canDelete={canDelete}
        canRestore={canRestore}
        onViewDetail={handleViewDetail}
        onEdit={handleOpenEdit}
        onToggleActive={(s) => openConfirmation(s, s.isActive ? "deactivate" : "reactivate")}
        onDelete={(s) => openConfirmation(s, "delete")}
        onRestore={(s) => openConfirmation(s, "restore")}
      />

      {!loading && suppliers.length > 0 && (
        <Group justify="space-between" align="center">
          <Text size="sm" c="var(--text-secondary)">
            Página <strong>{page}</strong> · {suppliers.length} registros exibidos
          </Text>

          {totalPages > 1 && (
            <Pagination
              id="suppliers-pagination"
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

      <SupplierDetailModal
        opened={!!selectedDetail || loadingDetail}
        onClose={handleCloseDetail}
        detail={selectedDetail}
        loading={loadingDetail}
        canViewItems={canViewItems}
        onViewItems={openItems}
      />

      <SupplierFormModal
        opened={isFormModalOpen}
        onClose={handleCloseForm}
        editing={editingSupplier}
        saving={saving}
        onSave={handleSave}
      />

      <LinkedItemsModal
        opened={itemsOpened}
        onClose={closeItems}
        title="Itens Vinculados"
        subtitle={selectedDetail?.name}
        fetchPage={fetchLinkedItems}
      />

      <ActionConfirmModal
        opened={confirmOpened}
        onClose={closeConfirm}
        action={confirmAction as ActionConfirmType}
        title={CONFIRM_COPY[confirmAction].title}
        description={CONFIRM_COPY[confirmAction].description}
        confirmBtnId={`supplier-confirm-${confirmAction}-btn`}
        cancelBtnId="supplier-confirm-cancel-btn"
        loading={mutating}
        onConfirm={handleConfirmAction}
        itemDetails={
          confirmTarget
            ? {
                avatar: { name: confirmTarget.name },
                title: confirmTarget.name,
                subtitle: confirmTarget.cnpj
                  ? `CNPJ: ${confirmTarget.cnpj}`
                  : confirmTarget.contact?.email || undefined,
                badge: confirmTarget.city
                  ? `${confirmTarget.city.name}${confirmTarget.city.state ? ` / ${confirmTarget.city.state}` : ""}`
                  : undefined,
              }
            : undefined
        }
      />
    </Box>
  );
}
