import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Divider,
  Grid,
  Group,
  Modal,
  NumberInput,
  ScrollArea,
  Stack,
  Text,
  Textarea,
  TextInput,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FaTruck } from "react-icons/fa";
import { SupplyChainFormFields } from "../../../../components";
import { supplierFormSchema } from "../../../../schemas/suppliers";
import { useReferenceDataStore } from "../../../../stores/utils";
import type {
  CreateSupplierPayload,
  SupplierOutput,
  UpdateSupplierPayload,
} from "../../../../types/api.contracts";
import { EMPTY_SUPPLIER_FORM, type SupplierFormValues } from "../../../../types/suppliers";
import { buildSupplierPayload, isSupplierFormUnchanged, resolveStateUf } from "../../../../utils";

interface SupplierFormModalProps {
  opened: boolean;
  onClose: () => void;
  editing: SupplierOutput | null;
  saving: boolean;
  onSave: (payload: CreateSupplierPayload | UpdateSupplierPayload, id?: string) => Promise<void>;
}

export function SupplierFormModal({
  opened,
  onClose,
  editing,
  saving,
  onSave,
}: SupplierFormModalProps) {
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
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: EMPTY_SUPPLIER_FORM,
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
        defaultLeadTimeDays:
          editing.defaultLeadTimeDays !== null && editing.defaultLeadTimeDays !== undefined
            ? editing.defaultLeadTimeDays
            : "",
        minOrderValue:
          editing.minOrderValue !== null && editing.minOrderValue !== undefined
            ? Number(editing.minOrderValue)
            : "",
        paymentTerms: editing.paymentTerms ?? "",
        notes: editing.notes ?? "",
      });
    } else {
      const activeCity = cities.find((c) => c.state) || cities[0];
      const defaultUf = resolveStateUf(activeCity?.state);

      reset({
        ...EMPTY_SUPPLIER_FORM,
        state: defaultUf,
      });
    }
  }, [opened, editing, reset, cities]);

  async function onSubmit(values: SupplierFormValues) {
    if (editing && isSupplierFormUnchanged(values, editing)) {
      notifications.show({
        title: "Sem alterações",
        message: "Nenhuma alteração foi realizada nos dados do fornecedor.",
        color: "blue",
      });
      return;
    }

    const payload = buildSupplierPayload(values);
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
            <FaTruck size={14} />
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            {editing ? "Editar Fornecedor" : "Novo Fornecedor"}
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
            idPrefix="supplier"
            namePlaceholder="Ex: Distribuidora Hospitalar Central Ltda"
            tradeNamePlaceholder="Ex: Central Farma"
            websitePlaceholder="https://www.fornecedor.com"
            activeSwitchLabel="Fornecedor ativo para novas compras"
          />

          <Divider />

          <Box>
            <Title order={6} c="var(--text-secondary)" mb="xs">
              Condições Comerciais
            </Title>
            <Stack gap="sm">
              <Grid gutter="sm">
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="defaultLeadTimeDays"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="supplier-form-lead-time"
                        label="Lead Time Padrão (dias)"
                        placeholder="Ex: 5"
                        min={0}
                        allowDecimal={false}
                        radius="md"
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.defaultLeadTimeDays?.message}
                      />
                    )}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="minOrderValue"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="supplier-form-min-order"
                        label="Valor Mínimo de Pedido"
                        placeholder="Ex: 500,00"
                        prefix="R$ "
                        min={0}
                        decimalScale={2}
                        decimalSeparator=","
                        thousandSeparator="."
                        radius="md"
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.minOrderValue?.message}
                      />
                    )}
                  />
                </Grid.Col>
              </Grid>

              <Controller
                name="paymentTerms"
                control={control}
                render={({ field }) => (
                  <TextInput
                    id="supplier-form-payment-terms"
                    label="Condições de Pagamento"
                    placeholder="Ex: 30/60 dias via boleto"
                    radius="md"
                    {...field}
                    error={errors.paymentTerms?.message}
                  />
                )}
              />

              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <Textarea
                    id="supplier-form-notes"
                    label="Observações"
                    placeholder="Informações adicionais de entrega, faturamento ou SLA..."
                    autosize
                    minRows={2}
                    maxRows={4}
                    radius="md"
                    {...field}
                    error={errors.notes?.message}
                  />
                )}
              />
            </Stack>
          </Box>

          <Group justify="flex-end" mt="xs">
            <Button variant="subtle" radius="md" color="gray" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
            <Button id="supplier-form-submit-btn" type="submit" radius="md" loading={saving}>
              {editing ? "Salvar Alterações" : "Cadastrar Fornecedor"}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
