import { Box, Button, Select, Switch, TextInput } from "@mantine/core";
import { FaSearch, FaTimes } from "react-icons/fa";
import { useDebouncedSearch } from "../../../../hooks/useDebouncedSearch";
import type {
  ManufacturerSortBy,
  ManufacturerSortOrder,
} from "../../../../stores/app/manufacturers";

interface ManufacturersFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  isActiveFilter: string | null;
  onIsActiveFilterChange: (value: string | null) => void;
  sortBy: ManufacturerSortBy;
  sortOrder: ManufacturerSortOrder;
  onSortChange: (sortBy: ManufacturerSortBy, sortOrder: ManufacturerSortOrder) => void;
  canRestore: boolean;
  includeDeleted: boolean;
  onIncludeDeletedChange: (value: boolean) => void;
  onResetFilters: () => void;
}

const SORT_OPTIONS = [
  { value: "name:asc", label: "Razão Social (A–Z)" },
  { value: "name:desc", label: "Razão Social (Z–A)" },
  { value: "tradeName:asc", label: "Nome Fantasia (A–Z)" },
  { value: "createdAt:desc", label: "Mais recentes" },
  { value: "createdAt:asc", label: "Mais antigos" },
];

export function ManufacturersFilters({
  search,
  onSearchChange,
  isActiveFilter,
  onIsActiveFilterChange,
  sortBy,
  sortOrder,
  onSortChange,
  canRestore,
  includeDeleted,
  onIncludeDeletedChange,
  onResetFilters,
}: ManufacturersFiltersProps) {
  const { localSearch, setLocalSearch, clearLocalSearch } = useDebouncedSearch(
    search,
    onSearchChange,
  );

  const currentSort = `${sortBy}:${sortOrder}`;
  const hasActiveFilters = Boolean(
    localSearch || isActiveFilter || includeDeleted || currentSort !== "name:asc",
  );

  const handleSortSelect = (value: string | null) => {
    if (!value) {
      onSortChange("name", "asc");
      return;
    }
    const [nextSortBy, nextSortOrder] = value.split(":") as [
      ManufacturerSortBy,
      ManufacturerSortOrder,
    ];
    onSortChange(nextSortBy, nextSortOrder);
  };

  return (
    <Box className="flex flex-col sm:flex-row gap-3 items-start sm:items-center flex-wrap">
      <TextInput
        id="manufacturers-search-input"
        placeholder="Buscar por nome, marca ou CNPJ..."
        leftSection={<FaSearch size={13} />}
        value={localSearch}
        onChange={(e) => setLocalSearch(e.currentTarget.value)}
        radius="md"
        style={{ minWidth: 300 }}
      />

      <Select
        id="manufacturers-status-filter"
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
        id="manufacturers-sort-select"
        data={SORT_OPTIONS}
        value={currentSort}
        onChange={handleSortSelect}
        radius="md"
        style={{ minWidth: 185 }}
      />

      {canRestore && (
        <Switch
          id="manufacturers-include-deleted-switch"
          label="Exibir excluídos"
          checked={includeDeleted}
          onChange={(e) => onIncludeDeletedChange(e.currentTarget.checked)}
        />
      )}

      {hasActiveFilters && (
        <Button
          id="manufacturers-clear-search-btn"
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
