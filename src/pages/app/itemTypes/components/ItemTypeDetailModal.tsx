import {
  Badge,
  Box,
  Button,
  Divider,
  Group,
  Loader,
  Modal,
  Paper,
  ScrollArea,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { FaBoxes, FaClock, FaSlidersH, FaTags } from "react-icons/fa";
import { DetailInfoRow, DetailSectionHeader } from "../../../../components";
import { ATTRIBUTE_FIELD_TYPE_META, type ItemTypeOutput } from "../../../../types/itemTypes";
import { formatTimestampToBrDateTime } from "../../../../utils/date.utils";

interface ItemTypeDetailModalProps {
  opened: boolean;
  onClose: () => void;
  detail: ItemTypeOutput | null;
  loading: boolean;
  canViewItems: boolean;
  onViewItems: () => void;
}

export function ItemTypeDetailModal({
  opened,
  onClose,
  detail,
  loading,
  canViewItems,
  onViewItems,
}: ItemTypeDetailModalProps) {
  const linkedCount = detail?._count?.items ?? 0;
  const schemaEntries = detail?.attributesSchema ? Object.entries(detail.attributesSchema) : [];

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
            <FaTags size={14} />
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            Detalhes do Tipo de Item
          </Text>
        </Group>
      }
      size="lg"
      radius="lg"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      {loading && (
        <Box className="flex items-center justify-center py-16">
          <Loader size="md" />
        </Box>
      )}

      {!loading && detail && (
        <Stack gap="lg">
          <Box>
            <Group justify="space-between" align="center" mb="sm">
              <DetailSectionHeader icon={<FaTags size={12} />} label="Dados Gerais" />
              <Badge
                variant="light"
                size="md"
                radius="sm"
                color={detail.isDeleted ? "red" : "green"}
              >
                {detail.isDeleted ? "Excluído" : "Ativo"}
              </Badge>
            </Group>
            <Stack gap="xs">
              <DetailInfoRow label="Título" value={detail.title} />
              <DetailInfoRow
                label="Slug"
                value={
                  <Text size="xs" fw={500} style={{ fontFamily: "monospace" }}>
                    {detail.slug}
                  </Text>
                }
              />
              <DetailInfoRow label="Descrição" value={detail.description} />
              <DetailInfoRow
                label="Itens vinculados"
                value={`${linkedCount} ${linkedCount === 1 ? "item" : "itens"}`}
              />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader
              icon={<FaSlidersH size={12} />}
              label={`Esquema de Atributos (${schemaEntries.length})`}
            />
            {schemaEntries.length === 0 ? (
              <Text size="xs" c="var(--text-secondary)">
                Nenhum atributo dinâmico definido para este tipo de item.
              </Text>
            ) : (
              <Paper radius="md" className="border border-border overflow-hidden">
                <Table striped verticalSpacing="xs" horizontalSpacing="sm">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>
                        <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                          Rótulo / Chave
                        </Text>
                      </Table.Th>
                      <Table.Th>
                        <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                          Tipo
                        </Text>
                      </Table.Th>
                      <Table.Th>
                        <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                          Obrigatório
                        </Text>
                      </Table.Th>
                      <Table.Th>
                        <Text size="xs" tt="uppercase" fw={700} c="var(--text-secondary)">
                          Opções
                        </Text>
                      </Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {schemaEntries.map(([key, def]) => (
                      <Table.Tr key={key}>
                        <Table.Td>
                          <Stack gap={0}>
                            <Text size="xs" fw={600} c="var(--text-main)">
                              {def.label}
                            </Text>
                            <Text
                              size="xs"
                              c="var(--text-secondary)"
                              style={{ fontFamily: "monospace" }}
                            >
                              {key}
                            </Text>
                          </Stack>
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="light" size="xs" color="blue">
                            {ATTRIBUTE_FIELD_TYPE_META[def.type]?.label ?? def.type}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="light" size="xs" color={def.required ? "orange" : "gray"}>
                            {def.required ? "Sim" : "Não"}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Text size="xs" c="var(--text-secondary)">
                            {def.options && def.options.length > 0 ? def.options.join(", ") : "—"}
                          </Text>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Paper>
            )}
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader icon={<FaClock size={12} />} label="Registro e Auditoria" />
            <Stack gap="xs">
              <DetailInfoRow
                label="Criado em"
                value={formatTimestampToBrDateTime(detail.createdAt)}
              />
              <DetailInfoRow
                label="Atualizado em"
                value={formatTimestampToBrDateTime(detail.updatedAt)}
              />
              {detail.deletedAt && (
                <DetailInfoRow
                  label="Excluído em"
                  value={formatTimestampToBrDateTime(detail.deletedAt)}
                />
              )}
            </Stack>
          </Box>

          <Group justify="flex-end" pt="xs">
            {canViewItems && (
              <Tooltip
                label={
                  linkedCount === 0
                    ? "Este tipo não possui itens vinculados"
                    : "Visualizar itens vinculados"
                }
                withArrow
              >
                <Button
                  id="item-type-view-linked-items-btn"
                  variant="light"
                  leftSection={<FaBoxes size={13} />}
                  disabled={linkedCount === 0}
                  onClick={onViewItems}
                  radius="md"
                >
                  Ver Itens Vinculados ({linkedCount})
                </Button>
              </Tooltip>
            )}
          </Group>
        </Stack>
      )}
    </Modal>
  );
}
