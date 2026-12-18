import { zodResolver } from "@hookform/resolvers/zod";
import {
  Autocomplete,
  Box,
  Button,
  Divider,
  Grid,
  Group,
  Loader,
  Modal,
  NumberInput,
  ScrollArea,
  Select,
  Stack,
  Switch,
  Text,
  Textarea,
  TextInput,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, type Resolver, useForm } from "react-hook-form";
import { FaBoxes } from "react-icons/fa";
import { createItemFormSchema } from "../../../../schemas/items";
import type {
  AttributesSchema,
  CreateItemPayload,
  ItemOutput,
  UpdateItemPayload,
} from "../../../../types/api.contracts";
import {
  EMPTY_ITEM_FORM,
  type ItemFormValues,
  UNIT_OF_MEASUREMENT_SUGGESTIONS,
} from "../../../../types/items";
import {
  buildInitialAttributesValues,
  buildItemPayload,
  isItemFormUnchanged,
} from "../../../../utils";
import { DynamicAttributesFields } from "./DynamicAttributesFields";

interface SelectOption {
  value: string;
  label: string;
}

interface ItemFormModalProps {
  opened: boolean;
  onClose: () => void;
  editing: ItemOutput | null;
  saving: boolean;
  onSave: (payload: CreateItemPayload | UpdateItemPayload, id?: string) => Promise<void>;
  itemTypeOptions: SelectOption[];
  manufacturerOptions: SelectOption[];
  supplierOptions: SelectOption[];
  resolveItemTypeSchema: (itemTypeId: string) => Promise<AttributesSchema | null>;
}

function mergeOption(
  options: SelectOption[],
  currentId?: string | null,
  currentLabel?: string | null,
): SelectOption[] {
  if (!currentId || !currentLabel) return options;
  if (options.some((opt) => opt.value === currentId)) return options;
  return [{ value: currentId, label: currentLabel }, ...options];
}

export function ItemFormModal({
  opened,
  onClose,
  editing,
  saving,
  onSave,
  itemTypeOptions,
  manufacturerOptions,
  supplierOptions,
  resolveItemTypeSchema,
}: ItemFormModalProps) {
  const [activeSchema, setActiveSchema] = useState<AttributesSchema | null>(null);
  const [loadingSchema, setLoadingSchema] = useState(false);
  const activeSchemaRef = useRef<AttributesSchema | null>(null);

  const dynamicResolver: Resolver<ItemFormValues> = useCallback(
    (values, context, options) =>
      zodResolver(createItemFormSchema(activeSchemaRef.current))(values, context, options),
    [],
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<ItemFormValues>({
    resolver: dynamicResolver,
    defaultValues: EMPTY_ITEM_FORM,
    mode: "onChange",
  });

  const loadSchemaForType = useCallback(
    async (typeId: string | null | undefined): Promise<AttributesSchema | null> => {
      if (!typeId) return null;
      setLoadingSchema(true);
      try {
        return await resolveItemTypeSchema(typeId);
      } finally {
        setLoadingSchema(false);
      }
    },
    [resolveItemTypeSchema],
  );

  useEffect(() => {
    if (!opened) {
      activeSchemaRef.current = null;
      setActiveSchema(null);
      return;
    }

    let cancelled = false;

    const initialize = async () => {
      if (editing) {
        const schema = await loadSchemaForType(editing.itemTypeId);
        if (cancelled) return;
        activeSchemaRef.current = schema;
        setActiveSchema(schema);
        reset({
          identifier: editing.identifier ?? "",
          gtin: editing.gtin ?? "",
          name: editing.name ?? "",
          description: editing.description ?? "",
          itemTypeId: editing.itemTypeId ?? "",
          unitOfMeasurement: editing.unitOfMeasurement ?? "",
          unitSize:
            editing.unitSize !== null && editing.unitSize !== undefined
              ? Number(editing.unitSize)
              : "",
          isActive: editing.isActive ?? true,
          manufacturerId: editing.manufacturerId ?? "",
          supplierId: editing.supplierId ?? "",
          attributes: buildInitialAttributesValues(editing.attributes, schema),
        });
      } else {
        activeSchemaRef.current = null;
        setActiveSchema(null);
        reset(EMPTY_ITEM_FORM);
      }
    };

    initialize();

    return () => {
      cancelled = true;
    };
  }, [opened, editing, reset, loadSchemaForType]);

  const handleItemTypeChange = async (nextTypeId: string | null) => {
    const resolvedId = nextTypeId ?? "";
    setValue("itemTypeId", resolvedId);
    const schema = await loadSchemaForType(resolvedId);
    activeSchemaRef.current = schema;
    setActiveSchema(schema);
    const seedSource =
      editing && editing.itemTypeId === resolvedId ? editing.attributes : getValues("attributes");
    setValue("attributes", buildInitialAttributesValues(seedSource, schema), {
      shouldValidate: true,
    });
  };

  const resolvedItemTypeOptions = useMemo(
    () => mergeOption(itemTypeOptions, editing?.itemTypeId, editing?.itemType?.title),
    [itemTypeOptions, editing],
  );

  const resolvedManufacturerOptions = useMemo(
    () =>
      mergeOption(
        manufacturerOptions,
        editing?.manufacturerId,
        editing?.manufacturer?.tradeName || editing?.manufacturer?.name,
      ),
    [manufacturerOptions, editing],
  );

  const resolvedSupplierOptions = useMemo(
    () =>
      mergeOption(
        supplierOptions,
        editing?.supplierId,
        editing?.supplier?.tradeName || editing?.supplier?.name,
      ),
    [supplierOptions, editing],
  );

  const onSubmit = async (values: ItemFormValues) => {
    if (editing && isItemFormUnchanged(values, editing, activeSchemaRef.current)) {
      notifications.show({
        title: "Sem alterações",
        message: "Nenhuma alteração foi realizada nos dados do item.",
        color: "blue",
      });
      return;
    }

    try {
      const payload = buildItemPayload(values, activeSchemaRef.current);
      await onSave(payload, editing?.id);
    } catch {
      return;
    }
  };

  const hasDynamicAttributes = Boolean(activeSchema && Object.keys(activeSchema).length > 0);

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
            <FaBoxes size={14} />
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            {editing ? "Editar Item" : "Novo Item"}
          </Text>
        </Group>
      }
      size="lg"
      radius="lg"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap="md">
          <Box>
            <Title order={6} c="var(--text-secondary)" mb="xs">
              Identificação e Medida
            </Title>
            <Stack gap="sm">
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextInput
                    id="item-form-name"
                    label="Nome do Item"
                    placeholder="Ex: Dipirona Sódica 500mg"
                    withAsterisk
                    radius="md"
                    {...field}
                    error={errors.name?.message}
                  />
                )}
              />

              <Grid>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="identifier"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="item-form-identifier"
                        label="Identificador (SKU / Código)"
                        placeholder="Ex: MED-DIP-500"
                        withAsterisk
                        radius="md"
                        styles={{ input: { fontFamily: "monospace" } }}
                        {...field}
                        error={errors.identifier?.message}
                      />
                    )}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="gtin"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="item-form-gtin"
                        label="GTIN / EAN"
                        placeholder="8, 12, 13 ou 14 dígitos"
                        radius="md"
                        maxLength={14}
                        {...field}
                        error={errors.gtin?.message}
                      />
                    )}
                  />
                </Grid.Col>
              </Grid>

              <Grid>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="unitOfMeasurement"
                    control={control}
                    render={({ field }) => (
                      <Autocomplete
                        id="item-form-unit-of-measurement"
                        label="Unidade de Medida"
                        placeholder="Ex: UN, CX, ML..."
                        data={UNIT_OF_MEASUREMENT_SUGGESTIONS}
                        withAsterisk
                        radius="md"
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.unitOfMeasurement?.message}
                      />
                    )}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="unitSize"
                    control={control}
                    render={({ field }) => (
                      <NumberInput
                        id="item-form-unit-size"
                        label="Tamanho / Conteúdo da Unidade"
                        placeholder="Ex: 500"
                        min={0}
                        decimalScale={4}
                        radius="md"
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.unitSize?.message}
                      />
                    )}
                  />
                </Grid.Col>
              </Grid>

              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Textarea
                    id="item-form-description"
                    label="Descrição"
                    placeholder="Observações ou especificações técnicas do item..."
                    autosize
                    minRows={2}
                    maxRows={4}
                    radius="md"
                    {...field}
                    error={errors.description?.message}
                  />
                )}
              />

              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <Switch
                    id="item-form-is-active"
                    label="Item ativo para movimentação"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.currentTarget.checked)}
                  />
                )}
              />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Title order={6} c="var(--text-secondary)" mb="xs">
              Classificação e Suprimentos
            </Title>
            <Stack gap="sm">
              <Controller
                name="itemTypeId"
                control={control}
                render={({ field }) => (
                  <Select
                    id="item-form-item-type"
                    label="Tipo de Item"
                    placeholder="Selecione o tipo de item"
                    data={resolvedItemTypeOptions}
                    searchable
                    clearable
                    radius="md"
                    value={field.value || null}
                    onChange={handleItemTypeChange}
                    error={errors.itemTypeId?.message}
                  />
                )}
              />

              <Grid>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="manufacturerId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        id="item-form-manufacturer"
                        label="Fabricante"
                        placeholder="Selecione o fabricante"
                        data={resolvedManufacturerOptions}
                        searchable
                        clearable
                        radius="md"
                        value={field.value || null}
                        onChange={(val) => field.onChange(val ?? "")}
                        error={errors.manufacturerId?.message}
                      />
                    )}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="supplierId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        id="item-form-supplier"
                        label="Fornecedor"
                        placeholder="Selecione o fornecedor"
                        data={resolvedSupplierOptions}
                        searchable
                        clearable
                        radius="md"
                        value={field.value || null}
                        onChange={(val) => field.onChange(val ?? "")}
                        error={errors.supplierId?.message}
                      />
                    )}
                  />
                </Grid.Col>
              </Grid>
            </Stack>
          </Box>

          {(loadingSchema || hasDynamicAttributes) && (
            <>
              <Divider />
              <Box>
                <Title order={6} c="var(--text-secondary)" mb="xs">
                  Atributos Específicos do Tipo
                </Title>
                {loadingSchema ? (
                  <Group gap="xs" py="sm">
                    <Loader size="xs" />
                    <Text size="xs" c="var(--text-secondary)">
                      Carregando esquema de atributos...
                    </Text>
                  </Group>
                ) : (
                  <DynamicAttributesFields
                    control={control}
                    attributesSchema={activeSchema}
                    errors={errors}
                    idPrefix="item-form-attr"
                  />
                )}
              </Box>
            </>
          )}

          <Group justify="flex-end" mt="xs">
            <Button variant="subtle" radius="md" color="gray" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
            <Button id="item-form-submit-btn" type="submit" radius="md" loading={saving}>
              {editing ? "Salvar Alterações" : "Cadastrar Item"}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
