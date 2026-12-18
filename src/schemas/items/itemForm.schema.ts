import dayjs from "dayjs";
import { z } from "zod";
import type {
  AttributeFieldDefinition,
  AttributeFieldType,
  AttributesSchema,
} from "../../types/api.contracts";
import type { ItemFormValues } from "../../types/items";

const GTIN_REGEX = /^(\d{8}|\d{12}|\d{13}|\d{14})$/;

const ATTRIBUTE_TYPE_VALIDATORS: Record<
  AttributeFieldType,
  (val: unknown, def: AttributeFieldDefinition) => string | null
> = {
  number: (val, def) => {
    const parsed = typeof val === "number" ? val : Number(String(val).trim());
    return Number.isFinite(parsed) ? null : `O campo "${def.label}" deve ser um número válido.`;
  },
  boolean: (val, def) =>
    typeof val === "boolean" ? null : `O campo "${def.label}" deve ser verdadeiro ou falso.`,
  date: (val, def) =>
    typeof val === "string" && dayjs(val).isValid()
      ? null
      : `O campo "${def.label}" deve ser uma data válida.`,
  enum: (val, def) =>
    typeof val === "string" && (def.options ?? []).includes(val)
      ? null
      : `Selecione uma opção válida para "${def.label}".`,
  string: (val, def) =>
    typeof val === "string" ? null : `O campo "${def.label}" deve ser um texto válido.`,
};

function isAttributeEmpty(value: unknown, type: AttributeFieldType): boolean {
  if (value === undefined || value === null) return true;
  if (type === "boolean") return false;
  if (type === "number") return value === "";
  return typeof value === "string" && value.trim() === "";
}

function validateUnknownAttributes(
  attributes: Record<string, unknown>,
  schema: AttributesSchema,
  ctx: z.RefinementCtx,
  basePath: (string | number)[],
): void {
  for (const [key, val] of Object.entries(attributes)) {
    if (Object.hasOwn(schema, key)) continue;
    if (val === undefined || val === null || val === "") continue;
    ctx.addIssue({
      code: "custom",
      message: `Atributo "${key}" não pertence ao tipo selecionado.`,
      path: [...basePath, key],
    });
  }
}

export function validateDynamicAttributes(
  attributes: Record<string, unknown>,
  schema: AttributesSchema | null | undefined,
  ctx: z.RefinementCtx,
  basePath: (string | number)[] = ["attributes"],
): void {
  if (!schema) return;
  validateUnknownAttributes(attributes, schema, ctx, basePath);

  for (const [key, def] of Object.entries(schema)) {
    const val = attributes[key];
    if (isAttributeEmpty(val, def.type)) {
      if (def.required) {
        ctx.addIssue({
          code: "custom",
          message: `O campo "${def.label}" é obrigatório.`,
          path: [...basePath, key],
        });
      }
      continue;
    }
    const typeError = ATTRIBUTE_TYPE_VALIDATORS[def.type](val, def);
    if (typeError) {
      ctx.addIssue({
        code: "custom",
        message: typeError,
        path: [...basePath, key],
      });
    }
  }
}

export const itemBaseFormSchema = z.object({
  identifier: z.string().trim().min(1, "Identificador é obrigatório."),
  gtin: z
    .string()
    .trim()
    .refine((v) => v === "" || GTIN_REGEX.test(v), {
      message: "GTIN deve conter 8, 12, 13 ou 14 dígitos numéricos.",
    }),
  name: z.string().trim().min(1, "Nome é obrigatório."),
  description: z.string(),
  itemTypeId: z.string(),
  unitOfMeasurement: z.string().trim().min(1, "Unidade de medida é obrigatória."),
  unitSize: z.union([z.number(), z.string()]).refine((v) => {
    if (v === "" || v === null || v === undefined) return true;
    const num = typeof v === "number" ? v : Number(String(v).replace(",", "."));
    return Number.isFinite(num) && num > 0;
  }, "Tamanho da unidade deve ser maior que zero."),
  isActive: z.boolean(),
  manufacturerId: z.string(),
  supplierId: z.string(),
  attributes: z.record(z.string(), z.unknown()),
});

export function createItemFormSchema(
  attributesSchema: AttributesSchema | null | undefined,
): z.ZodType<ItemFormValues, ItemFormValues> {
  return itemBaseFormSchema.superRefine((data, ctx) => {
    validateDynamicAttributes(data.attributes ?? {}, attributesSchema, ctx, ["attributes"]);
  });
}

export interface ItemAttributesFormValues {
  attributes: Record<string, unknown>;
}

export function createItemAttributesFormSchema(
  attributesSchema: AttributesSchema | null | undefined,
): z.ZodType<ItemAttributesFormValues, ItemAttributesFormValues> {
  return z
    .object({
      attributes: z.record(z.string(), z.unknown()),
    })
    .superRefine((data, ctx) => {
      validateDynamicAttributes(data.attributes ?? {}, attributesSchema, ctx, ["attributes"]);
    });
}
