import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Group,
  Modal,
  NumberInput,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { FaCalendarTimes, FaCheckCircle, FaExclamationTriangle, FaShieldAlt } from "react-icons/fa";
import { createStatusActionSchema } from "../../../../schemas/batches";
import type { BatchStatusActionTarget } from "../../../../stores/app/batches";
import type {
  ExpireBatchPayload,
  QuarantineBatchPayload,
  ReleaseBatchPayload,
} from "../../../../types/api.contracts";
import type { BatchStatusAction, BatchStatusActionFormValues } from "../../../../types/batches";
import {
  extractIsoDateOnly,
  formatDateOnlyToBr,
  getTodayIsoDate,
  hasFutureExpirationDate,
  parseBatchNumber,
} from "../../../../utils";

interface BatchStatusActionModalProps {
  target: BatchStatusActionTarget | null;
  loading: boolean;
  onClose: () => void;
  onQuarantine: (id: string, payload: QuarantineBatchPayload) => Promise<void>;
  onRelease: (id: string, payload?: ReleaseBatchPayload) => Promise<void>;
  onExpire: (id: string, payload?: ExpireBatchPayload) => Promise<void>;
}

const ACTION_META: Record<
  BatchStatusAction,
  {
    title: string;
    confirmLabel: string;
    color: string;
    icon: React.ReactNode;
    reasonLabel: string;
    reasonPlaceholder: string;
  }
> = {
  quarantine: {
    title: "Colocar Lote em Quarentena",
    confirmLabel: "Confirmar Quarentena",
    color: "orange",
    icon: <FaShieldAlt size={14} />,
    reasonLabel: "Motivo da quarentena",
    reasonPlaceholder: "Descreva a avaria, suspeita ou desvio identificado...",
  },
  release: {
    title: "Liberar Lote para Uso",
    confirmLabel: "Liberar Lote",
    color: "green",
    icon: <FaCheckCircle size={14} />,
    reasonLabel: "Observação (opcional)",
    reasonPlaceholder: "Motivo ou parecer de liberação...",
  },
  expire: {
    title: "Marcar Lote como Vencido",
    confirmLabel: "Confirmar Vencimento",
    color: "red",
    icon: <FaCalendarTimes size={14} />,
    reasonLabel: "Observação (opcional)",
    reasonPlaceholder: "Motivo da expiração...",
  },
};

function buildExpirePayload(
  values: BatchStatusActionFormValues,
  reason: string,
): ExpireBatchPayload | undefined {
  const expirationDate = extractIsoDateOnly(values.expirationDate);
  const payload: ExpireBatchPayload = {
    ...(reason ? { reason } : {}),
    ...(expirationDate ? { expirationDate } : {}),
  };
  return Object.keys(payload).length > 0 ? payload : undefined;
}

function StatusActionForm({
  target,
  loading,
  onClose,
  onQuarantine,
  onRelease,
  onExpire,
}: {
  target: BatchStatusActionTarget;
  loading: boolean;
  onClose: () => void;
  onQuarantine: BatchStatusActionModalProps["onQuarantine"];
  onRelease: BatchStatusActionModalProps["onRelease"];
  onExpire: BatchStatusActionModalProps["onExpire"];
}) {
  const { batch, action } = target;
  const meta = ACTION_META[action];
  const requireExpirationDate =
    action === "expire" && hasFutureExpirationDate(batch.expirationDate);
  const schema = useMemo(
    () => createStatusActionSchema(action, { requireExpirationDate }),
    [action, requireExpirationDate],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<BatchStatusActionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reason: "", temperatureRecorded: "", expirationDate: null },
    mode: "onChange",
  });

  useEffect(() => {
    reset({ reason: "", temperatureRecorded: "", expirationDate: null });
  }, [reset]);

  async function onSubmit(values: BatchStatusActionFormValues) {
    const reason = values.reason.trim();
    try {
      if (action === "quarantine") {
        const temp = parseBatchNumber(values.temperatureRecorded);
        await onQuarantine(batch.id, {
          reason,
          ...(temp !== null ? { temperatureRecorded: temp } : {}),
        });
        return;
      }
      if (action === "release") {
        await onRelease(batch.id, reason ? { reason } : undefined);
        return;
      }
      await onExpire(batch.id, buildExpirePayload(values, reason));
    } catch {
      return;
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        <Text size="sm" c="var(--text-secondary)">
          Lote:{" "}
          <Text span ff="monospace" fw={600} c="var(--text-main)">
            {batch.batchCode || "Sem código"}
          </Text>
          {batch.item ? ` · ${batch.item.name}` : ""}
        </Text>

        {action === "expire" && (
          <Alert icon={<FaExclamationTriangle size={14} />} color="red" variant="light" radius="md">
            O status vencido é definitivo e impede edições, novas liberações, recebimentos ou
            ajustes neste lote.
          </Alert>
        )}

        {requireExpirationDate && (
          <Controller
            name="expirationDate"
            control={control}
            render={({ field }) => (
              <DateInput
                id="batch-status-expiration-input"
                label="Nova data de validade"
                description={`A validade atual (${formatDateOnlyToBr(batch.expirationDate)}) é futura. Informe a data de hoje ou anterior.`}
                placeholder="DD/MM/AAAA"
                valueFormat="DD/MM/YYYY"
                maxDate={getTodayIsoDate()}
                required
                value={field.value}
                onChange={(val) => field.onChange(val ?? null)}
                error={errors.expirationDate?.message}
                radius="md"
              />
            )}
          />
        )}

        <Controller
          name="reason"
          control={control}
          render={({ field }) => (
            <Textarea
              id="batch-status-reason-input"
              label={meta.reasonLabel}
              placeholder={meta.reasonPlaceholder}
              required={action === "quarantine"}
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

        {action === "quarantine" && (
          <Controller
            name="temperatureRecorded"
            control={control}
            render={({ field }) => (
              <NumberInput
                id="batch-status-temp-input"
                label="Temperatura registrada (opcional)"
                suffix=" °C"
                decimalScale={1}
                value={field.value}
                onChange={field.onChange}
                error={errors.temperatureRecorded?.message}
                radius="md"
              />
            )}
          />
        )}

        <Group justify="flex-end" mt="xs">
          <Button variant="default" onClick={onClose} radius="md" disabled={loading}>
            Cancelar
          </Button>
          <Button
            id="batch-status-submit-btn"
            type="submit"
            color={meta.color}
            radius="md"
            loading={loading}
            disabled={loading || !isValid}
          >
            {meta.confirmLabel}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function BatchStatusActionModal(props: BatchStatusActionModalProps) {
  const meta = props.target ? ACTION_META[props.target.action] : ACTION_META.quarantine;

  return (
    <Modal
      opened={Boolean(props.target)}
      onClose={props.onClose}
      title={
        <Group gap="sm">
          <ThemeIcon size="md" radius="md" color={meta.color} variant="filled">
            {meta.icon}
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            {meta.title}
          </Text>
        </Group>
      }
      size="md"
      radius="lg"
    >
      {props.target && (
        <StatusActionForm
          key={`${props.target.batch.id}-${props.target.action}`}
          target={props.target}
          loading={props.loading}
          onClose={props.onClose}
          onQuarantine={props.onQuarantine}
          onRelease={props.onRelease}
          onExpire={props.onExpire}
        />
      )}
    </Modal>
  );
}
