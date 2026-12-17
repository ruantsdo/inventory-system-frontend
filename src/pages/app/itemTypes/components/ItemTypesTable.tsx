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
import { FaEdit, FaEye, FaTrash, FaUndo } from "react-icons/fa";
import type { ItemTypeOutput } from "../../../../types/api.contracts";

interface ItemTypesTableProps {
  itemTypes: ItemTypeOutput[];
  loading: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (itemType: ItemTypeOutput) => void;
  onDelete: (itemType: ItemTypeOutput) => void;
  onRestore: (itemType: ItemTypeOutput) => void;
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

interface ItemTypeRowProps {
  itemType: ItemTypeOutput;
  canUpdate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (itemType: ItemTypeOutput) => void;
  onDelete: (itemType: ItemTypeOutput) => void;
  onRestore: (itemType: ItemTypeOutput) => void;
}

function ItemTypeRow({
  itemType,
  canUpdate,
  canDelete,
  canRestore,
  onViewDetail,
  onEdit,
  onDelete,
  onRestore,
}: ItemTypeRowProps) {
  const schemaEntries = itemType.attributesSchema ? Object.values(itemType.attributesSchema) : [];
  const requiredCount = schemaEntries.filter((field) => field.required).length;
  const linkedCount = itemType._count?.items ?? 0;
  const deleteTooltip =
    linkedCount > 0 ? "Não é possível excluir um tipo com itens vinculados" : "Excluir";

  return (
    <Table.Tr className="hover:bg-surface-hover transition-colors duration-150">
      <Table.Td>
        <Stack gap={2}>
          <Text size="sm" fw={500} c="var(--text-main)">
            {itemType.title}
          </Text>
          <Text size="xs" c="var(--text-secondary)" style={{ fontFamily: "monospace" }}>
            {itemType.slug}
          </Text>
        </Stack>
      </Table.Td>

      <Table.Td>
        <Text size="sm" c="var(--text-secondary)" lineClamp={2} maw={320}>
          {itemType.description || "—"}
        </Text>
      </Table.Td>

      <Table.Td>
        {schemaEntries.length === 0 ? (
          <Text size="sm" c="var(--text-secondary)">
            Nenhum
          </Text>
        ) : (
          <Group gap={6}>
            <Badge variant="light" size="sm" radius="sm" color="blue">
              {schemaEntries.length} {schemaEntries.length === 1 ? "campo" : "campos"}
            </Badge>
            {requiredCount > 0 && (
              <Badge variant="light" size="sm" radius="sm" color="orange">
                {requiredCount} obrig.
              </Badge>
            )}
          </Group>
        )}
      </Table.Td>

      <Table.Td>
        <Text size="sm" c="var(--text-secondary)">
          {itemType._count ? `${linkedCount} ${linkedCount === 1 ? "item" : "itens"}` : "—"}
        </Text>
      </Table.Td>

      <Table.Td>
        <Badge variant="light" size="sm" radius="sm" color={itemType.isDeleted ? "red" : "green"}>
          {itemType.isDeleted ? "Excluído" : "Ativo"}
        </Badge>
      </Table.Td>

      <Table.Td>
        <Group gap={6} justify="flex-end">
          <Tooltip label="Ver detalhes" withArrow position="top">
            <ActionIcon
              id={`item-type-view-${itemType.id}`}
              variant="subtle"
              color="blue"
              size="sm"
              radius="md"
              onClick={() => onViewDetail(itemType.id)}
            >
              <FaEye size={13} />
            </ActionIcon>
          </Tooltip>

          {!itemType.isDeleted && canUpdate && (
            <Tooltip label="Editar" withArrow position="top">
              <ActionIcon
                id={`item-type-edit-${itemType.id}`}
                variant="subtle"
                color="green"
                size="sm"
                radius="md"
                onClick={() => onEdit(itemType)}
              >
                <FaEdit size={13} />
              </ActionIcon>
            </Tooltip>
          )}

          {!itemType.isDeleted && canDelete && (
            <Tooltip label={deleteTooltip} withArrow position="top">
              <ActionIcon
                id={`item-type-delete-${itemType.id}`}
                variant="subtle"
                color="red"
                size="sm"
                radius="md"
                onClick={() => onDelete(itemType)}
              >
                <FaTrash size={13} />
              </ActionIcon>
            </Tooltip>
          )}

          {itemType.isDeleted && canRestore && (
            <Tooltip label="Restaurar" withArrow position="top">
              <ActionIcon
                id={`item-type-restore-${itemType.id}`}
                variant="subtle"
                color="teal"
                size="sm"
                radius="md"
                onClick={() => onRestore(itemType)}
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

export function ItemTypesTable({
  itemTypes,
  loading,
  canUpdate,
  canDelete,
  canRestore,
  onViewDetail,
  onEdit,
  onDelete,
  onRestore,
}: ItemTypesTableProps) {
  const rows = loading
    ? SKELETON_ROWS.map((rowKey) => <RowSkeleton key={rowKey} />)
    : itemTypes.map((itemType) => (
        <ItemTypeRow
          key={itemType.id}
          itemType={itemType}
          canUpdate={canUpdate}
          canDelete={canDelete}
          canRestore={canRestore}
          onViewDetail={onViewDetail}
          onEdit={onEdit}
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
                Tipo / Slug
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Descrição
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Atributos
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Itens Vinculados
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
          {!loading && itemTypes.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Box className="py-12 text-center">
                  <Text c="var(--text-secondary)" size="sm">
                    Nenhum tipo de item encontrado.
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
