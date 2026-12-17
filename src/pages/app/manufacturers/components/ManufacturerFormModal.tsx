import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Group, Modal, ScrollArea, Stack, Text, ThemeIcon } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { FaIndustry } from "react-icons/fa";
import { SupplyChainFormFields } from "../../../../components";
import { manufacturerFormSchema } from "../../../../schemas/manufacturers";
import { useReferenceDataStore } from "../../../../stores/utils";
import type {
  CreateManufacturerPayload,
  ManufacturerOutput,
  UpdateManufacturerPayload,
} from "../../../../types/api.contracts";
import {
  EMPTY_MANUFACTURER_FORM,
  type ManufacturerFormValues,
} from "../../../../types/manufacturers";
import {
  buildManufacturerPayload,
  isManufacturerFormUnchanged,
  resolveStateUf,
} from "../../../../utils";

interface ManufacturerFormModalProps {
  opened: boolean;
  onClose: () => void;
  editing: ManufacturerOutput | null;
  saving: boolean;
  onSave: (
    payload: CreateManufacturerPayload | UpdateManufacturerPayload,
    id?: string,
  ) => Promise<void>;
}

export function ManufacturerFormModal({
  opened,
  onClose,
  editing,
  saving,
  onSave,
}: ManufacturerFormModalProps) {
  const { cities, loadReferenceData } = useReferenceDataStore();

  useEffect(() => {
    loadReferenceData();
  }, [loadReferenceData]);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ManufacturerFormValues>({
    resolver: zodResolver(manufacturerFormSchema),
    defaultValues: EMPTY_MANUFACTURER_FORM,
    mode: "onChange",
  });

  const selectedState = useWatch({ control, name: "state" });
  const selectedCountry = useWatch({ control, name: "country" });

  useEffect(() => {
    if (!opened) return;
    if (editing) {
      const initialUf = resolveStateUf(editing.city?.state);

      reset({
        name: editing.name ?? "",
        tradeName: editing.tradeName ?? "",
        country: editing.country ?? "BR",
        cnpj: editing.cnpj ?? "",
        stateRegistration: editing.stateRegistration ?? "",
        regulatoryCode: editing.regulatoryCode ?? "",
        website: editing.website ?? "",
        state: initialUf,
        cityId: editing.cityId ?? "",
        zipCode: editing.address?.zipCode ?? "",
        street: editing.address?.street ?? "",
        number: editing.address?.number ?? "",
        complement: editing.address?.complement ?? "",
        neighborhood: editing.address?.neighborhood ?? "",
        contactPerson: editing.contact?.contactPerson ?? "",
        email: editing.contact?.email ?? "",
        phone: editing.contact?.phone ?? "",
        isActive: editing.isActive ?? true,
      });
    } else {
      const activeCity = cities.find((c) => c.state) || cities[0];
      const defaultUf = resolveStateUf(activeCity?.state);

      reset({
        ...EMPTY_MANUFACTURER_FORM,
        state: defaultUf,
      });
    }
  }, [opened, editing, reset, cities]);

  async function onSubmit(values: ManufacturerFormValues) {
    if (editing && isManufacturerFormUnchanged(values, editing)) {
      notifications.show({
        title: "Sem alterações",
        message: "Nenhuma alteração foi realizada nos dados do fabricante.",
        color: "blue",
      });
      return;
    }

    const payload = buildManufacturerPayload(values);
    try {
      await onSave(payload, editing?.id);
    } catch {
      return;
    }
  }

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
            <FaIndustry size={14} />
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            {editing ? "Editar Fabricante" : "Novo Fabricante"}
          </Text>
        </Group>
      }
      size="lg"
      radius="lg"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap="md">
          <SupplyChainFormFields
            control={control}
            errors={errors}
            setValue={setValue}
            selectedCountry={selectedCountry}
            selectedState={selectedState}
            idPrefix="manufacturer"
            namePlaceholder="Ex: Laboratórios Eurofarma S.A."
            tradeNamePlaceholder="Ex: Eurofarma"
            websitePlaceholder="https://www.fabricante.com"
            activeSwitchLabel="Fabricante ativo para novas operações"
          />

          <Group justify="flex-end" mt="xs">
            <Button variant="subtle" radius="md" color="gray" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
            <Button id="manufacturer-form-submit-btn" type="submit" radius="md" loading={saving}>
              {editing ? "Salvar Alterações" : "Cadastrar Fabricante"}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
