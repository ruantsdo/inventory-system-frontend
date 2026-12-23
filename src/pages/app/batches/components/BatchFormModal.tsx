import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Badge,
  Button,
  Grid,
  Group,
  Modal,
  NumberInput,
  ScrollArea,
  Select,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { notifications } from "@mantine/notifications";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FaExclamationTriangle, FaInfoCircle, FaLayerGroup } from "react-icons/fa";
import { createBatchFormSchema } from "../../../../schemas/batches";
import type {
  BatchOutput,
  CreateBatchPayload,
  ItemOutput,
  UpdateBatchPayload,
} from "../../../../types/api.contracts";
import {
  BATCH_STATUS_META,
  type BatchFormValues,
  EMPTY_BATCH_FORM,
} from "../../../../types/batches";
import {
  buildCreateBatchPayload,
  buildUpdateBatchPayload,
  canEditBatch,
  extractIsoDateOnly,
  formatBatchQuantity,
  isBatchFormUnchanged,
  isDateOnlyExpired,
  isExpirationDateRequiredForItem,
  parseBatchNumber,
} from "../../../../utils";

interface SelectOption {
  value: string;
  label: string;
}

interface BatchFormModalProps {
  opened: boolean;
  onClose: () => void;
  editing: BatchOutput | null;
  saving: boolean;
  itemOptions: SelectOption[];
  itemsById: Map<string, ItemOutput>;
  manufacturerOptions: SelectOption[];
  supplierOptions: SelectOption[];
  onSave: (payload: CreateBatchPayload | UpdateBatchPayload, id?: string) => Promise<void>;
}

const INITIAL_STATUS_OPTIONS = [
  { value: "OPEN", label: "Aberto" },
  { value: "QUARANTINED", label: "Em Quarentena" },
];

function EditSummaryBox({ editing }: { editing: BatchOutput }) {
  const statusMeta = BATCH_STATUS_META[editing.status];
  const unit = editing.item?.unitOfMeasurement;

  return (
    <Alert
      icon={<FaInfoCircle size={14} />}
      color="blue"
      variant="light"
      radius="md"
      title="Campos protegidos na edição"
    >
      <Stack gap={4}>
        <Text size="xs">
          Item:{" "}
          <strong>
            {editing.item ? `${editing.item.name} (${editing.item.identifier})` : "—"}
          </strong>
        </Text>
        <Group gap="xs">
          <Badge variant="light" color={statusMeta.color} size="xs">
            {statusMeta.label}
          </Badge>
          <Text size="xs">
            Saldo: {formatBatchQuantity(editing.quantityAvailable, unit)} / Recebido:{" "}
            {formatBatchQuantity(editing.quantityReceived, unit)}
          </Text>
        </Group>
        <Text size="xs" c="dimmed">
          Para alterar status ou quantidades, utilize o menu de operações do lote.
        </Text>
      </Stack>
    </Alert>
  );
}

function getInitialValues(editing: BatchOutput | null): BatchFormValues {
  if (!editing) return EMPTY_BATCH_FORM;
  return {
    itemId: editing.itemId,
    supplierId: editing.supplierId ?? "",
    manufacturerId: editing.manufacturerId ?? "",
    batchCode: editing.batchCode ?? "",
    expirationDate: extractIsoDateOnly(editing.expirationDate),
    quantityReceived: parseBatchNumber(editing.quantityReceived) ?? 0,
    quantityAvailable: parseBatchNumber(editing.quantityAvailable) ?? 0,
    unitCost: parseBatchNumber(editing.unitCost) ?? "",
    status: editing.status === "QUARANTINED" ? "QUARANTINED" : "OPEN",
  };
}

function resolveExpirationRequired(
  isEditing: boolean,
  item: ItemOutput | null | undefined,
): boolean {
  if (isEditing) {
    return item ? isExpirationDateRequiredForItem(item) : false;
  }
  return isExpirationDateRequiredForItem(item);
}

function ExpiredSubmitConfirmModal({
  opened,
  isEditing,
  saving,
  onCancel,
  onConfirm,
}: {
  opened: boolean;
  isEditing: boolean;
  saving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      opened={opened}
      onClose={onCancel}
      centered
      size="sm"
      radius="lg"
      title={
        <Group gap="xs">
          <ThemeIcon size="sm" radius="md" color="orange" variant="light">
            <FaExclamationTriangle size={12} />
          </ThemeIcon>
          <Text fw={700} size="sm" c="var(--text-main)">
            {isEditing ? "Salvar lote com validade vencida?" : "Cadastrar lote já vencido?"}
          </Text>
        </Group>
      }
    >
      <Stack gap="md">
        <Text size="sm" c="var(--text-secondary)">
          {isEditing
            ? "A data de validade informada já passou. Ao confirmar, o lote passará automaticamente para o status Vencido."
            : "A data de validade informada já passou. O lote será cadastrado automaticamente com o status Vencido."}
        </Text>
        <Group justify="flex-end">
          <Button variant="default" radius="md" disabled={saving} onClick={onCancel}>
            Voltar
          </Button>
          <Button
            id="batch-confirm-expired-submit-btn"
            color="orange"
            radius="md"
            loading={saving}
            onClick={onConfirm}
          >
            {isEditing ? "Salvar mesmo assim" : "Cadastrar mesmo assim"}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

export function BatchFormModal({
  opened,
  onClose,
  editing,
  saving,
  itemOptions,
  itemsById,
  manufacturerOptions,
  supplierOptions,
  onSave,
}: BatchFormModalProps) {
  const isEditing = Boolean(editing);
  const isBlockedEdit = Boolean(editing && !canEditBatch(editing));
  const [pendingValues, setPendingValues] = useState<BatchFormValues | null>(null);
  const availableTouchedRef = useRef(false);
  const schema = useMemo(
    () =>
      createBatchFormSchema(isEditing, (itemId) =>
        resolveExpirationRequired(isEditing, itemsById.get(itemId)),
      ),
    [isEditing, itemsById],
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    trigger,
    formState: { errors, isValid },
  } = useForm<BatchFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_BATCH_FORM,
    mode: "onChange",
  });

  const watchedValues = useWatch({ control }) as BatchFormValues;
  const selectedItem = watchedValues.itemId ? itemsById.get(watchedValues.itemId) : null;
  const expirationDateRequired = resolveExpirationRequired(isEditing, selectedItem);
  const isSelectedDatePast = isDateOnlyExpired(watchedValues.expirationDate);
  const unchanged = Boolean(editing && isBatchFormUnchanged(watchedValues, editing));

  useEffect(() => {
    if (!opened) return;
    availableTouchedRef.current = false;
    reset(getInitialValues(editing));
  }, [opened, editing, reset]);

  const handleClose = () => {
    setPendingValues(null);
    onClose();
  };

  const handleItemSelect = (nextItemId: string | null) => {
    const itemId = nextItemId ?? "";
    setValue("itemId", itemId, { shouldValidate: true });
    void trigger("expirationDate");
    if (!itemId || isEditing) return;
    const selected = itemsById.get(itemId);
    if (!selected) return;
    if (!getValues("manufacturerId") && selected.manufacturerId) {
      setValue("manufacturerId", selected.manufacturerId, { shouldValidate: true });
    }
    if (!getValues("supplierId") && selected.supplierId) {
      setValue("supplierId", selected.supplierId, { shouldValidate: true });
    }
  };

  async function executeSave(values: BatchFormValues) {
    const payload = editing ? buildUpdateBatchPayload(values) : buildCreateBatchPayload(values);
    try {
      await onSave(payload, editing?.id);
      setPendingValues(null);
    } catch {
      setPendingValues(null);
    }
  }

  async function onSubmit(values: BatchFormValues) {
    if (isBlockedEdit) return;
    if (editing && isBatchFormUnchanged(values, editing)) {
      notifications.show({
        title: "Sem alterações",
        message: "Nenhuma alteração foi realizada nos dados do lote.",
        color: "blue",
      });
      onClose();
      return;
    }
    if (isDateOnlyExpired(values.expirationDate)) {
      setPendingValues(values);
      return;
    }
    await executeSave(values);
  }

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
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
            {editing ? "Editar Lote" : "Novo Lote"}
          </Text>
        </Group>
      }
      size="lg"
      radius="lg"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap="md">
          {editing ? (
            <EditSummaryBox editing={editing} />
          ) : (
            <Controller
              name="itemId"
              control={control}
              render={({ field }) => (
                <Select
                  id="batch-item-select"
                  label="Item"
                  placeholder="Selecione o item do lote"
                  data={itemOptions}
                  value={field.value || null}
                  onChange={handleItemSelect}
                  searchable
                  required
                  error={errors.itemId?.message}
                  radius="md"
                />
              )}
            />
          )}

          <Grid>
            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Controller
                name="batchCode"
                control={control}
                render={({ field }) => (
                  <TextInput
                    id="batch-code-input"
                    label="Código do Lote"
                    placeholder="Ex.: LT-2026-001"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={errors.batchCode?.message}
                    styles={{ input: { fontFamily: "monospace" } }}
                    radius="md"
                  />
                )}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, sm: 6 }}>
              <Controller
                name="expirationDate"
                control={control}
                render={({ field }) => (
                  <DateInput
                    id="batch-expiration-input"
                    label="Data de Validade"
                    placeholder={
                      !expirationDateRequired ? "Opcional para equipamentos" : "DD/MM/AAAA"
                    }
                    valueFormat="DD/MM/YYYY"
                    value={field.value}
                    onChange={(val) => field.onChange(val ?? null)}
                    clearable={!expirationDateRequired}
                    required={expirationDateRequired}
                    error={errors.expirationDate?.message}
                    radius="md"
                  />
                )}
              />
            </Grid.Col>
          </Grid>

          {isSelectedDatePast && (
            <Alert
              icon={<FaExclamationTriangle size={14} />}
              color="orange"
              variant="light"
              radius="md"
              title="Data de validade vencida"
            >
              {isEditing
                ? "A data informada é anterior a hoje. Ao salvar, este lote será marcado automaticamente como Vencido e não poderá mais ser editado por esta tela."
                : "A data informada é anterior a hoje. O cadastro é permitido, mas o lote será salvo automaticamente com status Vencido."}
            </Alert>
          )}

          {!isEditing && (
            <Grid>
              <Grid.Col span={{ base: 12, sm: 4 }}>
                <Controller
                  name="quantityReceived"
                  control={control}
                  render={({ field }) => (
                    <NumberInput
                      id="batch-qty-received-input"
                      label="Qtd. Recebida"
                      placeholder="Ex.: 100"
                      required
                      min={1}
                      decimalScale={4}
                      value={field.value}
                      onChange={(val) => {
                        field.onChange(val);
                        if (!availableTouchedRef.current) {
                          setValue("quantityAvailable", val, { shouldValidate: true });
                        }
                      }}
                      error={errors.quantityReceived?.message}
                      radius="md"
                    />
                  )}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, sm: 4 }}>
                <Controller
                  name="quantityAvailable"
                  control={control}
                  render={({ field }) => (
                    <NumberInput
                      id="batch-qty-available-input"
                      label="Qtd. Disponível"
                      placeholder="Igual à recebida"
                      min={0}
                      decimalScale={4}
                      value={field.value}
                      onChange={(val) => {
                        availableTouchedRef.current = true;
                        field.onChange(val);
                      }}
                      error={errors.quantityAvailable?.message}
                      radius="md"
                    />
                  )}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, sm: 4 }}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select
                      id="batch-status-select"
                      label="Status Inicial"
                      data={INITIAL_STATUS_OPTIONS}
                      value={field.value}
                      onChange={(val) =>
                        field.onChange(val === "QUARANTINED" ? "QUARANTINED" : "OPEN")
                      }
                      radius="md"
                    />
                  )}
                />
              </Grid.Col>
            </Grid>
          )}

          <Grid>
            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="unitCost"
                control={control}
                render={({ field }) => (
                  <NumberInput
                    id="batch-unit-cost-input"
                    label="Custo Unitário"
                    prefix="R$ "
                    min={0}
                    decimalScale={2}
                    decimalSeparator=","
                    thousandSeparator="."
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.unitCost?.message}
                    radius="md"
                  />
                )}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="manufacturerId"
                control={control}
                render={({ field }) => (
                  <Select
                    id="batch-manufacturer-select"
                    label="Fabricante"
                    placeholder="Opcional"
                    data={manufacturerOptions}
                    value={field.value || null}
                    onChange={(val) => field.onChange(val ?? "")}
                    searchable
                    clearable
                    radius="md"
                  />
                )}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, sm: 4 }}>
              <Controller
                name="supplierId"
                control={control}
                render={({ field }) => (
                  <Select
                    id="batch-supplier-select"
                    label="Fornecedor"
                    placeholder="Opcional"
                    data={supplierOptions}
                    value={field.value || null}
                    onChange={(val) => field.onChange(val ?? "")}
                    searchable
                    clearable
                    radius="md"
                  />
                )}
              />
            </Grid.Col>
          </Grid>

          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={handleClose} radius="md" disabled={saving}>
              Cancelar
            </Button>
            <Button
              id="batch-submit-btn"
              type="submit"
              radius="md"
              loading={saving}
              disabled={saving || !isValid || unchanged || isBlockedEdit}
            >
              {editing ? "Salvar Alterações" : "Cadastrar Lote"}
            </Button>
          </Group>
        </Stack>
      </form>

      <ExpiredSubmitConfirmModal
        opened={opened && Boolean(pendingValues)}
        isEditing={isEditing}
        saving={saving}
        onCancel={() => setPendingValues(null)}
        onConfirm={() => {
          if (pendingValues) {
            void executeSave(pendingValues);
          }
        }}
      />
    </Modal>
  );
}
