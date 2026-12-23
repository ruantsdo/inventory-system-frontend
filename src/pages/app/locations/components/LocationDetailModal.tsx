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
import { FaClock, FaLayerGroup, FaMapMarkerAlt } from "react-icons/fa";
import { DetailInfoRow, DetailSectionHeader } from "../../../../components";
import type { LocationOutput } from "../../../../types/api.contracts";
import { formatTimestampToBrDateTime } from "../../../../utils/date.utils";

interface LocationDetailModalProps {
  opened: boolean;
  onClose: () => void;
  detail: LocationOutput | null;
  loading: boolean;
}

function DetailStatusBadge({ detail }: { detail: LocationOutput }) {
  if (detail.isDeleted) {
    return (
      <Badge variant="light" color="red" radius="sm">
        Excluído
      </Badge>
    );
  }
  return (
    <Badge variant="light" color={detail.isActive ? "green" : "gray"} radius="sm">
      {detail.isActive ? "Ativo" : "Inativo"}
    </Badge>
  );
}

export function LocationDetailModal({
  opened,
  onClose,
  detail,
  loading,
}: LocationDetailModalProps) {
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
            <FaMapMarkerAlt size={14} />
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            Detalhes do Local de Estoque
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
              <DetailSectionHeader icon={<FaMapMarkerAlt size={10} />} label="Identificação" />
              <DetailStatusBadge detail={detail} />
            </Group>
            <Stack gap={6}>
              <DetailInfoRow
                label="Código"
                value={
                  <Text size="xs" ff="monospace" fw={600} c="var(--text-main)">
                    {detail.code}
                  </Text>
                }
              />
              <DetailInfoRow label="Nome" value={detail.name} />
              <DetailInfoRow label="Unidade" value={detail.facility?.name} />
              <DetailInfoRow label="Descrição" value={detail.description} />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader icon={<FaLayerGroup size={10} />} label="Vínculos Operacionais" />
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
