import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Group,
  Modal,
  ScrollArea,
  Select,
  Stack,
  Switch,
  Text,
  Textarea,
  TextInput,
  ThemeIcon,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FaMapMarkerAlt } from "react-icons/fa";
import { createLocationFormSchema } from "../../../../schemas/locations";
import type {
  CreateLocationPayload,
  LocationOutput,
  UpdateLocationPayload,
} from "../../../../types/api.contracts";
import { EMPTY_LOCATION_FORM, type LocationFormValues } from "../../../../types/locations";
import {
  buildCreateLocationPayload,
  buildUpdateLocationPayload,
  isLocationFormUnchanged,
  normalizeLocationCode,
} from "../../../../utils";

interface LocationFormModalProps {
  opened: boolean;
  onClose: () => void;
  editing: LocationOutput | null;
  saving: boolean;
  isGlobalContext: boolean;
  activeFacilityName: string | null;
  facilityOptions: { value: string; label: string }[];
  onSave: (payload: CreateLocationPayload | UpdateLocationPayload, id?: string) => Promise<void>;
}

export function LocationFormModal({
  opened,
  onClose,
  editing,
  saving,
  isGlobalContext,
  activeFacilityName,
  facilityOptions,
  onSave,
}: LocationFormModalProps) {
  const requireFacilityId = !editing && isGlobalContext;
  const schema = useMemo(() => createLocationFormSchema(requireFacilityId), [requireFacilityId]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<LocationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_LOCATION_FORM,
    mode: "onChange",
  });

  const watchedValues = useWatch({ control }) as LocationFormValues;
  const unchanged = Boolean(editing && isLocationFormUnchanged(watchedValues, editing));

  useEffect(() => {
    if (!opened) return;
    if (editing) {
      reset({
        facilityId: editing.facilityId ?? "",
        code: editing.code ?? "",
        name: editing.name ?? "",
        description: editing.description ?? "",
        isActive: editing.isActive ?? true,
      });
    } else {
      reset(EMPTY_LOCATION_FORM);
    }
  }, [opened, editing, reset]);

  async function onSubmit(values: LocationFormValues) {
    if (editing && isLocationFormUnchanged(values, editing)) {
      notifications.show({
        title: "Sem alterações",
        message: "Nenhuma alteração foi realizada nos dados do local de estoque.",
        color: "blue",
      });
      onClose();
      return;
    }

    const payload = editing
      ? buildUpdateLocationPayload(values)
      : buildCreateLocationPayload(values, isGlobalContext);

    try {
      await onSave(payload, editing?.id);
    } catch {
      return;
    }
  }

  const readOnlyFacilityLabel = editing
    ? (editing.facility?.name ?? "—")
    : (activeFacilityName ?? "Unidade ativa");
  const readOnlyFacilityDescription = editing
    ? "A unidade não pode ser alterada após o cadastro."
    : "Vinculado automaticamente à unidade ativa.";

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
            {editing ? "Editar Local de Estoque" : "Novo Local de Estoque"}
          </Text>
        </Group>
      }
      size="md"
      radius="lg"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap="md">
          {requireFacilityId ? (
            <Controller
              name="facilityId"
              control={control}
              render={({ field }) => (
                <Select
                  id="location-facility-select"
                  label="Unidade"
                  placeholder="Selecione a unidade"
                  data={facilityOptions}
                  value={field.value || null}
                  onChange={(value) => field.onChange(value ?? "")}
                  searchable
                  required
                  error={errors.facilityId?.message}
                  radius="md"
                />
              )}
            />
          ) : (
            <TextInput
              id="location-facility-readonly"
              label="Unidade"
              value={readOnlyFacilityLabel}
              description={readOnlyFacilityDescription}
              disabled
              radius="md"
            />
          )}

          <Controller
            name="code"
            control={control}
            render={({ field }) => (
              <TextInput
                id="location-code-input"
                label="Código"
                placeholder="Ex.: ALM-A01"
                description="De 2 a 50 caracteres (A–Z, 0–9, ponto, hífen ou sublinhado)."
                required
                value={field.value}
                onChange={(e) => field.onChange(normalizeLocationCode(e.currentTarget.value))}
                onBlur={field.onBlur}
                error={errors.code?.message}
                styles={{ input: { fontFamily: "monospace", textTransform: "uppercase" } }}
                radius="md"
              />
            )}
          />

          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextInput
                id="location-name-input"
                label="Nome"
                placeholder="Ex.: Prateleira A - Corredor 1"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.name?.message}
                radius="md"
              />
            )}
          />

          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <Textarea
                id="location-description-input"
                label="Descrição"
                placeholder="Detalhes sobre acesso, capacidade ou restrições do local..."
                minRows={3}
                maxLength={500}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.description?.message}
                radius="md"
              />
            )}
          />

          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <Switch
                id="location-active-switch"
                label="Local de estoque ativo"
                checked={field.value}
                onChange={(e) => field.onChange(e.currentTarget.checked)}
              />
            )}
          />

          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={onClose} radius="md" disabled={saving}>
              Cancelar
            </Button>
            <Button
              id="location-submit-btn"
              type="submit"
              radius="md"
              loading={saving}
              disabled={saving || !isValid || unchanged}
            >
              {editing ? "Salvar Alterações" : "Cadastrar Local"}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
