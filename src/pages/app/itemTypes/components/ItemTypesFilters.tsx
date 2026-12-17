import { Box, Button, Select, Switch, TextInput } from "@mantine/core";
import { FaSearch, FaTimes } from "react-icons/fa";
import { useDebouncedSearch } from "../../../../hooks/useDebouncedSearch";
import type { ItemTypeSortBy, SortOrder } from "../../../../stores/app/itemTypes";

interface ItemTypesFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  sortBy: ItemTypeSortBy;
  sortOrder: SortOrder;
  onSortChange: (sortBy: ItemTypeSortBy, sortOrder: SortOrder) => void;
  canRestore: boolean;
  includeDeleted: boolean;
  onIncludeDeletedChange: (value: boolean) => void;
  onResetFilters: () => void;
}

const SORT_OPTIONS = [
  { value: "title:asc", label: "Título (A–Z)" },
  { value: "title:desc", label: "Título (Z–A)" },
  { value: "slug:asc", label: "Slug (A–Z)" },
  { value: "createdAt:desc", label: "Mais recentes" },
  { value: "createdAt:asc", label: "Mais antigos" },
];

export function ItemTypesFilters({
  search,
  onSearchChange,
  sortBy,
  sortOrder,
  onSortChange,
  canRestore,
  includeDeleted,
  onIncludeDeletedChange,
  onResetFilters,
}: ItemTypesFiltersProps) {
  const { localSearch, setLocalSearch, clearLocalSearch } = useDebouncedSearch(
    search,
    onSearchChange,
  );

  const currentSort = `${sortBy}:${sortOrder}`;
  const hasActiveFilters = Boolean(localSearch || includeDeleted || currentSort !== "title:asc");

  const handleSortSelect = (value: string | null) => {
    if (!value) {
      onSortChange("title", "asc");
      return;
    }
    const [nextSortBy, nextSortOrder] = value.split(":") as [ItemTypeSortBy, SortOrder];
    onSortChange(nextSortBy, nextSortOrder);
  };

  return (
    <Box className="flex flex-col sm:flex-row gap-3 items-start sm:items-center flex-wrap">
      <TextInput
        id="item-types-search-input"
        placeholder="Buscar por título ou slug..."
        leftSection={<FaSearch size={13} />}
        value={localSearch}
        onChange={(e) => setLocalSearch(e.currentTarget.value)}
        radius="md"
        style={{ minWidth: 280 }}
      />

      <Select
        id="item-types-sort-select"
        data={SORT_OPTIONS}
        value={currentSort}
        onChange={handleSortSelect}
        radius="md"
        style={{ minWidth: 180 }}
      />

      {canRestore && (
        <Switch
          id="item-types-include-deleted-switch"
          label="Exibir excluídos"
          checked={includeDeleted}
          onChange={(e) => onIncludeDeletedChange(e.currentTarget.checked)}
        />
      )}

      {hasActiveFilters && (
        <Button
          id="item-types-clear-filters-btn"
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
