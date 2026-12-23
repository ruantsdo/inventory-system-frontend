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
import {
  FaBoxes,
  FaBuilding,
  FaEnvelope,
  FaExternalLinkAlt,
  FaFileInvoiceDollar,
  FaLayerGroup,
  FaMapMarkerAlt,
  FaPhone,
  FaTruck,
  FaUser,
} from "react-icons/fa";
import { DetailInfoRow, DetailSectionHeader } from "../../../../components";
import { countries } from "../../../../enums";
import type { SupplierOutput } from "../../../../types/api.contracts";
import { formatTimestampToBrDateTime } from "../../../../utils/date.utils";

interface SupplierDetailModalProps {
  opened: boolean;
  onClose: () => void;
  detail: SupplierOutput | null;
  loading: boolean;
  canViewItems: boolean;
  onViewItems: () => void;
}

function formatMinOrderValue(value: number | string | null | undefined): string | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function SupplierDetailModal({
  opened,
  onClose,
  detail,
  loading,
  canViewItems,
  onViewItems,
}: SupplierDetailModalProps) {
  const itemCount = detail?._count?.items ?? 0;
  const batchCount = detail?._count?.batches ?? 0;
  const countryName =
    countries.find((c) => c.value === detail?.country)?.label || detail?.country || "Brasil";

  const formattedAddress = detail?.address
    ? [
        detail.address.street,
        detail.address.number,
        detail.address.neighborhood,
        detail.address.zipCode ? `CEP ${detail.address.zipCode}` : null,
      ]
        .filter(Boolean)
        .join(", ")
    : null;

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
            <FaTruck size={14} />
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            Detalhes do Fornecedor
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
              <DetailSectionHeader icon={<FaBuilding size={10} />} label="Identificação" />
              {detail.isDeleted ? (
                <Badge variant="light" color="red" radius="sm">
                  Excluído
                </Badge>
              ) : (
                <Badge variant="light" color={detail.isActive ? "green" : "gray"} radius="sm">
                  {detail.isActive ? "Ativo" : "Inativo"}
                </Badge>
              )}
            </Group>
            <Stack gap={6}>
              <DetailInfoRow label="Razão Social" value={detail.name} />
              <DetailInfoRow label="Nome Fantasia / Marca" value={detail.tradeName} />
              <DetailInfoRow label="CNPJ" value={detail.cnpj} />
              <DetailInfoRow label="Inscrição Estadual" value={detail.stateRegistration} />
              <DetailInfoRow label="País de Origem" value={countryName} />
              <DetailInfoRow label="Código Regulatório" value={detail.regulatoryCode} />
              {detail.website && (
                <DetailInfoRow
                  label="Website Oficial"
                  value={
                    <a
                      href={
                        detail.website.startsWith("http")
                          ? detail.website
                          : `https://${detail.website}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline inline-flex items-center gap-1"
                    >
                      {detail.website} <FaExternalLinkAlt size={9} />
                    </a>
                  }
                />
              )}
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

          <Divider />

          <Box>
            <DetailSectionHeader
              icon={<FaFileInvoiceDollar size={10} />}
              label="Condições Comerciais"
            />
            <Stack gap={6}>
              <DetailInfoRow
                label="Lead Time Padrão"
                value={
                  detail.defaultLeadTimeDays !== null && detail.defaultLeadTimeDays !== undefined
                    ? `${detail.defaultLeadTimeDays} ${detail.defaultLeadTimeDays === 1 ? "dia" : "dias"}`
                    : null
                }
              />
              <DetailInfoRow
                label="Pedido Mínimo"
                value={formatMinOrderValue(detail.minOrderValue)}
              />
              <DetailInfoRow label="Pagamento" value={detail.paymentTerms} />
              <DetailInfoRow label="Observações" value={detail.notes} />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <DetailSectionHeader
              icon={<FaMapMarkerAlt size={10} />}
              label="Localização e Endereço"
            />
            <Stack gap={6}>
              {detail.city && (
                <DetailInfoRow
                  label="Cidade / Estado"
                  value={`${detail.city.name}${detail.city.state ? ` / ${detail.city.state}` : ""}`}
                />
              )}
              <DetailInfoRow label="Endereço" value={formattedAddress} />
              <DetailInfoRow label="Complemento" value={detail.address?.complement} />
            </Stack>
          </Box>

          {detail.contact && (
            <>
              <Divider />
              <Box>
                <DetailSectionHeader icon={<FaUser size={10} />} label="Contato" />
                <Stack gap={6}>
                  <DetailInfoRow label="Responsável" value={detail.contact.contactPerson} />
                  <Group gap="xs">
                    {detail.contact.email && (
                      <Badge variant="light" leftSection={<FaEnvelope size={10} />} radius="sm">
                        {detail.contact.email}
                      </Badge>
                    )}
                    {detail.contact.phone && (
                      <Badge
                        variant="light"
                        leftSection={<FaPhone size={10} />}
                        radius="sm"
                        color="green"
                      >
                        {detail.contact.phone}
                      </Badge>
                    )}
                  </Group>
                </Stack>
              </Box>
            </>
          )}

          <Divider />

          <Box>
            <DetailSectionHeader icon={<FaBoxes size={10} />} label="Itens e Lotes Vinculados" />
            <Group gap="sm" align="center">
              <Group gap="xs">
                <Badge variant="outline" leftSection={<FaBoxes size={10} />} radius="sm">
                  {itemCount} {itemCount !== 1 ? "Itens" : "Item"}
                </Badge>
                <Badge
                  variant="outline"
                  leftSection={<FaLayerGroup size={10} />}
                  radius="sm"
                  color="violet"
                >
                  {batchCount} {batchCount !== 1 ? "Lotes" : "Lote"}
                </Badge>
              </Group>

              {canViewItems ? (
                <Button
                  id="supplier-view-items-btn"
                  size="xs"
                  variant="light"
                  radius="md"
                  leftSection={<FaBoxes size={11} />}
                  onClick={onViewItems}
                  disabled={itemCount === 0}
                >
                  Visualizar Itens do Fornecedor
                </Button>
              ) : (
                <Tooltip label="Você não tem permissão para visualizar itens" withArrow>
                  <span>
                    <Button size="xs" variant="light" radius="md" disabled>
                      Visualizar Itens do Fornecedor
                    </Button>
                  </span>
                </Tooltip>
              )}
            </Group>
          </Box>
        </Stack>
      )}
    </Modal>
  );
}
