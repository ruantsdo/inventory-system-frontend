import {
  ActionIcon,
  Badge,
  Box,
  Group,
  Paper,
  Skeleton,
  Stack,
  Table,
  Text,
  Tooltip,
} from "@mantine/core";
import { FaEdit, FaEye, FaPause, FaPlay, FaTrash, FaUndo } from "react-icons/fa";
import { countries } from "../../../../enums";
import type { SupplierOutput } from "../../../../types/api.contracts";

interface SuppliersTableProps {
  suppliers: SupplierOutput[];
  loading: boolean;
  canUpdate: boolean;
  canActivate: boolean;
  canDeactivate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (supplier: SupplierOutput) => void;
  onToggleActive: (supplier: SupplierOutput) => void;
  onDelete: (supplier: SupplierOutput) => void;
  onRestore: (supplier: SupplierOutput) => void;
}

const SKELETON_ROWS = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"];
const SKELETON_COLS = ["c1", "c2", "c3", "c4", "c5", "c6", "c7"];

function RowSkeleton() {
  return (
    <Table.Tr>
      {SKELETON_COLS.map((colKey) => (
        <Table.Td key={colKey}>
          <Skeleton height={18} radius="sm" />
        </Table.Td>
      ))}
    </Table.Tr>
  );
}

function formatCurrency(value: number | string | null | undefined): string | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

interface SupplierRowProps {
  supplier: SupplierOutput;
  canUpdate: boolean;
  canActivate: boolean;
  canDeactivate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (supplier: SupplierOutput) => void;
  onToggleActive: (supplier: SupplierOutput) => void;
  onDelete: (supplier: SupplierOutput) => void;
  onRestore: (supplier: SupplierOutput) => void;
}

function SupplierRow({
  supplier: s,
  canUpdate,
  canActivate,
  canDeactivate,
  canDelete,
  canRestore,
  onViewDetail,
  onEdit,
  onToggleActive,
  onDelete,
  onRestore,
}: SupplierRowProps) {
  const countryLabel = countries.find((c) => c.value === s.country)?.label || s.country || "Brasil";
  const linkedTotal = (s._count?.items ?? 0) + (s._count?.batches ?? 0);
  const deleteTooltip =
    linkedTotal > 0 ? "Não é possível excluir um fornecedor com vínculos" : "Excluir";
  const minOrderLabel = formatCurrency(s.minOrderValue);
  const leadTimeLabel =
    s.defaultLeadTimeDays !== null && s.defaultLeadTimeDays !== undefined
      ? `${s.defaultLeadTimeDays} ${s.defaultLeadTimeDays === 1 ? "dia" : "dias"}`
      : null;

  return (
    <Table.Tr className="hover:bg-surface-hover transition-colors duration-150">
      <Table.Td>
        <Stack gap={1}>
          <Text size="sm" fw={500} c="var(--text-main)">
            {s.name}
          </Text>
          {s.tradeName && (
            <Text size="xs" c="var(--text-secondary)">
              {s.tradeName}
            </Text>
          )}
        </Stack>
      </Table.Td>

      <Table.Td>
        <Stack gap={1}>
          <Text size="sm" c="var(--text-secondary)">
            {s.cnpj || "—"}
          </Text>
          {s.country !== "BR" && (
            <Text size="xs" c="dimmed">
              {countryLabel}
            </Text>
          )}
        </Stack>
      </Table.Td>

      <Table.Td>
        <Stack gap={1}>
          <Text size="sm" c="var(--text-secondary)">
            {leadTimeLabel ? `Lead time: ${leadTimeLabel}` : "—"}
          </Text>
          {minOrderLabel && (
            <Text size="xs" c="dimmed">
              Mín.: {minOrderLabel}
            </Text>
          )}
        </Stack>
      </Table.Td>

      <Table.Td>
        {s.isDeleted ? (
          <Badge variant="light" size="sm" radius="sm" color="red">
            Excluído
          </Badge>
        ) : (
          <Badge variant="light" size="sm" radius="sm" color={s.isActive ? "green" : "gray"}>
            {s.isActive ? "Ativo" : "Inativo"}
          </Badge>
        )}
      </Table.Td>

      <Table.Td>
        <Text size="sm" c="var(--text-secondary)">
          {s.contact?.contactPerson || s.contact?.email || s.contact?.phone || "—"}
        </Text>
      </Table.Td>

      <Table.Td>
        <Text size="sm" c="var(--text-secondary)">
          {s._count
            ? `${s._count.items} ${s._count.items === 1 ? "item" : "itens"} · ${s._count.batches} lot${s._count.batches !== 1 ? "es" : "e"}`
            : "—"}
        </Text>
      </Table.Td>

      <Table.Td>
        <Group gap={6} justify="flex-end">
          <Tooltip label="Ver detalhes" withArrow position="top">
            <ActionIcon
              id={`supplier-view-${s.id}`}
              variant="subtle"
              color="blue"
              size="sm"
              radius="md"
              onClick={() => onViewDetail(s.id)}
            >
              <FaEye size={13} />
            </ActionIcon>
          </Tooltip>

          {!s.isDeleted && canUpdate && (
            <Tooltip label="Editar" withArrow position="top">
              <ActionIcon
                id={`supplier-edit-${s.id}`}
                variant="subtle"
                color="green"
                size="sm"
                radius="md"
                onClick={() => onEdit(s)}
              >
                <FaEdit size={13} />
              </ActionIcon>
            </Tooltip>
          )}

          {!s.isDeleted && s.isActive && canDeactivate && (
            <Tooltip label="Desativar" withArrow position="top">
              <ActionIcon
                id={`supplier-deactivate-${s.id}`}
                variant="subtle"
                color="orange"
                size="sm"
                radius="md"
                onClick={() => onToggleActive(s)}
              >
                <FaPause size={12} />
              </ActionIcon>
            </Tooltip>
          )}

          {!s.isDeleted && !s.isActive && canActivate && (
            <Tooltip label="Ativar" withArrow position="top">
              <ActionIcon
                id={`supplier-activate-${s.id}`}
                variant="subtle"
                color="teal"
                size="sm"
                radius="md"
                onClick={() => onToggleActive(s)}
              >
                <FaPlay size={12} />
              </ActionIcon>
            </Tooltip>
          )}

          {!s.isDeleted && canDelete && (
            <Tooltip label={deleteTooltip} withArrow position="top">
              <ActionIcon
                id={`supplier-delete-${s.id}`}
                variant="subtle"
                color="red"
                size="sm"
                radius="md"
                onClick={() => onDelete(s)}
              >
                <FaTrash size={12} />
              </ActionIcon>
            </Tooltip>
          )}

          {s.isDeleted && canRestore && (
            <Tooltip label="Restaurar" withArrow position="top">
              <ActionIcon
                id={`supplier-restore-${s.id}`}
                variant="subtle"
                color="teal"
                size="sm"
                radius="md"
                onClick={() => onRestore(s)}
              >
                <FaUndo size={12} />
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
      </Table.Td>
    </Table.Tr>
  );
}

export function SuppliersTable({
  suppliers,
  loading,
  canUpdate,
  canActivate,
  canDeactivate,
  canDelete,
  canRestore,
  onViewDetail,
  onEdit,
  onToggleActive,
  onDelete,
  onRestore,
}: SuppliersTableProps) {
  const rows = loading
    ? SKELETON_ROWS.map((rowKey) => <RowSkeleton key={rowKey} />)
    : suppliers.map((s) => (
        <SupplierRow
          key={s.id}
          supplier={s}
          canUpdate={canUpdate}
          canActivate={canActivate}
          canDeactivate={canDeactivate}
          canDelete={canDelete}
          canRestore={canRestore}
          onViewDetail={onViewDetail}
          onEdit={onEdit}
          onToggleActive={onToggleActive}
          onDelete={onDelete}
          onRestore={onRestore}
        />
      ));

  return (
    <Paper radius="lg" className="bg-surface border border-border overflow-hidden">
      <Table striped highlightOnHover verticalSpacing="sm" horizontalSpacing="md" stickyHeader>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Fornecedor
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                CNPJ / País
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Condições Comerciais
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Status
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Contato
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Itens / Lotes
              </Text>
            </Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {!loading && suppliers.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={7}>
                <Box className="py-12 text-center">
                  <Text c="var(--text-secondary)" size="sm">
                    Nenhum fornecedor encontrado.
                  </Text>
                </Box>
              </Table.Td>
            </Table.Tr>
          ) : (
            rows
          )}
        </Table.Tbody>
      </Table>
    </Paper>
  );
}
