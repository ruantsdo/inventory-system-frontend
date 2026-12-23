import {
  Badge,
  Box,
  Button,
  Divider,
  Group,
  Loader,
  Modal,
  ScrollArea,
  Stack,
  Text,
  ThemeIcon,
  Tooltip,
} from "@mantine/core";
import { useEffect, useState } from "react";
import { FaBoxes, FaClock, FaIndustry, FaLayerGroup, FaSlidersH } from "react-icons/fa";
import { DetailInfoRow, DetailSectionHeader } from "../../../../components";
import type { AttributesSchema, ItemOutput } from "../../../../types/api.contracts";
import {
  formatDateOnlyToBr,
  formatTimestampToBrDateTime,
} from "../../../../utils/date.utils";

interface ItemDetailModalProps {
  opened: boolean;
  onClose: () => void;
  detail: ItemOutput | null;
  loading: boolean;
  canViewBatches: boolean;
  onViewBatches: () => void;
  resolveItemTypeSchema: (itemTypeId: string) => Promise<AttributesSchema | null>;
}

function formatAttributeValue(value: unknown, type?: AttributesSchema[string]["type"]): string {
  if (value === undefined || value === null || value === "") return "—";
  if (type === "boolean" || typeof value === "boolean") {
    return value ? "Sim" : "Não";
  }
  if (type === "date") {
    return formatDateOnlyToBr(String(value)) || String(value);
  }
  return String(value);
}

function formatPartyName(party?: { name: string; tradeName: string | null } | null): string | null {
  if (!party) return null;
  return party.tradeName ? `${party.name} (${party.tradeName})` : party.name;
}

export function ItemDetailModal({
  opened,
  onClose,
  detail,
  loading,
  canViewBatches,
  onViewBatches,
  resolveItemTypeSchema,
}: ItemDetailModalProps) {
  const [fetchedSchema, setFetchedSchema] = useState<{
    typeId: string;
    schema: AttributesSchema | null;
  } | null>(null);

  const itemTypeId = detail?.itemTypeId ?? null;

  useEffect(() => {
    if (!opened || !itemTypeId) {
      return;
    }

    let cancelled = false;
    resolveItemTypeSchema(itemTypeId).then((schema) => {
      if (!cancelled) {
        setFetchedSchema({ typeId: itemTypeId, schema });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [opened, itemTypeId, resolveItemTypeSchema]);

  const resolvedSchema =
    itemTypeId && fetchedSchema?.typeId === itemTypeId ? fetchedSchema.schema : null;

  const attributeEntries = detail?.attributes ? Object.entries(detail.attributes) : [];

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
          <Text fw={700} c="var(--text-main)">
            Detalhes do Item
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
              <DetailSectionHeader icon={<FaBoxes size={12} />} label="Identificação e Medida" />
              <Group gap="xs">
                <Badge variant="light" size="sm" radius="sm" color="gray">
                  v{detail.version}
                </Badge>
                {detail.isDeleted ? (
                  <Badge variant="light" size="md" radius="sm" color="red">
                    Excluído
                  </Badge>
                ) : (
                  <Badge
                    variant="light"
                    size="md"
                    radius="sm"
                    color={detail.isActive ? "green" : "gray"}
                  >
                    {detail.isActive ? "Ativo" : "Inativo"}
                  </Badge>
                )}
              </Group>
            </Group>
            <Stack gap="xs">
              <DetailInfoRow label="Nome" value={detail.name} />
              <DetailInfoRow
                label="Identificador"
                value={
                  <Text size="xs" fw={500} style={{ fontFamily: "monospace" }}>
                    {detail.identifier}
                  </Text>
                }
              />
              <DetailInfoRow label="GTIN" value={detail.gtin} />
              <DetailInfoRow label="Tipo de item" value={detail.itemType?.title} />
              <DetailInfoRow label="Unidade de medida" value={detail.unitOfMeasurement} />
              <DetailInfoRow
                label="Tamanho da unidade"
                value={detail.unitSize !== null ? String(detail.unitSize) : null}
              />
              <DetailInfoRow label="Descrição" value={detail.description} />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader icon={<FaIndustry size={12} />} label="Cadeia de Suprimentos" />
            <Stack gap="xs">
              <DetailInfoRow label="Fabricante" value={formatPartyName(detail.manufacturer)} />
              <DetailInfoRow label="Fornecedor" value={formatPartyName(detail.supplier)} />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader icon={<FaSlidersH size={12} />} label="Atributos Específicos" />
            {attributeEntries.length === 0 ? (
              <Text size="xs" c="var(--text-secondary)">
                Nenhum atributo específico preenchido.
              </Text>
            ) : (
              <Stack gap="xs">
                {attributeEntries.map(([key, value]) => {
                  const def = resolvedSchema?.[key];
                  return (
                    <DetailInfoRow
                      key={key}
                      label={def?.label ?? key}
                      value={formatAttributeValue(value, def?.type)}
                    />
                  );
                })}
              </Stack>
            )}
          </Box>

          {detail._count && (
            <>
              <Divider />
              <Box>
                <DetailSectionHeader icon={<FaLayerGroup size={12} />} label="Vínculos" />
                <Group gap="xs" wrap="wrap" justify="space-between" align="center">
                  <Group gap="xs" wrap="wrap">
                    <Badge variant="light" color="blue" radius="sm">
                      {detail._count.batches} lote{detail._count.batches === 1 ? "" : "s"}
                    </Badge>
                    <Badge variant="light" color="green" radius="sm">
                      {detail._count.inventory} estoque
                    </Badge>
                    <Badge variant="light" color="violet" radius="sm">
                      {detail._count.movements} movimentaç
                      {detail._count.movements === 1 ? "ão" : "ões"}
                    </Badge>
                    <Badge variant="light" color="orange" radius="sm">
                      {detail._count.requests} solicitaç
                      {detail._count.requests === 1 ? "ão" : "ões"}
                    </Badge>
                  </Group>

                  {canViewBatches ? (
                    <Button
                      id="item-view-batches-btn"
                      size="xs"
                      variant="light"
                      radius="md"
                      leftSection={<FaLayerGroup size={11} />}
                      onClick={onViewBatches}
                      disabled={detail._count.batches === 0}
                    >
                      Visualizar Lotes do Item
                    </Button>
                  ) : (
                    <Tooltip label="Você não tem permissão para visualizar lotes" withArrow>
                      <span>
                        <Button size="xs" variant="light" radius="md" disabled>
                          Visualizar Lotes do Item
                        </Button>
                      </span>
                    </Tooltip>
                  )}
                </Group>
              </Box>
            </>
          )}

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
        </Stack>
      )}
    </Modal>
  );
}
