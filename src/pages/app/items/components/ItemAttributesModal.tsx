import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Group,
  Loader,
  Modal,
  ScrollArea,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useCallback, useEffect, useRef, useState } from "react";
import { type Resolver, useForm } from "react-hook-form";
import { FaSlidersH } from "react-icons/fa";
import {
  createItemAttributesFormSchema,
  type ItemAttributesFormValues,
} from "../../../../schemas/items";
import type {
  AttributesSchema,
  ItemOutput,
  UpdateItemAttributesPayload,
} from "../../../../types/api.contracts";
import {
  buildInitialAttributesValues,
  isItemAttributesUnchanged,
  sanitizeDynamicAttributes,
} from "../../../../utils";
import { DynamicAttributesFields } from "./DynamicAttributesFields";

interface ItemAttributesModalProps {
  opened: boolean;
  onClose: () => void;
  item: ItemOutput | null;
  saving: boolean;
  onSave: (id: string, payload: UpdateItemAttributesPayload) => Promise<void>;
  resolveItemTypeSchema: (itemTypeId: string) => Promise<AttributesSchema | null>;
}

export function ItemAttributesModal({
  opened,
  onClose,
  item,
  saving,
  onSave,
  resolveItemTypeSchema,
}: ItemAttributesModalProps) {
  const [schema, setSchema] = useState<AttributesSchema | null>(null);
  const [loadingSchema, setLoadingSchema] = useState(false);
  const schemaRef = useRef<AttributesSchema | null>(null);

  const dynamicResolver: Resolver<ItemAttributesFormValues> = useCallback(
    (values, context, options) =>
      zodResolver(createItemAttributesFormSchema(schemaRef.current))(values, context, options),
    [],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ItemAttributesFormValues>({
    resolver: dynamicResolver,
    defaultValues: { attributes: {} },
    mode: "onChange",
  });

  useEffect(() => {
    if (!opened || !item?.itemTypeId) {
      schemaRef.current = null;
      setSchema(null);
      return;
    }

    let cancelled = false;
    const loadSchema = async () => {
      setLoadingSchema(true);
      let resolvedSchema: AttributesSchema | null = null;
      try {
        resolvedSchema = await resolveItemTypeSchema(item.itemTypeId as string);
      } finally {
        if (!cancelled) setLoadingSchema(false);
      }

      if (cancelled) return;
      schemaRef.current = resolvedSchema;
      setSchema(resolvedSchema);
      reset({
        attributes: buildInitialAttributesValues(item.attributes, resolvedSchema),
      });
    };

    loadSchema();

    return () => {
      cancelled = true;
    };
  }, [opened, item, resolveItemTypeSchema, reset]);

  const onSubmit = async (values: ItemAttributesFormValues) => {
    if (!item) return;

    if (isItemAttributesUnchanged(values.attributes, item, schemaRef.current)) {
      notifications.show({
        title: "Sem alterações",
        message: "Nenhuma alteração foi realizada nos atributos do item.",
        color: "blue",
      });
      return;
    }

    try {
      await onSave(item.id, {
        attributes: sanitizeDynamicAttributes(values.attributes, schemaRef.current),
      });
    } catch {
      return;
    }
  };

  const hasFields = Boolean(schema && Object.keys(schema).length > 0);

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
            <FaSlidersH size={14} />
          </ThemeIcon>
          <Stack gap={0}>
            <Text fw={700} c="var(--text-main)" size="sm">
              Atributos do Item
            </Text>
            {item && (
              <Text size="xs" c="var(--text-secondary)">
                {item.name} ({item.identifier})
              </Text>
            )}
          </Stack>
        </Group>
      }
      size="lg"
      radius="lg"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      {loadingSchema ? (
        <Box className="flex items-center justify-center py-12">
          <Loader size="md" />
        </Box>
      ) : !hasFields ? (
        <Stack gap="md">
          <Text size="sm" c="var(--text-secondary)">
            O tipo de item vinculado não possui atributos dinâmicos configurados.
          </Text>
          <Group justify="flex-end">
            <Button variant="subtle" color="gray" radius="md" onClick={onClose}>
              Fechar
            </Button>
          </Group>
        </Stack>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack gap="md">
            <DynamicAttributesFields
              control={control}
              attributesSchema={schema}
              errors={errors}
              idPrefix="item-attr-modal"
            />
            <Group justify="flex-end" mt="xs">
              <Button variant="subtle" radius="md" color="gray" onClick={onClose} disabled={saving}>
                Cancelar
              </Button>
              <Button id="item-attr-submit-btn" type="submit" radius="md" loading={saving}>
                Salvar Atributos
              </Button>
            </Group>
          </Stack>
        </form>
      )}
    </Modal>
  );
}
