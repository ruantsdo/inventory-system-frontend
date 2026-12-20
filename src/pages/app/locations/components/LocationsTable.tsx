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
import type { LocationOutput } from "../../../../types/api.contracts";

interface LocationsTableProps {
  locations: LocationOutput[];
  loading: boolean;
  canUpdate: boolean;
  canActivate: boolean;
  canDeactivate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (location: LocationOutput) => void;
  onToggleActive: (location: LocationOutput) => void;
  onDelete: (location: LocationOutput) => void;
  onRestore: (location: LocationOutput) => void;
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

function getLinkedTotal(location: LocationOutput): number {
  const count = location._count;
  if (!count) return 0;
  return count.inventory + count.movements + count.itemRequests;
}

function formatLocationLinks(count: LocationOutput["_count"]): string {
  if (!count) return "—";
  const inventoryText = `${count.inventory} estoque`;
  const movementsText = `${count.movements} movimentaç${count.movements === 1 ? "ão" : "ões"}`;
  const requestsText = `${count.itemRequests} solicitaç${count.itemRequests === 1 ? "ão" : "ões"}`;
  return `${inventoryText} · ${movementsText} · ${requestsText}`;
}

function LocationStatusBadge({ location }: { location: LocationOutput }) {
  if (location.isDeleted) {
    return (
      <Badge variant="light" color="red" radius="sm" size="sm">
        Excluído
      </Badge>
    );
  }
  return (
    <Badge variant="light" color={location.isActive ? "green" : "gray"} radius="sm" size="sm">
      {location.isActive ? "Ativo" : "Inativo"}
    </Badge>
  );
}

interface LocationActionsProps {
  location: LocationOutput;
  canUpdate: boolean;
  canActivate: boolean;
  canDeactivate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (location: LocationOutput) => void;
  onToggleActive: (location: LocationOutput) => void;
  onDelete: (location: LocationOutput) => void;
  onRestore: (location: LocationOutput) => void;
}

function LocationToggleAction({
  location,
  canActivate,
  canDeactivate,
  onToggleActive,
}: Pick<LocationActionsProps, "location" | "canActivate" | "canDeactivate" | "onToggleActive">) {
  if (location.isActive && canDeactivate) {
    return (
      <Tooltip label="Desativar" withArrow position="top">
        <ActionIcon
          variant="subtle"
          color="orange"
          size="sm"
          radius="md"
          onClick={() => onToggleActive(location)}
          aria-label={`Desativar ${location.code}`}
        >
          <FaPause size={12} />
        </ActionIcon>
      </Tooltip>
    );
  }
  if (!location.isActive && canActivate) {
    return (
      <Tooltip label="Ativar" withArrow position="top">
        <ActionIcon
          variant="subtle"
          color="teal"
          size="sm"
          radius="md"
          onClick={() => onToggleActive(location)}
          aria-label={`Ativar ${location.code}`}
        >
          <FaPlay size={12} />
        </ActionIcon>
      </Tooltip>
    );
  }
  return null;
}

function LocationActions({
  location,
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
}: LocationActionsProps) {
  const deleteTooltip =
    getLinkedTotal(location) > 0 ? "Não é possível excluir um local com vínculos" : "Excluir";

  return (
    <Group gap={6} justify="flex-end">
      <Tooltip label="Ver detalhes" withArrow position="top">
        <ActionIcon
          variant="subtle"
          color="blue"
          size="sm"
          radius="md"
          onClick={() => onViewDetail(location.id)}
          aria-label={`Ver detalhes de ${location.code}`}
        >
          <FaEye size={13} />
        </ActionIcon>
      </Tooltip>

      {!location.isDeleted && canUpdate && (
        <Tooltip label="Editar" withArrow position="top">
          <ActionIcon
            variant="subtle"
            color="green"
            size="sm"
            radius="md"
            onClick={() => onEdit(location)}
            aria-label={`Editar ${location.code}`}
          >
            <FaEdit size={13} />
          </ActionIcon>
        </Tooltip>
      )}

      {!location.isDeleted && (
        <LocationToggleAction
          location={location}
          canActivate={canActivate}
          canDeactivate={canDeactivate}
          onToggleActive={onToggleActive}
        />
      )}

      {!location.isDeleted && canDelete && (
        <Tooltip label={deleteTooltip} withArrow position="top">
          <ActionIcon
            variant="subtle"
            color="red"
            size="sm"
            radius="md"
            onClick={() => onDelete(location)}
            aria-label={`Excluir ${location.code}`}
          >
            <FaTrash size={12} />
          </ActionIcon>
        </Tooltip>
      )}

      {location.isDeleted && canRestore && (
        <Tooltip label="Restaurar" withArrow position="top">
          <ActionIcon
            variant="subtle"
            color="teal"
            size="sm"
            radius="md"
            onClick={() => onRestore(location)}
            aria-label={`Restaurar ${location.code}`}
          >
            <FaUndo size={12} />
          </ActionIcon>
        </Tooltip>
      )}
    </Group>
  );
}

interface LocationRowProps {
  location: LocationOutput;
  canUpdate: boolean;
  canActivate: boolean;
  canDeactivate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  onViewDetail: (id: string) => void;
  onEdit: (location: LocationOutput) => void;
  onToggleActive: (location: LocationOutput) => void;
  onDelete: (location: LocationOutput) => void;
  onRestore: (location: LocationOutput) => void;
}

function LocationRow(props: LocationRowProps) {
  const { location } = props;
  return (
    <Table.Tr className="hover:bg-surface-hover transition-colors duration-150">
      <Table.Td>
        <Stack gap={1}>
          <Text size="sm" fw={600} ff="monospace" c="var(--text-main)">
            {location.code}
          </Text>
          {location.name && (
            <Text size="xs" c="var(--text-secondary)">
              {location.name}
            </Text>
          )}
        </Stack>
      </Table.Td>

      <Table.Td>
        <Text size="sm" c="var(--text-secondary)">
          {location.facility?.name ?? "—"}
        </Text>
      </Table.Td>

      <Table.Td style={{ maxWidth: 260 }}>
        {location.description ? (
          <Tooltip label={location.description} multiline w={280} withArrow>
            <Text size="sm" c="var(--text-secondary)" lineClamp={1}>
              {location.description}
            </Text>
          </Tooltip>
        ) : (
          <Text size="sm" c="var(--text-secondary)">
            —
          </Text>
        )}
      </Table.Td>

      <Table.Td>
        <LocationStatusBadge location={location} />
      </Table.Td>

      <Table.Td>
        <Text size="sm" c="var(--text-secondary)">
          {formatLocationLinks(location._count)}
        </Text>
      </Table.Td>

      <Table.Td>
        <LocationActions
          location={location}
          canUpdate={props.canUpdate}
          canActivate={props.canActivate}
          canDeactivate={props.canDeactivate}
          canDelete={props.canDelete}
          canRestore={props.canRestore}
          onViewDetail={props.onViewDetail}
          onEdit={props.onEdit}
          onToggleActive={props.onToggleActive}
          onDelete={props.onDelete}
          onRestore={props.onRestore}
        />
      </Table.Td>
    </Table.Tr>
  );
}

export function LocationsTable({
  locations,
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
}: LocationsTableProps) {
  const rows = loading
    ? SKELETON_ROWS.map((key) => <RowSkeleton key={key} />)
    : locations.map((location) => (
        <LocationRow
          key={location.id}
          location={location}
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
                Código / Nome
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Unidade
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Descrição
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Status
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Vínculos
              </Text>
            </Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {!loading && locations.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Box className="py-12 text-center">
                  <Text c="var(--text-secondary)" size="sm">
                    Nenhum local de estoque encontrado para os filtros selecionados.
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
