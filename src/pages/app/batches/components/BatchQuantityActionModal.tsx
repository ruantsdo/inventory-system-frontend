import { zodResolver } from "@hookform/resolvers/zod";
import {
  Badge,
  Button,
  Group,
  Modal,
  NumberInput,
  Paper,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
} from "@mantine/core";
import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FaBalanceScale, FaExchangeAlt } from "react-icons/fa";
import { adjustBatchSchema, createReceiveBatchSchema } from "../../../../schemas/batches";
import type { BatchQuantityActionTarget } from "../../../../stores/app/batches";
import type {
  AdjustBatchPayload,
  BatchOutput,
  ReceiveBatchPayload,
} from "../../../../types/api.contracts";
import type { BatchAdjustFormValues, BatchReceiveFormValues } from "../../../../types/batches";
import {
  formatBatchQuantity,
  getMinAllowedReceivedQty,
  parseBatchNumber,
  roundBatchQuantity,
} from "../../../../utils";

interface BatchQuantityActionModalProps {
  target: BatchQuantityActionTarget | null;
  loading: boolean;
  onClose: () => void;
  onReceive: (id: string, payload: ReceiveBatchPayload) => Promise<void>;
  onAdjust: (id: string, payload: AdjustBatchPayload) => Promise<void>;
}

function BatchQuantitySummary({ batch }: { batch: BatchOutput }) {
  const unit = batch.item?.unitOfMeasurement;
  const received = parseBatchNumber(batch.quantityReceived) ?? 0;
  const available = parseBatchNumber(batch.quantityAvailable) ?? 0;
  const alreadyMoved = Math.max(0, roundBatchQuantity(received - available));

  return (
    <Paper withBorder radius="md" p="sm" style={{ background: "var(--surface-hover)" }}>
      <Stack gap={2}>
        <Text size="xs" ff="monospace" fw={600} c="var(--text-main)">
          {batch.batchCode || "Sem código"}
        </Text>
        {batch.item && (
          <Text size="xs" c="var(--text-secondary)">
            {batch.item.name}
          </Text>
        )}
        <Text size="xs" c="var(--text-secondary)" mt={4}>
          Recebido: <strong>{formatBatchQuantity(batch.quantityReceived, unit)}</strong> ·
          Disponível: <strong>{formatBatchQuantity(batch.quantityAvailable, unit)}</strong>
          {alreadyMoved > 0 && (
            <>
              {" "}
              · Movimentado: <strong>{formatBatchQuantity(alreadyMoved, unit)}</strong>
            </>
          )}
        </Text>
      </Stack>
    </Paper>
  );
}

function ReceivePreviewBadges({
  delta,
  projectedAvailable,
  unit,
}: {
  delta: number | null;
  projectedAvailable: number | null;
  unit?: string;
}) {
  if (delta === null || projectedAvailable === null || projectedAvailable < 0) return null;
  const deltaColor = delta > 0 ? "green" : delta < 0 ? "red" : "gray";
  const deltaPrefix = delta > 0 ? "+" : "";
  const availableColor = projectedAvailable > 0 ? "green" : "yellow";

  return (
    <Group gap="md" wrap="wrap">
      <Group gap="xs">
        <Text size="xs" c="var(--text-secondary)">
          Variação:
        </Text>
        <Badge variant="light" color={deltaColor} size="sm">
          {deltaPrefix}
          {formatBatchQuantity(delta, unit)}
        </Badge>
      </Group>
      <Group gap="xs">
        <Text size="xs" c="var(--text-secondary)">
          Novo saldo disponível:
        </Text>
        <Badge variant="light" color={availableColor} size="sm">
          {formatBatchQuantity(projectedAvailable, unit)}
        </Badge>
      </Group>
    </Group>
  );
}

function ReceiveBatchForm({
  batch,
  loading,
  onClose,
  onReceive,
}: {
  batch: BatchOutput;
  loading: boolean;
  onClose: () => void;
  onReceive: BatchQuantityActionModalProps["onReceive"];
}) {
  const unit = batch.item?.unitOfMeasurement;
  const currentReceived = parseBatchNumber(batch.quantityReceived) ?? 0;
  const currentAvailable = parseBatchNumber(batch.quantityAvailable) ?? 0;
  const minAllowedReceived = getMinAllowedReceivedQty(batch);
  const schema = useMemo(() => createReceiveBatchSchema(minAllowedReceived), [minAllowedReceived]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<BatchReceiveFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      quantity: currentReceived >= 1 ? currentReceived : "",
      unitCost: parseBatchNumber(batch.unitCost) ?? "",
      notes: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    const initialReceived = parseBatchNumber(batch.quantityReceived) ?? 0;
    reset({
      quantity: initialReceived >= 1 ? initialReceived : "",
      unitCost: parseBatchNumber(batch.unitCost) ?? "",
      notes: "",
    });
  }, [reset, batch.quantityReceived, batch.unitCost]);

  const [watchedQty, watchedCost, watchedNotes] = useWatch({
    control,
    name: ["quantity", "unitCost", "notes"],
  });
  const nextReceived = parseBatchNumber(watchedQty);
  const delta = nextReceived !== null ? roundBatchQuantity(nextReceived - currentReceived) : null;
  const projectedAvailable = delta !== null ? roundBatchQuantity(currentAvailable + delta) : null;
  const unchanged =
    nextReceived === currentReceived &&
    parseBatchNumber(watchedCost) === parseBatchNumber(batch.unitCost) &&
    (watchedNotes ?? "").trim() === "";

  async function onSubmit(values: BatchReceiveFormValues) {
    const qty = parseBatchNumber(values.quantity);
    if (qty === null || qty < minAllowedReceived) return;
    const cost = parseBatchNumber(values.unitCost);
    const notes = values.notes.trim();
    try {
      await onReceive(batch.id, {
        quantity: qty,
        ...(cost !== null ? { unitCost: cost } : {}),
        ...(notes ? { notes } : {}),
      });
    } catch {
      return;
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        <BatchQuantitySummary batch={batch} />

        <Controller
          name="quantity"
          control={control}
          render={({ field }) => (
            <NumberInput
              id="batch-receive-qty-input"
              label="Nova quantidade recebida (total)"
              description={`Informe o total recebido do lote (pode aumentar ou reduzir). Mínimo permitido: ${formatBatchQuantity(minAllowedReceived, unit)}.`}
              placeholder="Ex.: 100"
              required
              min={minAllowedReceived}
              decimalScale={4}
              value={field.value}
              onChange={field.onChange}
              error={errors.quantity?.message}
              radius="md"
            />
          )}
        />

        <ReceivePreviewBadges delta={delta} projectedAvailable={projectedAvailable} unit={unit} />

        {projectedAvailable === 0 && (
          <Text size="xs" c="dimmed">
            O saldo disponível ficará zerado, mantendo o status atual do lote.
          </Text>
        )}

        <Controller
          name="unitCost"
          control={control}
          render={({ field }) => (
            <NumberInput
              id="batch-receive-cost-input"
              label="Custo unitário (opcional)"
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

        <Controller
          name="notes"
          control={control}
          render={({ field }) => (
            <Textarea
              id="batch-receive-notes-input"
              label="Observações (opcional)"
              placeholder="Nota fiscal, conferência ou detalhes do recebimento..."
              minRows={2}
              maxLength={500}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.notes?.message}
              radius="md"
            />
          )}
        />

        <Group justify="flex-end" mt="xs">
          <Button variant="default" onClick={onClose} radius="md" disabled={loading}>
            Cancelar
          </Button>
          <Button
            id="batch-receive-submit-btn"
            type="submit"
            color="green"
            radius="md"
            loading={loading}
            disabled={loading || !isValid || unchanged}
          >
            Salvar Recebimento
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

function AdjustDiffBadge({ diff, unit }: { diff: number | null; unit?: string }) {
  if (diff === null) return null;
  const color = diff > 0 ? "green" : diff < 0 ? "red" : "gray";
  const prefix = diff > 0 ? "+" : "";
  return (
    <Group gap="xs">
      <Text size="xs" c="var(--text-secondary)">
        Diferença:
      </Text>
      <Badge variant="light" color={color} size="sm">
        {prefix}
        {formatBatchQuantity(diff, unit)}
      </Badge>
    </Group>
  );
}

function AdjustBatchForm({
  batch,
  loading,
  onClose,
  onAdjust,
}: {
  batch: BatchOutput;
  loading: boolean;
  onClose: () => void;
  onAdjust: BatchQuantityActionModalProps["onAdjust"];
}) {
  const unit = batch.item?.unitOfMeasurement;
  const currentAvailable = parseBatchNumber(batch.quantityAvailable) ?? 0;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<BatchAdjustFormValues>({
    resolver: zodResolver(adjustBatchSchema),
    defaultValues: {
      physicalCountedQty: currentAvailable,
      reason: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    reset({
      physicalCountedQty: parseBatchNumber(batch.quantityAvailable) ?? 0,
      reason: "",
    });
  }, [reset, batch.quantityAvailable]);

  const watchedCounted = useWatch({ control, name: "physicalCountedQty" });
  const counted = parseBatchNumber(watchedCounted);
  const diff = counted !== null ? counted - currentAvailable : null;

  async function onSubmit(values: BatchAdjustFormValues) {
    const qty = parseBatchNumber(values.physicalCountedQty);
    if (qty === null || qty < 0) return;
    try {
      await onAdjust(batch.id, {
        physicalCountedQty: qty,
        reason: values.reason.trim(),
      });
    } catch {
      return;
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        <BatchQuantitySummary batch={batch} />

        <Controller
          name="physicalCountedQty"
          control={control}
          render={({ field }) => (
            <NumberInput
              id="batch-adjust-qty-input"
              label="Quantidade física contada"
              required
              min={0}
              decimalScale={4}
              value={field.value}
              onChange={field.onChange}
              error={errors.physicalCountedQty?.message}
              radius="md"
            />
          )}
        />

        <AdjustDiffBadge diff={diff} unit={unit} />

        <Controller
          name="reason"
          control={control}
          render={({ field }) => (
            <Textarea
              id="batch-adjust-reason-input"
              label="Motivo do ajuste"
              placeholder="Descreva a justificativa da divergência encontrada..."
              required
              minRows={3}
              maxLength={500}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.reason?.message}
              radius="md"
            />
          )}
        />

        <Group justify="flex-end" mt="xs">
          <Button variant="default" onClick={onClose} radius="md" disabled={loading}>
            Cancelar
          </Button>
          <Button
            id="batch-adjust-submit-btn"
            type="submit"
            color="blue"
            radius="md"
            loading={loading}
            disabled={loading || !isValid}
          >
            Confirmar Ajuste
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function BatchQuantityActionModal(props: BatchQuantityActionModalProps) {
  const isReceive = props.target?.action === "receive";

  return (
    <Modal
      opened={Boolean(props.target)}
      onClose={props.onClose}
      title={
        <Group gap="sm">
          <ThemeIcon size="md" radius="md" color={isReceive ? "green" : "blue"} variant="filled">
            {isReceive ? <FaExchangeAlt size={14} /> : <FaBalanceScale size={14} />}
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            {isReceive ? "Atualizar Recebimento do Lote" : "Ajustar Contagem Física"}
          </Text>
        </Group>
      }
      size="md"
      radius="lg"
    >
      {props.target && isReceive && (
        <ReceiveBatchForm
          key={`${props.target.batch.id}-receive`}
          batch={props.target.batch}
          loading={props.loading}
          onClose={props.onClose}
          onReceive={props.onReceive}
        />
      )}
      {props.target && !isReceive && (
        <AdjustBatchForm
          key={`${props.target.batch.id}-adjust`}
          batch={props.target.batch}
          loading={props.loading}
          onClose={props.onClose}
          onAdjust={props.onAdjust}
        />
      )}
    </Modal>
  );
}
