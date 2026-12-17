import { Alert, Box, Group, Pagination, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useCallback, useState } from "react";
import { FaExclamationTriangle, FaIndustry } from "react-icons/fa";
import {
  ActionConfirmModal,
  type ActionConfirmType,
  LinkedItemsModal,
  ResourcePageHeader,
} from "../../../components";
import * as manufacturersService from "../../../services/manufacturers";
import type { ManufacturerOutput } from "../../../types/api.contracts";
import { ManufacturerDetailModal } from "./components/ManufacturerDetailModal";
import { ManufacturerFormModal } from "./components/ManufacturerFormModal";
import { ManufacturersFilters } from "./components/ManufacturersFilters";
import { ManufacturersTable } from "./components/ManufacturersTable";
import { useManufacturers } from "./hooks/useManufacturers";

const CONFIRM_COPY: Record<
  "delete" | "deactivate" | "reactivate" | "restore",
  { title: string; description: string }
> = {
  delete: {
    title: "Remover fabricante?",
    description:
      "Esta ação removerá o fabricante da listagem ativa. Fabricantes com itens ou lotes vinculados não podem ser removidos.",
  },
  deactivate: {
    title: "Desativar fabricante?",
    description: "O fabricante ficará inativo para novos vínculos até ser reativado.",
  },
  reactivate: {
    title: "Ativar fabricante?",
    description: "O fabricante voltará a ficar ativo para operações no sistema.",
  },
  restore: {
    title: "Restaurar fabricante?",
    description: "O fabricante voltará a ficar disponível no catálogo do sistema.",
  },
};

export function ManufacturersPage() {
  const {
    manufacturers,
    page,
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
  } = useManufacturers();

  const [confirmOpened, { open: openConfirm, close: closeConfirm }] = useDisclosure(false);
  const [itemsOpened, { open: openItems, close: closeItems }] = useDisclosure(false);
  const [confirmTarget, setConfirmTarget] = useState<ManufacturerOutput | null>(null);
  const [confirmAction, setConfirmAction] = useState<
    "delete" | "deactivate" | "reactivate" | "restore"
  >("delete");

  const openConfirmation = (
    manufacturer: ManufacturerOutput,
    action: "delete" | "deactivate" | "reactivate" | "restore",
  ) => {
    setConfirmTarget(manufacturer);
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
      const res = await manufacturersService.getManufacturerItems(
        selectedDetail.id,
        targetPage,
        pageLimit,
      );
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
        icon={<FaIndustry size={20} color="var(--primary)" />}
        title="Controle de Fabricantes"
        description="Gerenciamento de fabricantes e itens vinculados"
        loading={loading}
        onRefresh={refetch}
        refreshBtnId="manufacturers-refresh-btn"
        createLabel="Novo Fabricante"
        createBtnId="manufacturers-create-btn"
        onCreateNew={handleOpenCreate}
        canCreate={canCreate}
      />

      <ManufacturersFilters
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
          title="Erro ao carregar fabricantes"
          color="red"
          variant="light"
          radius="md"
        >
          {error}
        </Alert>
      )}

      <ManufacturersTable
        manufacturers={manufacturers}
        loading={loading}
        canUpdate={canUpdate}
        canActivate={canActivate}
        canDeactivate={canDeactivate}
        canDelete={canDelete}
        canRestore={canRestore}
        onViewDetail={handleViewDetail}
        onEdit={handleOpenEdit}
        onToggleActive={(m) => openConfirmation(m, m.isActive ? "deactivate" : "reactivate")}
        onDelete={(m) => openConfirmation(m, "delete")}
        onRestore={(m) => openConfirmation(m, "restore")}
      />

      {!loading && manufacturers.length > 0 && (
        <Group justify="space-between" align="center">
          <Text size="sm" c="var(--text-secondary)">
            Página <strong>{page}</strong> · {manufacturers.length} registros exibidos
          </Text>

          {totalPages > 1 && (
            <Pagination
              id="manufacturers-pagination"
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

      <ManufacturerDetailModal
        opened={!!selectedDetail || loadingDetail}
        onClose={handleCloseDetail}
        detail={selectedDetail}
        loading={loadingDetail}
        canViewItems={canViewItems}
        onViewItems={openItems}
      />

      <ManufacturerFormModal
        opened={isFormModalOpen}
        onClose={handleCloseForm}
        editing={editingManufacturer}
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
        confirmBtnId={`manufacturer-confirm-${confirmAction}-btn`}
        cancelBtnId="manufacturer-confirm-cancel-btn"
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
