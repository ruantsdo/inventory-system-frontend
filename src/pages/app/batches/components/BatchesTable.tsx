import {
  ActionIcon,
  Badge,
  Box,
  Group,
  Menu,
  Paper,
  Skeleton,
  Stack,
  Table,
  Text,
  Tooltip,
} from "@mantine/core";
import {
  FaBalanceScale,
  FaCalendarAlt,
  FaCalendarTimes,
  FaCheckCircle,
  FaEdit,
  FaEllipsisV,
  FaExchangeAlt,
  FaEye,
  FaShieldAlt,
  FaTrash,
  FaUndo,
} from "react-icons/fa";
import type { BatchOutput } from "../../../../types/api.contracts";
import {
  BATCH_STATUS_META,
  type BatchQuantityAction,
  type BatchStatusAction,
} from "../../../../types/batches";
import {
  canAdjustBatch,
  canEditBatch,
  canEditExpiredBatchDate,
  canReceiveBatch,
  canTransitionBatchStatus,
  formatBatchCurrency,
  formatBatchQuantity,
  formatDateOnlyToBr,
  getBatchExpirationState,
  getEffectiveBatchStatus,
} from "../../../../utils";

interface BatchPermissions {
  canUpdate: boolean;
  canUpdateExpiredDate: boolean;
  canDelete: boolean;
  canRestore: boolean;
  canReceive: boolean;
  canAdjust: boolean;
  canQuarantine: boolean;
  canRelease: boolean;
  canExpire: boolean;
}

interface BatchHandlers {
  onViewDetail: (id: string) => void;
  onEdit: (batch: BatchOutput) => void;
  onEditExpiredDate: (batch: BatchOutput) => void;
  onStatusAction: (batch: BatchOutput, action: BatchStatusAction) => void;
  onQuantityAction: (batch: BatchOutput, action: BatchQuantityAction) => void;
  onDelete: (batch: BatchOutput) => void;
  onRestore: (batch: BatchOutput) => void;
}

interface BatchesTableProps extends BatchPermissions, BatchHandlers {
  batches: BatchOutput[];
  loading: boolean;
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

function getLinkedTotal(batch: BatchOutput): number {
  const count = batch._count;
  if (!count) return 0;
  return count.inventory + count.movements + count.itemRequests;
}

function BatchStatusBadge({ batch }: { batch: BatchOutput }) {
  if (batch.isDeleted) {
    return (
      <Badge variant="light" color="red" radius="sm" size="sm">
        Excluído
      </Badge>
    );
  }
  const meta = BATCH_STATUS_META[getEffectiveBatchStatus(batch)];
  return (
    <Badge variant="light" color={meta.color} radius="sm" size="sm">
      {meta.label}
    </Badge>
  );
}

function BatchExpirationCell({ batch }: { batch: BatchOutput }) {
  if (!batch.expirationDate) {
    return (
      <Text size="sm" c="var(--text-secondary)">
        —
      </Text>
    );
  }
  const formatted = formatDateOnlyToBr(batch.expirationDate);
  const state = getBatchExpirationState(batch.expirationDate, batch.status);

  return (
    <Stack gap={2}>
      <Text size="sm" c={state === "expired" ? "red" : "var(--text-secondary)"}>
        {formatted}
      </Text>
      {state === "expired" && (
        <Badge variant="dot" color="red" size="xs">
          Vencido
        </Badge>
      )}
      {state === "expiring_soon" && (
        <Badge variant="dot" color="orange" size="xs">
          Vence em breve
        </Badge>
      )}
    </Stack>
  );
}

function BatchOriginCell({ batch }: { batch: BatchOutput }) {
  const manufacturer = batch.manufacturer?.name;
  const supplier = batch.supplier?.name;
  if (!manufacturer && !supplier) {
    return (
      <Text size="sm" c="var(--text-secondary)">
        —
      </Text>
    );
  }
  return (
    <Stack gap={1}>
      {manufacturer && (
        <Text size="xs" c="var(--text-secondary)">
          Fab.: {manufacturer}
        </Text>
      )}
      {supplier && (
        <Text size="xs" c="var(--text-secondary)">
          Forn.: {supplier}
        </Text>
      )}
    </Stack>
  );
}

interface BatchOperationsMenuProps {
  batch: BatchOutput;
  permissions: BatchPermissions;
  onStatusAction: BatchHandlers["onStatusAction"];
  onQuantityAction: BatchHandlers["onQuantityAction"];
}

function getAllowedOperations(batch: BatchOutput, permissions: BatchPermissions) {
  const allowReceive = permissions.canReceive && canReceiveBatch(batch);
  const allowAdjust = permissions.canAdjust && canAdjustBatch(batch);
  const allowRelease = permissions.canRelease && canTransitionBatchStatus(batch, "release");
  const allowQuarantine =
    permissions.canQuarantine && canTransitionBatchStatus(batch, "quarantine");
  const allowExpire = permissions.canExpire && canTransitionBatchStatus(batch, "expire");
  return {
    allowReceive,
    allowAdjust,
    allowRelease,
    allowQuarantine,
    allowExpire,
    hasAnyQuantity: allowReceive || allowAdjust,
    hasAnyStatus: allowRelease || allowQuarantine || allowExpire,
  };
}

function BatchOperationsMenu({
  batch,
  permissions,
  onStatusAction,
  onQuantityAction,
}: BatchOperationsMenuProps) {
  const ops = getAllowedOperations(batch, permissions);
  if (!ops.hasAnyQuantity && !ops.hasAnyStatus) return null;

  return (
    <Menu shadow="md" width={210} position="bottom-end" withinPortal>
      <Menu.Target>
        <Tooltip label="Operações do lote" withArrow position="top">
          <ActionIcon
            id={`batch-menu-${batch.id}`}
            variant="subtle"
            color="gray"
            size="sm"
            radius="md"
            aria-label="Operações do lote"
          >
            <FaEllipsisV size={12} />
          </ActionIcon>
        </Tooltip>
      </Menu.Target>
      <Menu.Dropdown>
        {ops.hasAnyQuantity && <Menu.Label>Quantidades</Menu.Label>}
        {ops.allowReceive && (
          <Menu.Item
            leftSection={<FaExchangeAlt size={12} />}
            onClick={() => onQuantityAction(batch, "receive")}
          >
            Atualizar recebimento
          </Menu.Item>
        )}
        {ops.allowAdjust && (
          <Menu.Item
            leftSection={<FaBalanceScale size={12} />}
            onClick={() => onQuantityAction(batch, "adjust")}
          >
            Ajustar contagem
          </Menu.Item>
        )}
        {ops.hasAnyQuantity && ops.hasAnyStatus && <Menu.Divider />}
        {ops.hasAnyStatus && <Menu.Label>Status</Menu.Label>}
        {ops.allowRelease && (
          <Menu.Item
            color="green"
            leftSection={<FaCheckCircle size={12} />}
            onClick={() => onStatusAction(batch, "release")}
          >
            Liberar lote
          </Menu.Item>
        )}
        {ops.allowQuarantine && (
          <Menu.Item
            color="orange"
            leftSection={<FaShieldAlt size={12} />}
            onClick={() => onStatusAction(batch, "quarantine")}
          >
            Colocar em quarentena
          </Menu.Item>
        )}
        {ops.allowExpire && (
          <Menu.Item
            color="red"
            leftSection={<FaCalendarTimes size={12} />}
            onClick={() => onStatusAction(batch, "expire")}
          >
            Marcar como vencido
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}

interface BatchActionsProps {
  batch: BatchOutput;
  permissions: BatchPermissions;
  handlers: BatchHandlers;
}

function BatchActions({ batch, permissions, handlers }: BatchActionsProps) {
  const deleteTooltip =
    getLinkedTotal(batch) > 0 ? "Não é possível excluir um lote com vínculos" : "Excluir";

  return (
    <Group gap={6} justify="flex-end">
      <Tooltip label="Ver detalhes" withArrow position="top">
        <ActionIcon
          id={`batch-view-${batch.id}`}
          variant="subtle"
          color="blue"
          size="sm"
          radius="md"
          onClick={() => handlers.onViewDetail(batch.id)}
        >
          <FaEye size={13} />
        </ActionIcon>
      </Tooltip>

      {canEditBatch(batch) && permissions.canUpdate && (
        <Tooltip label="Editar" withArrow position="top">
          <ActionIcon
            id={`batch-edit-${batch.id}`}
            variant="subtle"
            color="green"
            size="sm"
            radius="md"
            onClick={() => handlers.onEdit(batch)}
          >
            <FaEdit size={13} />
          </ActionIcon>
        </Tooltip>
      )}

      {canEditExpiredBatchDate(batch) && permissions.canUpdateExpiredDate && (
        <Tooltip label="Alterar data de validade" withArrow position="top">
          <ActionIcon
            id={`batch-edit-expired-date-${batch.id}`}
            variant="subtle"
            color="orange"
            size="sm"
            radius="md"
            onClick={() => handlers.onEditExpiredDate(batch)}
          >
            <FaCalendarAlt size={13} />
          </ActionIcon>
        </Tooltip>
      )}

      {!batch.isDeleted && (
        <BatchOperationsMenu
          batch={batch}
          permissions={permissions}
          onStatusAction={handlers.onStatusAction}
          onQuantityAction={handlers.onQuantityAction}
        />
      )}

      {!batch.isDeleted && permissions.canDelete && (
        <Tooltip label={deleteTooltip} withArrow position="top">
          <ActionIcon
            id={`batch-delete-${batch.id}`}
            variant="subtle"
            color="red"
            size="sm"
            radius="md"
            onClick={() => handlers.onDelete(batch)}
          >
            <FaTrash size={12} />
          </ActionIcon>
        </Tooltip>
      )}

      {batch.isDeleted && permissions.canRestore && (
        <Tooltip label="Restaurar" withArrow position="top">
          <ActionIcon
            id={`batch-restore-${batch.id}`}
            variant="subtle"
            color="teal"
            size="sm"
            radius="md"
            onClick={() => handlers.onRestore(batch)}
          >
            <FaUndo size={12} />
          </ActionIcon>
        </Tooltip>
      )}
    </Group>
  );
}

function BatchRow({ batch, permissions, handlers }: BatchActionsProps) {
  const unit = batch.item?.unitOfMeasurement;
  const costLabel = formatBatchCurrency(batch.unitCost);

  return (
    <Table.Tr className="hover:bg-surface-hover transition-colors duration-150">
      <Table.Td>
        <Stack gap={1}>
          <Text size="sm" fw={600} ff="monospace" c="var(--text-main)">
            {batch.batchCode || "Sem código"}
          </Text>
          {batch.item && (
            <Text size="xs" c="var(--text-secondary)">
              {batch.item.name} · {batch.item.identifier}
            </Text>
          )}
        </Stack>
      </Table.Td>

      <Table.Td>
        <BatchExpirationCell batch={batch} />
      </Table.Td>

      <Table.Td>
        <Stack gap={1}>
          <Text size="sm" c="var(--text-main)" fw={500}>
            {formatBatchQuantity(batch.quantityAvailable, unit)} /{" "}
            {formatBatchQuantity(batch.quantityReceived)}
          </Text>
          {costLabel && (
            <Text size="xs" c="var(--text-secondary)">
              Custo un.: {costLabel}
            </Text>
          )}
        </Stack>
      </Table.Td>

      <Table.Td>
        <BatchOriginCell batch={batch} />
      </Table.Td>

      <Table.Td>
        <BatchStatusBadge batch={batch} />
      </Table.Td>

      <Table.Td>
        <BatchActions batch={batch} permissions={permissions} handlers={handlers} />
      </Table.Td>
    </Table.Tr>
  );
}

export function BatchesTable(props: BatchesTableProps) {
  const permissions: BatchPermissions = {
    canUpdate: props.canUpdate,
    canUpdateExpiredDate: props.canUpdateExpiredDate,
    canDelete: props.canDelete,
    canRestore: props.canRestore,
    canReceive: props.canReceive,
    canAdjust: props.canAdjust,
    canQuarantine: props.canQuarantine,
    canRelease: props.canRelease,
    canExpire: props.canExpire,
  };

  const handlers: BatchHandlers = {
    onViewDetail: props.onViewDetail,
    onEdit: props.onEdit,
    onEditExpiredDate: props.onEditExpiredDate,
    onStatusAction: props.onStatusAction,
    onQuantityAction: props.onQuantityAction,
    onDelete: props.onDelete,
    onRestore: props.onRestore,
  };

  const rows = props.loading
    ? SKELETON_ROWS.map((key) => <RowSkeleton key={key} />)
    : props.batches.map((batch) => (
        <BatchRow key={batch.id} batch={batch} permissions={permissions} handlers={handlers} />
      ));

  return (
    <Paper radius="lg" className="bg-surface border border-border overflow-hidden">
      <Table striped highlightOnHover verticalSpacing="sm" horizontalSpacing="md" stickyHeader>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Lote / Item
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Validade
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Saldo / Recebido
              </Text>
            </Table.Th>
            <Table.Th>
              <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                Origem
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
          {!props.loading && props.batches.length === 0 ? (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Box className="py-12 text-center">
                  <Text c="var(--text-secondary)" size="sm">
                    Nenhum lote encontrado para os filtros selecionados.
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
