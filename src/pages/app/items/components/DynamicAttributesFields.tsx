import { Grid, NumberInput, Select, Switch, TextInput } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import {
  type Control,
  Controller,
  type ControllerRenderProps,
  type FieldErrors,
  type FieldValues,
  type Path,
} from "react-hook-form";
import type { AttributeFieldDefinition, AttributesSchema } from "../../../../types/api.contracts";

interface DynamicAttributesFieldsProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  attributesSchema: AttributesSchema | null | undefined;
  errors?: FieldErrors<TFieldValues>;
  idPrefix: string;
}

function renderDynamicInput<TFieldValues extends FieldValues>(
  fieldId: string,
  def: AttributeFieldDefinition,
  field: ControllerRenderProps<TFieldValues, Path<TFieldValues>>,
  fieldError?: string,
) {
  if (def.type === "number") {
    const numValue =
      typeof field.value === "number" || typeof field.value === "string" ? field.value : "";
    return (
      <NumberInput
        id={fieldId}
        label={def.label}
        withAsterisk={Boolean(def.required)}
        radius="md"
        value={numValue}
        onChange={field.onChange}
        error={fieldError}
      />
    );
  }

  if (def.type === "boolean") {
    return (
      <Switch
        id={fieldId}
        label={def.label}
        checked={Boolean(field.value)}
        onChange={(e) => field.onChange(e.currentTarget.checked)}
        error={fieldError}
      />
    );
  }

  if (def.type === "date") {
    return (
      <DateInput
        id={fieldId}
        label={def.label}
        placeholder="DD/MM/AAAA"
        valueFormat="DD/MM/YYYY"
        clearable
        withAsterisk={Boolean(def.required)}
        radius="md"
        value={typeof field.value === "string" && field.value ? field.value : null}
        onChange={(val) => field.onChange(val ?? null)}
        error={fieldError}
      />
    );
  }

  if (def.type === "enum") {
    return (
      <Select
        id={fieldId}
        label={def.label}
        placeholder="Selecione uma opção"
        data={def.options ?? []}
        searchable
        clearable={!def.required}
        withAsterisk={Boolean(def.required)}
        radius="md"
        value={typeof field.value === "string" && field.value ? field.value : null}
        onChange={(val) => field.onChange(val ?? "")}
        error={fieldError}
      />
    );
  }

  return (
    <TextInput
      id={fieldId}
      label={def.label}
      withAsterisk={Boolean(def.required)}
      radius="md"
      value={typeof field.value === "string" ? field.value : ""}
      onChange={(e) => field.onChange(e.currentTarget.value)}
      error={fieldError}
    />
  );
}

export function DynamicAttributesFields<TFieldValues extends FieldValues>({
  control,
  attributesSchema,
  errors,
  idPrefix,
}: DynamicAttributesFieldsProps<TFieldValues>) {
  if (!attributesSchema || Object.keys(attributesSchema).length === 0) {
    return null;
  }

  const attributeErrors = (
    errors as
      | Record<string, Record<string, { message?: string } | undefined> | undefined>
      | undefined
  )?.attributes;

  return (
    <Grid>
      {Object.entries(attributesSchema).map(([key, def]) => {
        const fieldName = `attributes.${key}` as Path<TFieldValues>;
        const fieldError = attributeErrors?.[key]?.message;
        const fieldId = `${idPrefix}-${key}`;

        return (
          <Grid.Col key={key} span={{ base: 12, sm: def.type === "boolean" ? 12 : 6 }}>
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => renderDynamicInput(fieldId, def, field, fieldError)}
            />
          </Grid.Col>
        );
      })}
    </Grid>
  );
}
