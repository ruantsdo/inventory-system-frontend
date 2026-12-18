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
import type { ManufacturerOutput } from "../../../../types/api.contracts";

interface ManufacturersTableProps {
  manufacturers: ManufacturerOutput[];
  loading: boolean;
  canUpdate: boolean;
  canActivate: boolean;
  canDeactivate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (manufacturer: ManufacturerOutput) => void;
  onToggleActive: (manufacturer: ManufacturerOutput) => void;
  onDelete: (manufacturer: ManufacturerOutput) => void;
  onRestore: (manufacturer: ManufacturerOutput) => void;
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

interface ManufacturerRowProps {
  manufacturer: ManufacturerOutput;
  canUpdate: boolean;
  canActivate: boolean;
  canDeactivate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (manufacturer: ManufacturerOutput) => void;
  onToggleActive: (manufacturer: ManufacturerOutput) => void;
  onDelete: (manufacturer: ManufacturerOutput) => void;
  onRestore: (manufacturer: ManufacturerOutput) => void;
}

function ManufacturerRow({
  manufacturer: m,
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
}: ManufacturerRowProps) {
  const countryLabel = countries.find((c) => c.value === m.country)?.label || m.country || "Brasil";
  const linkedTotal = (m._count?.items ?? 0) + (m._count?.batches ?? 0);
  const deleteTooltip =
    linkedTotal > 0 ? "Não é possível excluir um fabricante com vínculos" : "Excluir";

  return (
    <Table.Tr className="hover:bg-surface-hover transition-colors duration-150">
      <Table.Td>
        <Stack gap={1}>
          <Text size="sm" fw={500} c="var(--text-main)">
            {m.name}
          </Text>
          {m.tradeName && (
            <Text size="xs" c="var(--text-secondary)">
              {m.tradeName}
            </Text>
          )}
        </Stack>
      </Table.Td>

      <Table.Td>
        <Stack gap={1}>
          <Text size="sm" c="var(--text-secondary)">
            {m.cnpj || "—"}
          </Text>
          {m.country !== "BR" && (
            <Text size="xs" c="dimmed">
              {countryLabel}
            </Text>
          )}
        </Stack>
      </Table.Td>

      <Table.Td>
        <Text size="sm" c="var(--text-secondary)">
          {m.city ? `${m.city.name}${m.city.state ? ` / ${m.city.state}` : ""}` : countryLabel}
        </Text>
      </Table.Td>

      <Table.Td>
        {m.isDeleted ? (
          <Badge variant="light" size="sm" radius="sm" color="red">
            Excluído
          </Badge>
        ) : (
          <Badge variant="light" size="sm" radius="sm" color={m.isActive ? "green" : "gray"}>
            {m.isActive ? "Ativo" : "Inativo"}
          </Badge>
        )}
      </Table.Td>

      <Table.Td>
        <Text size="sm" c="var(--text-secondary)">
          {m.contact?.contactPerson || m.contact?.email || m.contact?.phone || "—"}
        </Text>
      </Table.Td>

      <Table.Td>
        <Text size="sm" c="var(--text-secondary)">
          {m._count
            ? `${m._count.items} ${m._count.items === 1 ? "item" : "itens"} · ${m._count.batches} lot${m._count.batches !== 1 ? "es" : "e"}`
            : "—"}
        </Text>
      </Table.Td>

      <Table.Td>
        <Group gap={6} justify="flex-end">
          <Tooltip label="Ver detalhes" withArrow position="top">
            <ActionIcon
              id={`manufacturer-view-${m.id}`}
              variant="subtle"
              color="blue"
              size="sm"
              radius="md"
              onClick={() => onViewDetail(m.id)}
            >
              <FaEye size={13} />
            </ActionIcon>
          </Tooltip>

          {!m.isDeleted && canUpdate && (
            <Tooltip label="Editar" withArrow position="top">
              <ActionIcon
                id={`manufacturer-edit-${m.id}`}
                variant="subtle"
                color="green"
                size="sm"
                radius="md"
                onClick={() => onEdit(m)}
              >
                <FaEdit size={13} />
              </ActionIcon>
            </Tooltip>
          )}

          {!m.isDeleted && m.isActive && canDeactivate && (
            <Tooltip label="Desativar" withArrow position="top">
              <ActionIcon
                id={`manufacturer-deactivate-${m.id}`}
                variant="subtle"
                color="orange"
                size="sm"
                radius="md"
                onClick={() => onToggleActive(m)}
              >
                <FaPause size={12} />
              </ActionIcon>
            </Tooltip>
          )}

          {!m.isDeleted && !m.isActive && canActivate && (
            <Tooltip label="Ativar" withArrow position="top">
              <ActionIcon
                id={`manufacturer-activate-${m.id}`}
                variant="subtle"
                color="teal"
                size="sm"
                radius="md"
                onClick={() => onToggleActive(m)}
              >
                <FaPlay size={12} />
              </ActionIcon>
            </Tooltip>
          )}

          {!m.isDeleted && canDelete && (
            <Tooltip label={deleteTooltip} withArrow position="top">
              <ActionIcon
                id={`manufacturer-delete-${m.id}`}
                variant="subtle"
                color="red"
                size="sm"
                radius="md"
                onClick={() => onDelete(m)}
              >
                <FaTrash size={12} />
              </ActionIcon>
            </Tooltip>
          )}

          {m.isDeleted && canRestore && (
            <Tooltip label="Restaurar" withArrow position="top">
              <ActionIcon
                id={`manufacturer-restore-${m.id}`}
                variant="subtle"
                color="teal"
                size="sm"
                radius="md"
                onClick={() => onRestore(m)}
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

export function ManufacturersTable({
  manufacturers,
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
}: ManufacturersTableProps) {
  const rows = loading
    ? SKELETON_ROWS.map((rowKey) => <RowSkeleton key={rowKey} />)
    : manufacturers.map((m) => (
        <ManufacturerRow
          key={m.id}
          manufacturer={m}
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
                Fabricante
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                CNPJ / País
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Localização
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
          {!loading && manufacturers.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={7}>
                <Box className="py-12 text-center">
                  <Text c="var(--text-secondary)" size="sm">
                    Nenhum fabricante encontrado.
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
