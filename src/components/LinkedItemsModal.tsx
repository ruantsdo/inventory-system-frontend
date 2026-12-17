import {
  Badge,
  Box,
  Group,
  Modal,
  Pagination,
  Paper,
  ScrollArea,
  Skeleton,
  Stack,
  Table,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { useCallback, useEffect, useState } from "react";
import { FaBoxes } from "react-icons/fa";

export interface LinkedItemRow {
  id: string;
  name: string;
  identifier: string;
  gtin?: string | null;
  isActive: boolean;
}

export interface LinkedItemsPageResult {
  data: LinkedItemRow[];
  total: number;
  totalPages: number;
}

export interface LinkedItemsModalProps {
  opened: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  fetchPage: (page: number, limit: number) => Promise<LinkedItemsPageResult>;
}

const SKELETON_ROWS = ["r1", "r2", "r3", "r4", "r5"];
const SKELETON_COLS = ["c1", "c2", "c3", "c4"];
const PAGE_LIMIT = 20;

export function LinkedItemsModal({
  opened,
  onClose,
  title,
  subtitle,
  fetchPage,
}: LinkedItemsModalProps) {
  const [items, setItems] = useState<LinkedItemRow[]>([]);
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
        setItems(result.data);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      } catch {
        setItems([]);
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
      setItems([]);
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
    : items.map((item) => (
        <Table.Tr key={item.id} className="hover:bg-surface-hover transition-colors duration-150">
          <Table.Td>
            <Text size="sm" fw={500} c="var(--text-main)">
              {item.name}
            </Text>
          </Table.Td>
          <Table.Td>
            <Text size="sm" c="var(--text-secondary)" style={{ fontFamily: "monospace" }}>
              {item.identifier}
            </Text>
          </Table.Td>
          <Table.Td>
            <Text size="sm" c="var(--text-secondary)">
              {item.gtin || "—"}
            </Text>
          </Table.Td>
          <Table.Td>
            <Badge variant="light" radius="sm" color={item.isActive ? "green" : "gray"}>
              {item.isActive ? "Ativo" : "Inativo"}
            </Badge>
          </Table.Td>
        </Table.Tr>
      ));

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
            <FaBoxes size={14} />
          </ThemeIcon>
          <Stack gap={0}>
            <Text fw={700} c="var(--text-main)" size="sm">
              {title}
            </Text>
            {subtitle && (
              <Text size="xs" c="var(--text-secondary)">
                {subtitle}
              </Text>
            )}
          </Stack>
        </Group>
      }
      size="lg"
      radius="lg"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <Stack gap="md">
        <Paper radius="md" className="border border-border overflow-hidden">
          <Table striped highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>
                  <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                    Item
                  </Text>
                </Table.Th>
                <Table.Th>
                  <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                    Identificador
                  </Text>
                </Table.Th>
                <Table.Th>
                  <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                    GTIN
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
              {!loading && items.length === 0 ? (
                <Table.Tr>
                  <Table.Td colSpan={4}>
                    <Box className="py-10 text-center">
                      <Text size="sm" c="var(--text-secondary)">
                        Nenhum item vinculado encontrado.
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
              {total} {total === 1 ? "item encontrado" : "itens encontrados"}
            </Text>
            {totalPages > 1 && (
              <Pagination
                total={totalPages}
                value={page}
                onChange={loadPage}
                radius="md"
                size="sm"
                color="green"
              />
            )}
          </Group>
        )}
      </Stack>
    </Modal>
  );
}
