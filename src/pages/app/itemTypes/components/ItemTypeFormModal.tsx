import { zodResolver } from "@hookform/resolvers/zod";
import {
  ActionIcon,
  Box,
  Button,
  Divider,
  Grid,
  Group,
  Modal,
  Paper,
  ScrollArea,
  Select,
  Stack,
  Switch,
  TagsInput,
  Text,
  Textarea,
  TextInput,
  ThemeIcon,
  Title,
  Tooltip,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useEffect, useRef } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { FaPlus, FaTags, FaTrash } from "react-icons/fa";
import { itemTypeFormSchema } from "../../../../schemas/itemTypes";
import type {
  CreateItemTypePayload,
  ItemTypeOutput,
  UpdateItemTypePayload,
} from "../../../../types/api.contracts";
import {
  ATTRIBUTE_FIELD_TYPE_OPTIONS,
  EMPTY_ITEM_TYPE_FORM,
  type ItemTypeFormValues,
} from "../../../../types/itemTypes";
import {
  attributesSchemaToRows,
  buildItemTypePayload,
  isItemTypeFormUnchanged,
  slugifyTitle,
} from "../../../../utils";

interface ItemTypeFormModalProps {
  opened: boolean;
  onClose: () => void;
  editing: ItemTypeOutput | null;
  saving: boolean;
  onSave: (payload: CreateItemTypePayload | UpdateItemTypePayload, id?: string) => Promise<void>;
}

export function ItemTypeFormModal({
  opened,
  onClose,
  editing,
  saving,
  onSave,
}: ItemTypeFormModalProps) {
  const slugTouchedRef = useRef(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ItemTypeFormValues>({
    resolver: zodResolver(itemTypeFormSchema),
    defaultValues: EMPTY_ITEM_TYPE_FORM,
    mode: "onChange",
  });

  const watchedAttributes = useWatch({ control, name: "attributes" });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "attributes",
  });

  useEffect(() => {
    if (!opened) return;
    if (editing) {
      slugTouchedRef.current = true;
      reset({
        title: editing.title ?? "",
        slug: editing.slug ?? "",
        description: editing.description ?? "",
        attributes: attributesSchemaToRows(editing.attributesSchema),
      });
    } else {
      slugTouchedRef.current = false;
      reset(EMPTY_ITEM_TYPE_FORM);
    }
  }, [opened, editing, reset]);

  const onSubmit = async (values: ItemTypeFormValues) => {
    if (editing && isItemTypeFormUnchanged(values, editing)) {
      notifications.show({
        title: "Sem alterações",
        message: "Nenhuma alteração foi realizada nos dados do tipo de item.",
        color: "blue",
      });
      return;
    }

    try {
      const payload = buildItemTypePayload(values);
      await onSave(payload, editing?.id);
    } catch {
      return;
    }
  };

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
            <FaTags size={14} />
          </ThemeIcon>
          <Text fw={700} c="var(--text-main)">
            {editing ? "Editar Tipo de Item" : "Novo Tipo de Item"}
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
              Informações Básicas
            </Title>
            <Stack gap="sm">
              <Grid>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="title"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="item-type-form-title"
                        label="Título"
                        placeholder="Ex: Medicamento Controlado"
                        withAsterisk
                        radius="md"
                        {...field}
                        onChange={(e) => {
                          const nextTitle = e.currentTarget.value;
                          field.onChange(nextTitle);
                          if (!editing && !slugTouchedRef.current) {
                            setValue("slug", slugifyTitle(nextTitle), {
                              shouldValidate: true,
                            });
                          }
                        }}
                        error={errors.title?.message}
                      />
                    )}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <Controller
                    name="slug"
                    control={control}
                    render={({ field }) => (
                      <TextInput
                        id="item-type-form-slug"
                        label="Slug"
                        placeholder="ex: medicamento-controlado"
                        withAsterisk
                        radius="md"
                        styles={{ input: { fontFamily: "monospace" } }}
                        {...field}
                        onChange={(e) => {
                          slugTouchedRef.current = true;
                          field.onChange(e.currentTarget.value.toLowerCase());
                        }}
                        error={errors.slug?.message}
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
                    id="item-type-form-description"
                    label="Descrição"
                    placeholder="Descreva a finalidade e regras gerais deste tipo de item..."
                    autosize
                    minRows={2}
                    maxRows={4}
                    radius="md"
                    {...field}
                    error={errors.description?.message}
                  />
                )}
              />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Group justify="space-between" align="center" mb="xs">
              <Box>
                <Title order={6} c="var(--text-secondary)">
                  Esquema de Atributos Dinâmicos
                </Title>
                <Text size="xs" c="dimmed">
                  Defina os campos extras exibidos e validados nos itens deste tipo.
                </Text>
              </Box>
              <Button
                id="item-type-add-attribute-btn"
                type="button"
                variant="light"
                size="xs"
                radius="md"
                leftSection={<FaPlus size={11} />}
                onClick={() =>
                  append({
                    key: "",
                    label: "",
                    type: "string",
                    required: false,
                    options: [],
                  })
                }
              >
                Adicionar atributo
              </Button>
            </Group>

            {fields.length === 0 ? (
              <Paper p="md" radius="md" withBorder className="border-border bg-background">
                <Text size="xs" c="var(--text-secondary)" ta="center">
                  Nenhum atributo configurado. Itens deste tipo usarão apenas os campos padrão.
                </Text>
              </Paper>
            ) : (
              <Stack gap="sm">
                {fields.map((fieldItem, index) => {
                  const rowType = watchedAttributes?.[index]?.type;
                  const rowErrors = errors.attributes?.[index];

                  return (
                    <Paper
                      key={fieldItem.id}
                      p="sm"
                      radius="md"
                      withBorder
                      className="border-border bg-background"
                    >
                      <Stack gap="xs">
                        <Group justify="space-between" align="center">
                          <Text size="xs" fw={600} c="var(--text-secondary)">
                            Atributo #{index + 1}
                          </Text>
                          <Tooltip label="Remover atributo" withArrow>
                            <ActionIcon
                              id={`item-type-remove-attr-${index}`}
                              variant="subtle"
                              color="red"
                              size="sm"
                              radius="md"
                              onClick={() => remove(index)}
                            >
                              <FaTrash size={12} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>

                        <Grid>
                          <Grid.Col span={{ base: 12, sm: 5 }}>
                            <Controller
                              name={`attributes.${index}.label`}
                              control={control}
                              render={({ field }) => (
                                <TextInput
                                  id={`item-type-attr-label-${index}`}
                                  label="Rótulo"
                                  placeholder="Ex: Princípio Ativo"
                                  withAsterisk
                                  size="xs"
                                  radius="md"
                                  {...field}
                                  error={rowErrors?.label?.message}
                                />
                              )}
                            />
                          </Grid.Col>
                          <Grid.Col span={{ base: 12, sm: 4 }}>
                            <Controller
                              name={`attributes.${index}.key`}
                              control={control}
                              render={({ field }) => (
                                <TextInput
                                  id={`item-type-attr-key-${index}`}
                                  label="Chave"
                                  placeholder="principio_ativo"
                                  withAsterisk
                                  size="xs"
                                  radius="md"
                                  styles={{ input: { fontFamily: "monospace" } }}
                                  {...field}
                                  error={rowErrors?.key?.message}
                                />
                              )}
                            />
                          </Grid.Col>
                          <Grid.Col span={{ base: 12, sm: 3 }}>
                            <Controller
                              name={`attributes.${index}.type`}
                              control={control}
                              render={({ field }) => (
                                <Select
                                  id={`item-type-attr-type-${index}`}
                                  label="Tipo"
                                  data={ATTRIBUTE_FIELD_TYPE_OPTIONS}
                                  size="xs"
                                  radius="md"
                                  value={field.value}
                                  onChange={(val) => {
                                    const nextType = val ?? "string";
                                    field.onChange(nextType);
                                    if (nextType !== "enum") {
                                      setValue(`attributes.${index}.options`, []);
                                    }
                                  }}
                                  error={rowErrors?.type?.message}
                                />
                              )}
                            />
                          </Grid.Col>
                        </Grid>

                        <Group justify="space-between" align="flex-start" wrap="wrap">
                          <Controller
                            name={`attributes.${index}.required`}
                            control={control}
                            render={({ field }) => (
                              <Switch
                                id={`item-type-attr-required-${index}`}
                                label="Campo obrigatório"
                                size="xs"
                                checked={field.value}
                                onChange={(e) => field.onChange(e.currentTarget.checked)}
                              />
                            )}
                          />
                        </Group>

                        {rowType === "enum" && (
                          <Controller
                            name={`attributes.${index}.options`}
                            control={control}
                            render={({ field }) => (
                              <TagsInput
                                id={`item-type-attr-options-${index}`}
                                label="Opções permitidas"
                                placeholder="Digite uma opção e pressione Enter"
                                withAsterisk
                                size="xs"
                                radius="md"
                                splitChars={[",", ";"]}
                                value={field.value}
                                onChange={field.onChange}
                                error={rowErrors?.options?.message}
                              />
                            )}
                          />
                        )}
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            )}
          </Box>

          <Group justify="flex-end" mt="xs">
            <Button variant="subtle" radius="md" color="gray" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
            <Button id="item-type-form-submit-btn" type="submit" radius="md" loading={saving}>
              {editing ? "Salvar Alterações" : "Cadastrar Tipo de Item"}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
