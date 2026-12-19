import { Alert, Box, Group, Pagination, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useState } from "react";
import { FaExclamationTriangle, FaMapMarkerAlt } from "react-icons/fa";
import {
  ActionConfirmModal,
  type ActionConfirmType,
  ResourcePageHeader,
} from "../../../components";
import type { LocationOutput } from "../../../types/api.contracts";
import { LocationDetailModal } from "./components/LocationDetailModal";
import { LocationFormModal } from "./components/LocationFormModal";
import { LocationsFilters } from "./components/LocationsFilters";
import { LocationsTable } from "./components/LocationsTable";
import { useLocations } from "./hooks/useLocations";

type LocationConfirmAction = "delete" | "deactivate" | "reactivate" | "restore";

const CONFIRM_COPY: Record<LocationConfirmAction, { title: string; description: string }> = {
  delete: {
    title: "Remover local de estoque?",
    description:
      "Esta ação removerá o local da listagem ativa. Locais com estoque, movimentações ou solicitações vinculadas não podem ser removidos.",
  },
  deactivate: {
    title: "Desativar local de estoque?",
    description: "O local ficará inativo para novas operações até ser reativado.",
  },
  reactivate: {
    title: "Ativar local de estoque?",
    description: "O local voltará a ficar ativo para operações na unidade.",
  },
  restore: {
    title: "Restaurar local de estoque?",
    description: "O local voltará a ficar disponível na listagem da unidade.",
  },
};

export function LocationsPage() {
  const {
    locations,
    page,
    totalPages,
    search,
    facilityId,
    isActive,
    includeDeleted,
    sortBy,
    sortOrder,
    selectedDetail,
    loadingDetail,
    editingLocation,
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
    activeFacilityName,
    isGlobalContext,
    facilityOptions,
    handlePageChange,
    handleSearchChange,
    handleFacilityFilterChange,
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
  } = useLocations();

  const [confirmOpened, { open: openConfirm, close: closeConfirm }] = useDisclosure(false);
  const [confirmTarget, setConfirmTarget] = useState<LocationOutput | null>(null);
  const [confirmAction, setConfirmAction] = useState<LocationConfirmAction>("delete");

  const openConfirmation = (location: LocationOutput, action: LocationConfirmAction) => {
    setConfirmTarget(location);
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
        icon={<FaMapMarkerAlt size={20} color="var(--primary)" />}
        title="Locais de Estoque"
        description="Gerenciamento de locais físicos de armazenamento por unidade"
        loading={loading}
        onRefresh={refetch}
        refreshBtnId="locations-refresh-btn"
        createLabel="Novo Local"
        createBtnId="locations-create-btn"
        onCreateNew={handleOpenCreate}
        canCreate={canCreate}
      />

      <LocationsFilters
        search={search}
        onSearchChange={handleSearchChange}
        isGlobalContext={isGlobalContext}
        facilityId={facilityId}
        facilityOptions={facilityOptions}
        onFacilityFilterChange={handleFacilityFilterChange}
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
          title="Erro ao carregar locais de estoque"
          color="red"
          variant="light"
          radius="md"
        >
          {error}
        </Alert>
      )}

      <LocationsTable
        locations={locations}
        loading={loading}
        canUpdate={canUpdate}
        canActivate={canActivate}
        canDeactivate={canDeactivate}
        canDelete={canDelete}
        canRestore={canRestore}
        onViewDetail={handleViewDetail}
        onEdit={handleOpenEdit}
        onToggleActive={(location) =>
          openConfirmation(location, location.isActive ? "deactivate" : "reactivate")
        }
        onDelete={(location) => openConfirmation(location, "delete")}
        onRestore={(location) => openConfirmation(location, "restore")}
      />

      {!loading && locations.length > 0 && (
        <Group justify="space-between" align="center">
          <Text size="sm" c="var(--text-secondary)">
            Página <strong>{page}</strong> · {locations.length} registros exibidos
          </Text>

          {totalPages > 1 && (
            <Pagination
              id="locations-pagination"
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

      <LocationDetailModal
        opened={!!selectedDetail || loadingDetail}
        onClose={handleCloseDetail}
        detail={selectedDetail}
        loading={loadingDetail}
      />

      <LocationFormModal
        opened={isFormModalOpen}
        onClose={handleCloseForm}
        editing={editingLocation}
        saving={saving}
        isGlobalContext={isGlobalContext}
        activeFacilityName={activeFacilityName}
        facilityOptions={facilityOptions}
        onSave={handleSave}
      />

      <ActionConfirmModal
        opened={confirmOpened}
        onClose={closeConfirm}
        action={confirmAction as ActionConfirmType}
        title={CONFIRM_COPY[confirmAction].title}
        description={CONFIRM_COPY[confirmAction].description}
        confirmBtnId={`location-confirm-${confirmAction}-btn`}
        cancelBtnId="location-confirm-cancel-btn"
        loading={mutating}
        onConfirm={handleConfirmAction}
        itemDetails={
          confirmTarget
            ? {
                avatar: { name: confirmTarget.name || confirmTarget.code },
                title: confirmTarget.code,
                subtitle: confirmTarget.name || undefined,
                badge: confirmTarget.facility?.name || undefined,
              }
            : undefined
        }
      />
    </Box>
  );
}
