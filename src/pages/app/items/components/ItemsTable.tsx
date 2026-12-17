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
import { FaEdit, FaEye, FaPause, FaPlay, FaSlidersH, FaTrash, FaUndo } from "react-icons/fa";
import type { ItemOutput } from "../../../../types/api.contracts";

interface ItemsTableProps {
  items: ItemOutput[];
  loading: boolean;
  canUpdate: boolean;
  canManageAttributes: boolean;
  canActivate: boolean;
  canDeactivate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (item: ItemOutput) => void;
  onEditAttributes: (item: ItemOutput) => void;
  onToggleActive: (item: ItemOutput) => void;
  onDelete: (item: ItemOutput) => void;
  onRestore: (item: ItemOutput) => void;
}

const SKELETON_ROWS = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"];
const SKELETON_COLS = ["c1", "c2", "c3", "c4", "c5", "c6"];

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

export function ItemsTable({
  items,
  loading,
  canUpdate,
  canManageAttributes,
  canActivate,
  canDeactivate,
  canDelete,
  canRestore,
  onViewDetail,
  onEdit,
  onEditAttributes,
  onToggleActive,
  onDelete,
  onRestore,
}: ItemsTableProps) {
  const rows = loading
    ? SKELETON_ROWS.map((rowKey) => <RowSkeleton key={rowKey} />)
    : items.map((item) => {
        const manufacturerName = item.manufacturer?.tradeName || item.manufacturer?.name;
        const supplierName = item.supplier?.tradeName || item.supplier?.name;

        return (
          <Table.Tr key={item.id} className="hover:bg-surface-hover transition-colors duration-150">
            <Table.Td>
              <Stack gap={2}>
                <Text size="sm" fw={500} c="var(--text-main)">
                  {item.name}
                </Text>
                <Group gap={8}>
                  <Text size="xs" c="var(--text-secondary)" style={{ fontFamily: "monospace" }}>
                    {item.identifier}
                  </Text>
                  {item.gtin && (
                    <Text size="xs" c="dimmed">
                      GTIN: {item.gtin}
                    </Text>
                  )}
                </Group>
              </Stack>
            </Table.Td>

            <Table.Td>
              {item.itemType ? (
                <Badge variant="light" size="sm" radius="sm" color="blue">
                  {item.itemType.title}
                </Badge>
              ) : (
                <Text size="sm" c="var(--text-secondary)">
                  —
                </Text>
              )}
            </Table.Td>

            <Table.Td>
              <Text size="sm" c="var(--text-secondary)">
                {item.unitSize
                  ? `${item.unitSize} ${item.unitOfMeasurement}`
                  : item.unitOfMeasurement}
              </Text>
            </Table.Td>

            <Table.Td>
              <Stack gap={1}>
                <Text size="sm" c="var(--text-secondary)">
                  {manufacturerName || "—"}
                </Text>
                {supplierName && (
                  <Text size="xs" c="dimmed">
                    Forn.: {supplierName}
                  </Text>
                )}
              </Stack>
            </Table.Td>

            <Table.Td>
              {item.isDeleted ? (
                <Badge variant="light" size="sm" radius="sm" color="red">
                  Excluído
                </Badge>
              ) : (
                <Badge
                  variant="light"
                  size="sm"
                  radius="sm"
                  color={item.isActive ? "green" : "gray"}
                >
                  {item.isActive ? "Ativo" : "Inativo"}
                </Badge>
              )}
            </Table.Td>

            <Table.Td>
              <Group gap={6} justify="flex-end">
                <Tooltip label="Ver detalhes" withArrow position="top">
                  <ActionIcon
                    id={`item-view-${item.id}`}
                    variant="subtle"
                    color="blue"
                    size="sm"
                    radius="md"
                    onClick={() => onViewDetail(item.id)}
                  >
                    <FaEye size={13} />
                  </ActionIcon>
                </Tooltip>

                {!item.isDeleted && canUpdate && (
                  <Tooltip label="Editar" withArrow position="top">
                    <ActionIcon
                      id={`item-edit-${item.id}`}
                      variant="subtle"
                      color="green"
                      size="sm"
                      radius="md"
                      onClick={() => onEdit(item)}
                    >
                      <FaEdit size={13} />
                    </ActionIcon>
                  </Tooltip>
                )}

                {!item.isDeleted && canManageAttributes && item.itemTypeId && (
                  <Tooltip label="Gerenciar atributos" withArrow position="top">
                    <ActionIcon
                      id={`item-attributes-${item.id}`}
                      variant="subtle"
                      color="violet"
                      size="sm"
                      radius="md"
                      onClick={() => onEditAttributes(item)}
                    >
                      <FaSlidersH size={12} />
                    </ActionIcon>
                  </Tooltip>
                )}

                {!item.isDeleted && item.isActive && canDeactivate && (
                  <Tooltip label="Desativar" withArrow position="top">
                    <ActionIcon
                      id={`item-deactivate-${item.id}`}
                      variant="subtle"
                      color="orange"
                      size="sm"
                      radius="md"
                      onClick={() => onToggleActive(item)}
                    >
                      <FaPause size={12} />
                    </ActionIcon>
                  </Tooltip>
                )}

                {!item.isDeleted && !item.isActive && canActivate && (
                  <Tooltip label="Ativar" withArrow position="top">
                    <ActionIcon
                      id={`item-activate-${item.id}`}
                      variant="subtle"
                      color="teal"
                      size="sm"
                      radius="md"
                      onClick={() => onToggleActive(item)}
                    >
                      <FaPlay size={12} />
                    </ActionIcon>
                  </Tooltip>
                )}

                {!item.isDeleted && canDelete && (
                  <Tooltip label="Excluir" withArrow position="top">
                    <ActionIcon
                      id={`item-delete-${item.id}`}
                      variant="subtle"
                      color="red"
                      size="sm"
                      radius="md"
                      onClick={() => onDelete(item)}
                    >
                      <FaTrash size={12} />
                    </ActionIcon>
                  </Tooltip>
                )}

                {item.isDeleted && canRestore && (
                  <Tooltip label="Restaurar" withArrow position="top">
                    <ActionIcon
                      id={`item-restore-${item.id}`}
                      variant="subtle"
                      color="teal"
                      size="sm"
                      radius="md"
                      onClick={() => onRestore(item)}
                    >
                      <FaUndo size={12} />
                    </ActionIcon>
                  </Tooltip>
                )}
              </Group>
            </Table.Td>
          </Table.Tr>
        );
      });

  return (
    <Paper radius="lg" className="bg-surface border border-border overflow-hidden">
      <Table striped highlightOnHover verticalSpacing="sm" horizontalSpacing="md" stickyHeader>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Item / Identificador
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Tipo
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Unidade
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Fabricante / Fornecedor
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Status
              </Text>
            </Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {!loading && items.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Box className="py-12 text-center">
                  <Text c="var(--text-secondary)" size="sm">
                    Nenhum item encontrado.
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
