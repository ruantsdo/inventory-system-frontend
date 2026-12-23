import {
  Badge,
  Box,
  Group,
  Modal,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  Table,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { useCallback, useEffect, useState } from "react";
import { FaLayerGroup } from "react-icons/fa";
import type { ItemBatchRow, PaginatedItemBatchesOutput } from "../../../../types/api.contracts";
import { BATCH_STATUS_META } from "../../../../types/batches";
import {
  formatBatchQuantity,
  formatDateOnlyToBr,
  getEffectiveBatchStatus,
} from "../../../../utils";

interface ItemBatchesModalProps {
  opened: boolean;
  onClose: () => void;
  itemName?: string;
  unitOfMeasurement?: string;
  fetchPage: (page: number, limit: number) => Promise<PaginatedItemBatchesOutput>;
}

const SKELETON_ROWS = ["r1", "r2", "r3", "r4", "r5"];
const SKELETON_COLS = ["c1", "c2", "c3", "c4", "c5"];
const PAGE_LIMIT = 20;

function BatchOriginText({ batch }: { batch: ItemBatchRow }) {
  const manufacturer = batch.manufacturer?.name;
  const supplier = batch.supplier?.name;
  if (!manufacturer && !supplier) {
    return (
      <Text size="xs" c="var(--text-secondary)">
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

export function ItemBatchesModal({
  opened,
  onClose,
  itemName,
  unitOfMeasurement,
  fetchPage,
}: ItemBatchesModalProps) {
  const [batches, setBatches] = useState<ItemBatchRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadPage = useCallback(
    async (targetPage: number) => {
      setLoading(true);
      setPage(targetPage);
      try {
        const result = await fetchPage(targetPage, PAGE_LIMIT);
        setBatches(result.data);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      } catch {
        setBatches([]);
        setTotal(0);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    },
    [fetchPage],
  );

  useEffect(() => {
    if (opened) {
      loadPage(1);
    } else {
      setBatches([]);
      setTotal(0);
      setPage(1);
      setTotalPages(0);
    }
  }, [opened, loadPage]);

  const rows = loading
    ? SKELETON_ROWS.map((rowKey) => (
        <Table.Tr key={rowKey}>
          {SKELETON_COLS.map((colKey) => (
            <Table.Td key={colKey}>
              <Skeleton height={18} radius="sm" />
            </Table.Td>
          ))}
        </Table.Tr>
      ))
    : batches.map((batch) => {
        const meta = BATCH_STATUS_META[getEffectiveBatchStatus(batch)];
        return (
          <Table.Tr
            key={batch.id}
            className="hover:bg-surface-hover transition-colors duration-150"
          >
            <Table.Td>
              <Text size="sm" ff="monospace" fw={500} c="var(--text-main)">
                {batch.batchCode || "Sem código"}
              </Text>
            </Table.Td>
            <Table.Td>
              <Text size="sm" c="var(--text-secondary)">
                {batch.expirationDate ? formatDateOnlyToBr(batch.expirationDate) : "—"}
              </Text>
            </Table.Td>
            <Table.Td>
              <Text size="sm" c="var(--text-main)">
                {formatBatchQuantity(batch.quantityAvailable, unitOfMeasurement)} /{" "}
                {formatBatchQuantity(batch.quantityReceived)}
              </Text>
            </Table.Td>
            <Table.Td>
              <BatchOriginText batch={batch} />
            </Table.Td>
            <Table.Td>
              <Badge
                variant="light"
                color={batch.isDeleted ? "red" : meta.color}
                size="sm"
                radius="sm"
              >
                {batch.isDeleted ? "Excluído" : meta.label}
              </Badge>
            </Table.Td>
          </Table.Tr>
        );
      });

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <ThemeIcon
            size="md"
            radius="md"
            style={{ background: "var(--primary)" }}
            variant="filled"
          >
            <FaLayerGroup size={14} />
          </ThemeIcon>
          <Box>
            <Text fw={700} c="var(--text-main)">
              Lotes do Item
            </Text>
            {itemName && (
              <Text size="xs" c="var(--text-secondary)">
                {itemName}
              </Text>
            )}
          </Box>
        </Group>
      }
      size="xl"
      radius="lg"
    >
      <Stack gap="md">
        <Paper radius="lg" className="bg-surface border border-border overflow-hidden">
          <Table striped highlightOnHover verticalSpacing="sm" horizontalSpacing="md" stickyHeader>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>
                  <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                    Código do Lote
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
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {!loading && batches.length === 0 ? (
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <Box className="py-10 text-center">
                      <Text size="sm" c="var(--text-secondary)">
                        Nenhum lote encontrado para este item.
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

        {!loading && total > 0 && (
          <Group justify="space-between" align="center">
            <Text size="xs" c="var(--text-secondary)">
              {total} {total === 1 ? "lote encontrado" : "lotes encontrados"}
            </Text>
            {totalPages > 1 && (
              <Pagination
                total={totalPages}
                value={page}
                onChange={loadPage}
                size="sm"
                radius="md"
                color="green"
              />
            )}
          </Group>
        )}
      </Stack>
    </Modal>
  );
}
