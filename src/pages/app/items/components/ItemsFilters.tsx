import { Box, Button, Select, Switch, TextInput } from "@mantine/core";
import { FaSearch, FaTimes } from "react-icons/fa";
import { useDebouncedSearch } from "../../../../hooks/useDebouncedSearch";
import type { ItemSortBy, ItemSortOrder } from "../../../../stores/app/items";

interface SelectOption {
  value: string;
  label: string;
}

interface ItemsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  itemTypeId?: string;
  onItemTypeChange: (value: string | null) => void;
  itemTypeOptions: SelectOption[];
  showItemTypeFilter: boolean;
  manufacturerId?: string;
  onManufacturerChange: (value: string | null) => void;
  manufacturerOptions: SelectOption[];
  showManufacturerFilter: boolean;
  supplierId?: string;
  onSupplierChange: (value: string | null) => void;
  supplierOptions: SelectOption[];
  showSupplierFilter: boolean;
  isActiveFilter: string | null;
  onIsActiveChange: (value: string | null) => void;
  sortBy: ItemSortBy;
  sortOrder: ItemSortOrder;
  onSortChange: (sortBy: ItemSortBy, sortOrder: ItemSortOrder) => void;
  canRestore: boolean;
  includeDeleted: boolean;
  onIncludeDeletedChange: (value: boolean) => void;
  onResetFilters: () => void;
}

const SORT_OPTIONS = [
  { value: "name:asc", label: "Nome (A–Z)" },
  { value: "name:desc", label: "Nome (Z–A)" },
  { value: "identifier:asc", label: "Identificador (A–Z)" },
  { value: "createdAt:desc", label: "Mais recentes" },
  { value: "updatedAt:desc", label: "Atualizados recentemente" },
];

export function ItemsFilters({
  search,
  onSearchChange,
  itemTypeId,
  onItemTypeChange,
  itemTypeOptions,
  showItemTypeFilter,
  manufacturerId,
  onManufacturerChange,
  manufacturerOptions,
  showManufacturerFilter,
  supplierId,
  onSupplierChange,
  supplierOptions,
  showSupplierFilter,
  isActiveFilter,
  onIsActiveChange,
  sortBy,
  sortOrder,
  onSortChange,
  canRestore,
  includeDeleted,
  onIncludeDeletedChange,
  onResetFilters,
}: ItemsFiltersProps) {
  const { localSearch, setLocalSearch, clearLocalSearch } = useDebouncedSearch(
    search,
    onSearchChange,
  );

  const currentSort = `${sortBy}:${sortOrder}`;
  const hasActiveFilters = Boolean(
    localSearch ||
      itemTypeId ||
      manufacturerId ||
      supplierId ||
      isActiveFilter ||
      includeDeleted ||
      currentSort !== "name:asc",
  );

  const handleSortSelect = (value: string | null) => {
    if (!value) {
      onSortChange("name", "asc");
      return;
    }
    const [nextSortBy, nextSortOrder] = value.split(":") as [ItemSortBy, ItemSortOrder];
    onSortChange(nextSortBy, nextSortOrder);
  };

  return (
    <Box className="flex flex-col sm:flex-row gap-3 items-start sm:items-center flex-wrap">
      <TextInput
        id="items-search-input"
        placeholder="Buscar por nome, identificador ou GTIN..."
        leftSection={<FaSearch size={13} />}
        value={localSearch}
        onChange={(e) => setLocalSearch(e.currentTarget.value)}
        radius="md"
        style={{ minWidth: 280 }}
      />

      {showItemTypeFilter && (
        <Select
          id="items-type-filter"
          placeholder="Todos os tipos"
          data={itemTypeOptions}
          value={itemTypeId ?? null}
          onChange={onItemTypeChange}
          searchable
          clearable
          radius="md"
          style={{ minWidth: 185 }}
        />
      )}

      {showManufacturerFilter && (
        <Select
          id="items-manufacturer-filter"
          placeholder="Todos os fabricantes"
          data={manufacturerOptions}
          value={manufacturerId ?? null}
          onChange={onManufacturerChange}
          searchable
          clearable
          radius="md"
          style={{ minWidth: 195 }}
        />
      )}

      {showSupplierFilter && (
        <Select
          id="items-supplier-filter"
          placeholder="Todos os fornecedores"
          data={supplierOptions}
          value={supplierId ?? null}
          onChange={onSupplierChange}
          searchable
          clearable
          radius="md"
          style={{ minWidth: 195 }}
        />
      )}

      <Select
        id="items-status-filter"
        placeholder="Todos os status"
        data={[
          { value: "true", label: "Ativos" },
          { value: "false", label: "Inativos" },
        ]}
        value={isActiveFilter}
        onChange={onIsActiveChange}
        clearable
        radius="md"
        style={{ minWidth: 150 }}
      />

      <Select
        id="items-sort-select"
        data={SORT_OPTIONS}
        value={currentSort}
        onChange={handleSortSelect}
        radius="md"
        style={{ minWidth: 185 }}
      />

      {canRestore && (
        <Switch
          id="items-include-deleted-switch"
          label="Exibir excluídos"
          checked={includeDeleted}
          onChange={(e) => onIncludeDeletedChange(e.currentTarget.checked)}
        />
      )}

      {hasActiveFilters && (
        <Button
          id="items-clear-filters-btn"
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
