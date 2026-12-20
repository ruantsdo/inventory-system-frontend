import { Box, Button, Select, Switch, TextInput } from "@mantine/core";
import { FaSearch, FaTimes } from "react-icons/fa";
import { useDebouncedSearch } from "../../../../hooks/useDebouncedSearch";
import type { LocationSortBy, LocationSortOrder } from "../../../../stores/app/locations";

interface LocationsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  isGlobalContext: boolean;
  facilityId: string | undefined;
  facilityOptions: { value: string; label: string }[];
  onFacilityFilterChange: (value: string | null) => void;
  isActiveFilter: string | null;
  onIsActiveFilterChange: (value: string | null) => void;
  sortBy: LocationSortBy;
  sortOrder: LocationSortOrder;
  onSortChange: (sortBy: LocationSortBy, sortOrder: LocationSortOrder) => void;
  canRestore: boolean;
  includeDeleted: boolean;
  onIncludeDeletedChange: (value: boolean) => void;
  onResetFilters: () => void;
}

const SORT_OPTIONS = [
  { value: "code:asc", label: "Código (A–Z)" },
  { value: "code:desc", label: "Código (Z–A)" },
  { value: "name:asc", label: "Nome (A–Z)" },
  { value: "name:desc", label: "Nome (Z–A)" },
  { value: "createdAt:desc", label: "Mais recentes" },
  { value: "updatedAt:desc", label: "Atualizados recentemente" },
];

export function LocationsFilters({
  search,
  onSearchChange,
  isGlobalContext,
  facilityId,
  facilityOptions,
  onFacilityFilterChange,
  isActiveFilter,
  onIsActiveFilterChange,
  sortBy,
  sortOrder,
  onSortChange,
  canRestore,
  includeDeleted,
  onIncludeDeletedChange,
  onResetFilters,
}: LocationsFiltersProps) {
  const { localSearch, setLocalSearch, clearLocalSearch } = useDebouncedSearch(
    search,
    onSearchChange,
  );

  const currentSort = `${sortBy}:${sortOrder}`;
  const hasActiveFilters = Boolean(
    localSearch || facilityId || isActiveFilter || includeDeleted || currentSort !== "code:asc",
  );

  const handleSortSelect = (value: string | null) => {
    if (!value) {
      onSortChange("code", "asc");
      return;
    }
    const [nextSortBy, nextSortOrder] = value.split(":") as [LocationSortBy, LocationSortOrder];
    onSortChange(nextSortBy, nextSortOrder);
  };

  return (
    <Box className="flex flex-col sm:flex-row gap-3 items-start sm:items-center flex-wrap">
      <TextInput
        id="locations-search-input"
        placeholder="Buscar por código ou nome..."
        leftSection={<FaSearch size={13} />}
        value={localSearch}
        onChange={(e) => setLocalSearch(e.currentTarget.value)}
        radius="md"
        style={{ minWidth: 280 }}
      />

      {isGlobalContext && (
        <Select
          id="locations-facility-filter"
          placeholder="Todas as unidades"
          data={facilityOptions}
          value={facilityId ?? null}
          onChange={onFacilityFilterChange}
          searchable
          clearable
          radius="md"
          style={{ minWidth: 220 }}
        />
      )}

      <Select
        id="locations-status-filter"
        placeholder="Todos os status"
        data={[
          { value: "true", label: "Ativos" },
          { value: "false", label: "Inativos" },
        ]}
        value={isActiveFilter}
        onChange={onIsActiveFilterChange}
        clearable
        radius="md"
        style={{ minWidth: 160 }}
      />

      <Select
        id="locations-sort-select"
        data={SORT_OPTIONS}
        value={currentSort}
        onChange={handleSortSelect}
        radius="md"
        style={{ minWidth: 210 }}
      />

      {canRestore && (
        <Switch
          id="locations-include-deleted-switch"
          label="Exibir excluídos"
          checked={includeDeleted}
          onChange={(e) => onIncludeDeletedChange(e.currentTarget.checked)}
        />
      )}

      {hasActiveFilters && (
        <Button
          id="locations-clear-search-btn"
          variant="subtle"
          leftSection={<FaTimes size={12} />}
          radius="md"
          onClick={() => {
            clearLocalSearch();
            onResetFilters();
          }}
          color="gray"
        >
          Limpar filtros
        </Button>
      )}
    </Box>
  );
}
