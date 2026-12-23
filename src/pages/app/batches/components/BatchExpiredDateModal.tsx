import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Badge, Button, Group, Modal, Paper, Stack, Text, ThemeIcon } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FaCalendarAlt, FaExclamationTriangle, FaInfoCircle } from "react-icons/fa";
import { createUpdateExpiredDateSchema } from "../../../../schemas/batches";
import type { BatchOutput, ItemOutput, UpdateBatchPayload } from "../../../../types/api.contracts";
import {
  buildUpdateExpiredDatePayload,
  extractIsoDateOnly,
  formatDateOnlyToBr,
  isDateOnlyExpired,
  isExpirationDateRequiredForItem,
} from "../../../../utils";

interface BatchExpiredDateModalProps {
  batch: BatchOutput | null;
  saving: boolean;
  itemsById: Map<string, ItemOutput>;
  onClose: () => void;
  onSave: (id: string, payload: UpdateBatchPayload) => Promise<void>;
}

interface ExpiredDateFormValues {
  expirationDate: string | null;
}

function StatusPreviewAlert({
  nextDate,
  allowNull,
}: {
  nextDate: string | null;
  allowNull: boolean;
}) {
  if (!nextDate && allowNull) {
    return (
      <Alert icon={<FaInfoCircle size={14} />} color="blue" variant="light" radius="md">
        Como este item é um equipamento sem validade, o lote será reaberto automaticamente com
        status <strong>Aberto</strong>.
      </Alert>
    );
  }
  if (!nextDate) return null;

  if (isDateOnlyExpired(nextDate)) {
    return (
      <Alert icon={<FaExclamationTriangle size={14} />} color="orange" variant="light" radius="md">
        A nova data ainda é anterior à data de hoje. A validade será atualizada, mas o lote
        permanecerá com status <strong>Vencido</strong>.
      </Alert>
    );
  }

  return (
    <Alert icon={<FaInfoCircle size={14} />} color="blue" variant="light" radius="md">
      A nova data está dentro do prazo. Ao salvar, o lote será reaberto automaticamente com status{" "}
      <strong>Aberto</strong>.
    </Alert>
  );
}

function ExpiredDateForm({
  batch,
  saving,
  allowNull,
  onClose,
  onSave,
}: {
  batch: BatchOutput;
  saving: boolean;
  allowNull: boolean;
  onClose: () => void;
  onSave: BatchExpiredDateModalProps["onSave"];
}) {
  const initialDate = extractIsoDateOnly(batch.expirationDate);
  const schema = useMemo(() => createUpdateExpiredDateSchema(allowNull), [allowNull]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<ExpiredDateFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { expirationDate: initialDate },
    mode: "onChange",
  });

  useEffect(() => {
    reset({ expirationDate: extractIsoDateOnly(batch.expirationDate) });
  }, [batch.expirationDate, reset]);

  const watchedDate = useWatch({ control, name: "expirationDate" });
  const normalizedWatched = extractIsoDateOnly(watchedDate);
  const unchanged = normalizedWatched === initialDate;

  async function onSubmit(values: ExpiredDateFormValues) {
    if (extractIsoDateOnly(values.expirationDate) === initialDate) return;
    try {
      await onSave(batch.id, buildUpdateExpiredDatePayload(values.expirationDate));
    } catch {
      return;
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        <Paper withBorder radius="md" p="sm" style={{ background: "var(--surface-hover)" }}>
          <Group justify="space-between" align="flex-start">
            <Stack gap={2}>
              <Text size="xs" ff="monospace" fw={600} c="var(--text-main)">
                {batch.batchCode || "Sem código"}
              </Text>
              {batch.item && (
                <Text size="xs" c="var(--text-secondary)">
                  {batch.item.name} ({batch.item.identifier})
                </Text>
              )}
              <Text size="xs" c="var(--text-secondary)" mt={2}>
                Validade atual:{" "}
                <strong>
                  {batch.expirationDate ? formatDateOnlyToBr(batch.expirationDate) : "—"}
                </strong>
              </Text>
            </Stack>
            <Badge variant="light" color="red" size="xs">
              Vencido
            </Badge>
          </Group>
        </Paper>

        <Controller
          name="expirationDate"
          control={control}
          render={({ field }) => (
            <DateInput
              id="batch-expired-date-input"
              label="Nova data de validade"
              placeholder={allowNull ? "Opcional para equipamentos" : "DD/MM/AAAA"}
              valueFormat="DD/MM/YYYY"
              clearable={allowNull}
              required={!allowNull}
              value={field.value}
              onChange={(val) => field.onChange(val ?? null)}
              error={errors.expirationDate?.message}
              radius="md"
            />
          )}
        />

        <StatusPreviewAlert nextDate={normalizedWatched} allowNull={allowNull} />

        <Group justify="flex-end" mt="xs">
          <Button variant="default" onClick={onClose} radius="md" disabled={saving}>
            Cancelar
          </Button>
          <Button
            id="batch-expired-date-submit-btn"
            type="submit"
            color="orange"
            radius="md"
            loading={saving}
            disabled={saving || !isValid || unchanged}
          >
            Salvar Nova Validade
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function BatchExpiredDateModal({
  batch,
  saving,
  itemsById,
  onClose,
  onSave,
}: BatchExpiredDateModalProps) {
  const item = batch ? itemsById.get(batch.itemId) : null;
  const allowNull = item ? !isExpirationDateRequiredForItem(item) : false;

  return (
    <Modal
      opened={Boolean(batch)}
      onClose={onClose}
      title={
        <Group gap="sm">
          <ThemeIcon size="md" radius="md" color="orange" variant="filled">
            <FaCalendarAlt size={14} />
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            Alterar Validade do Lote Vencido
          </Text>
        </Group>
      }
      size="md"
      radius="lg"
    >
      {batch && (
        <ExpiredDateForm
          key={batch.id}
          batch={batch}
          saving={saving}
          allowNull={allowNull}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}
