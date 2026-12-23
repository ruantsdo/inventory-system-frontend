import { Box, Button, Select, Switch, TextInput, Tooltip } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useMemo } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";
import { useDebouncedSearch } from "../../../../hooks/useDebouncedSearch";
import type { BatchSortBy, BatchSortOrder } from "../../../../stores/app/batches";
import { BATCH_STATUS_META, type BatchStatusType } from "../../../../types/batches";

interface SelectOption {
  value: string;
  label: string;
}

interface BatchesFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: BatchStatusType | undefined;
  onStatusChange: (value: string | null) => void;
  canViewItems: boolean;
  itemId: string | undefined;
  itemOptions: SelectOption[];
  onItemChange: (value: string | null) => void;
  canViewManufacturers: boolean;
  manufacturerId: string | undefined;
  manufacturerOptions: SelectOption[];
  onManufacturerChange: (value: string | null) => void;
  canViewSuppliers: boolean;
  supplierId: string | undefined;
  supplierOptions: SelectOption[];
  onSupplierChange: (value: string | null) => void;
  expiringAfter: string | null;
  onExpiringAfterChange: (value: string | null) => void;
  expiringBefore: string | null;
  onExpiringBeforeChange: (value: string | null) => void;
  onlyAvailable: boolean;
  onOnlyAvailableChange: (value: boolean) => void;
  canRestore: boolean;
  includeDeleted: boolean;
  onIncludeDeletedChange: (value: boolean) => void;
  sortBy: BatchSortBy;
  sortOrder: BatchSortOrder;
  onSortChange: (sortBy: BatchSortBy, sortOrder: BatchSortOrder) => void;
  onResetFilters: () => void;
}

const STATUS_OPTIONS = Object.entries(BATCH_STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const SORT_OPTIONS = [
  { value: "expirationDate:asc", label: "Validade (mais próximos)" },
  { value: "expirationDate:desc", label: "Validade (mais distantes)" },
  { value: "batchCode:asc", label: "Código (A–Z)" },
  { value: "quantityAvailable:asc", label: "Menor saldo" },
  { value: "quantityAvailable:desc", label: "Maior saldo" },
  { value: "createdAt:desc", label: "Mais recentes" },
];

export function BatchesFilters(props: BatchesFiltersProps) {
  const { localSearch, setLocalSearch, clearLocalSearch } = useDebouncedSearch(
    props.search,
    props.onSearchChange,
  );

  const statusOptions = useMemo(
    () =>
      STATUS_OPTIONS.map((opt) => ({
        ...opt,
        disabled: props.onlyAvailable && (opt.value === "EXPIRED" || opt.value === "CONSUMED"),
      })),
    [props.onlyAvailable],
  );

  const currentSort = `${props.sortBy}:${props.sortOrder}`;
  const hasActiveFilters = Boolean(
    localSearch ||
      props.status ||
      props.itemId ||
      props.manufacturerId ||
      props.supplierId ||
      props.expiringAfter ||
      props.expiringBefore ||
      !props.onlyAvailable ||
      props.includeDeleted ||
      currentSort !== "expirationDate:asc",
  );

  const handleSortSelect = (value: string | null) => {
    if (!value) {
      props.onSortChange("expirationDate", "asc");
      return;
    }
    const [nextSortBy, nextSortOrder] = value.split(":") as [BatchSortBy, BatchSortOrder];
    props.onSortChange(nextSortBy, nextSortOrder);
  };

  return (
    <Box className="flex flex-col gap-3">
      <Box className="flex flex-col sm:flex-row gap-3 items-start sm:items-center flex-wrap">
        <TextInput
          id="batches-search-input"
          placeholder="Buscar por código do lote ou item..."
          leftSection={<FaSearch size={13} />}
          value={localSearch}
          onChange={(e) => setLocalSearch(e.currentTarget.value)}
          radius="md"
          style={{ minWidth: 280 }}
        />

        <Select
          id="batches-status-filter"
          placeholder="Todos os status"
          data={statusOptions}
          value={props.status ?? null}
          onChange={props.onStatusChange}
          clearable
          radius="md"
          style={{ minWidth: 170 }}
        />

        {props.canViewItems && (
          <Select
            id="batches-item-filter"
            placeholder="Todos os itens"
            data={props.itemOptions}
            value={props.itemId ?? null}
            onChange={props.onItemChange}
            searchable
            clearable
            radius="md"
            style={{ minWidth: 220 }}
          />
        )}

        {props.canViewManufacturers && (
          <Select
            id="batches-manufacturer-filter"
            placeholder="Todos os fabricantes"
            data={props.manufacturerOptions}
            value={props.manufacturerId ?? null}
            onChange={props.onManufacturerChange}
            searchable
            clearable
            radius="md"
            style={{ minWidth: 200 }}
          />
        )}

        {props.canViewSuppliers && (
          <Select
            id="batches-supplier-filter"
            placeholder="Todos os fornecedores"
            data={props.supplierOptions}
            value={props.supplierId ?? null}
            onChange={props.onSupplierChange}
            searchable
            clearable
            radius="md"
            style={{ minWidth: 200 }}
          />
        )}
      </Box>

      <Box className="flex flex-col sm:flex-row gap-3 items-start sm:items-center flex-wrap">
        <DateInput
          id="batches-expiring-after"
          placeholder="Vence após (DD/MM/AAAA)"
          valueFormat="DD/MM/YYYY"
          value={props.expiringAfter}
          onChange={props.onExpiringAfterChange}
          clearable
          radius="md"
          style={{ minWidth: 195 }}
        />

        <DateInput
          id="batches-expiring-before"
          placeholder="Vence até (DD/MM/AAAA)"
          valueFormat="DD/MM/YYYY"
          value={props.expiringBefore}
          onChange={props.onExpiringBeforeChange}
          clearable
          radius="md"
          style={{ minWidth: 195 }}
        />

        <Select
          id="batches-sort-select"
          data={SORT_OPTIONS}
          value={currentSort}
          onChange={handleSortSelect}
          radius="md"
          style={{ minWidth: 215 }}
        />

        <Tooltip
          label="Exibe apenas lotes com saldo e dentro da validade. Desative para listar todos os lotes, inclusive vencidos e sem saldo."
          withArrow
          position="top"
        >
          <span>
            <Switch
              id="batches-only-available-switch"
              label="Apenas disponíveis"
              checked={props.onlyAvailable}
              onChange={(e) => props.onOnlyAvailableChange(e.currentTarget.checked)}
            />
          </span>
        </Tooltip>

        {props.canRestore && (
          <Switch
            id="batches-include-deleted-switch"
            label="Exibir excluídos"
            checked={props.includeDeleted}
            onChange={(e) => props.onIncludeDeletedChange(e.currentTarget.checked)}
          />
        )}

        {hasActiveFilters && (
          <Button
            id="batches-clear-filters-btn"
            variant="subtle"
            leftSection={<FaTimes size={12} />}
            radius="md"
            onClick={() => {
              clearLocalSearch();
              props.onResetFilters();
            }}
            color="gray"
          >
            Limpar filtros
          </Button>
        )}
      </Box>
    </Box>
  );
}
