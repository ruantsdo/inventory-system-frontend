import {
  Badge,
  Box,
  Divider,
  Group,
  Loader,
  Modal,
  ScrollArea,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { FaBoxes, FaClock, FaDollarSign, FaIndustry, FaLayerGroup } from "react-icons/fa";
import { DetailInfoRow, DetailSectionHeader } from "../../../../components";
import type { BatchOutput } from "../../../../types/api.contracts";
import { BATCH_STATUS_META } from "../../../../types/batches";
import {
  formatBatchCurrency,
  formatBatchQuantity,
  formatDateOnlyToBr,
  formatTimestampToBrDateTime,
  getBatchExpirationState,
  getEffectiveBatchStatus,
} from "../../../../utils";

interface BatchDetailModalProps {
  opened: boolean;
  onClose: () => void;
  detail: BatchOutput | null;
  loading: boolean;
}

function formatPartyName(party?: { name: string; tradeName: string | null } | null): string | null {
  if (!party) return null;
  return party.tradeName ? `${party.name} (${party.tradeName})` : party.name;
}

function DetailStatusBadge({ detail }: { detail: BatchOutput }) {
  if (detail.isDeleted) {
    return (
      <Badge variant="light" color="red" radius="sm">
        Excluído
      </Badge>
    );
  }
  const meta = BATCH_STATUS_META[getEffectiveBatchStatus(detail)];
  return (
    <Badge variant="light" color={meta.color} radius="sm">
      {meta.label}
    </Badge>
  );
}

export function BatchDetailModal({ opened, onClose, detail, loading }: BatchDetailModalProps) {
  const unit = detail?.item?.unitOfMeasurement;
  const expirationState = detail
    ? getBatchExpirationState(detail.expirationDate, detail.status)
    : "none";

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
          <Text fw={700} c="var(--text-main)">
            Detalhes do Lote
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
              <DetailSectionHeader icon={<FaLayerGroup size={10} />} label="Identificação" />
              <DetailStatusBadge detail={detail} />
            </Group>
            <Stack gap={6}>
              <DetailInfoRow
                label="Código do lote"
                value={
                  <Text size="xs" ff="monospace" fw={600} c="var(--text-main)">
                    {detail.batchCode || "Sem código"}
                  </Text>
                }
              />
              <DetailInfoRow
                label="Data de validade"
                value={
                  detail.expirationDate ? (
                    <Group gap="xs">
                      <Text size="xs">{formatDateOnlyToBr(detail.expirationDate)}</Text>
                      {expirationState === "expired" && (
                        <Badge variant="light" color="red" size="xs">
                          Vencido
                        </Badge>
                      )}
                      {expirationState === "expiring_soon" && (
                        <Badge variant="light" color="orange" size="xs">
                          Vence em breve
                        </Badge>
                      )}
                    </Group>
                  ) : null
                }
              />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader icon={<FaBoxes size={10} />} label="Item e Origem" />
            <Stack gap={6}>
              <DetailInfoRow
                label="Item"
                value={detail.item ? `${detail.item.name} (${detail.item.identifier})` : null}
              />
              <DetailInfoRow label="Fabricante" value={formatPartyName(detail.manufacturer)} />
              <DetailInfoRow label="Fornecedor" value={formatPartyName(detail.supplier)} />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader icon={<FaDollarSign size={10} />} label="Quantidades e Custo" />
            <Stack gap={6}>
              <DetailInfoRow
                label="Quantidade recebida"
                value={formatBatchQuantity(detail.quantityReceived, unit)}
              />
              <DetailInfoRow
                label="Quantidade disponível"
                value={formatBatchQuantity(detail.quantityAvailable, unit)}
              />
              <DetailInfoRow label="Custo unitário" value={formatBatchCurrency(detail.unitCost)} />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader icon={<FaIndustry size={10} />} label="Vínculos Operacionais" />
            <Stack gap={6}>
              <DetailInfoRow label="Registros em estoque" value={detail._count?.inventory ?? 0} />
              <DetailInfoRow label="Movimentações" value={detail._count?.movements ?? 0} />
              <DetailInfoRow
                label="Solicitações de itens"
                value={detail._count?.itemRequests ?? 0}
              />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader icon={<FaClock size={10} />} label="Registro" />
            <Stack gap={6}>
              <DetailInfoRow
                label="Cadastrado em"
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
