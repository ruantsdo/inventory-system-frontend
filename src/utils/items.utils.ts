import type { AttributeFieldDefinition, AttributesSchema } from "../types/api.contracts";
import type { CreateItemPayload, ItemFormValues, ItemOutput } from "../types/items";
import { extractIsoDateOnly } from "./date.utils";

function resolveInitialAttributeValue(
  raw: unknown,
  type: AttributeFieldDefinition["type"],
): unknown {
  if (type === "boolean") return typeof raw === "boolean" ? raw : false;
  if (type === "number") return typeof raw === "number" ? raw : "";
  if (type === "date") return typeof raw === "string" ? extractIsoDateOnly(raw) : null;
  if (type === "enum") return typeof raw === "string" ? raw : null;
  return typeof raw === "string" ? raw : "";
}

export function buildInitialAttributesValues(
  existing: Record<string, unknown> | null | undefined,
  schema: AttributesSchema | null | undefined,
): Record<string, unknown> {
  if (!schema) return {};
  const result: Record<string, unknown> = {};
  for (const [key, def] of Object.entries(schema)) {
    result[key] = resolveInitialAttributeValue(existing?.[key], def.type);
  }
  return result;
}

function sanitizeNumberAttribute(raw: unknown): number | undefined {
  const num = typeof raw === "number" ? raw : Number(String(raw).trim());
  return Number.isFinite(num) ? num : undefined;
}

function sanitizeAttributeValue(
  raw: unknown,
  type: AttributeFieldDefinition["type"],
): unknown | undefined {
  if (type === "boolean") return typeof raw === "boolean" ? raw : undefined;
  if (raw === undefined || raw === null || raw === "") return undefined;
  if (type === "number") return sanitizeNumberAttribute(raw);
  if (type === "date") {
    return typeof raw === "string" ? (extractIsoDateOnly(raw) ?? undefined) : undefined;
  }
  return typeof raw === "string" ? raw.trim() || undefined : undefined;
}

export function sanitizeDynamicAttributes(
  values: Record<string, unknown>,
  schema: AttributesSchema | null | undefined,
): Record<string, unknown> | null {
  if (!schema) return null;
  const sanitized: Record<string, unknown> = {};
  for (const [key, def] of Object.entries(schema)) {
    const normalized = sanitizeAttributeValue(values[key], def.type);
    if (normalized !== undefined) {
      sanitized[key] = normalized;
    }
  }
  return Object.keys(sanitized).length > 0 ? sanitized : null;
}

function parseUnitSize(value: number | string | null | undefined): number | null {
  if (value === undefined || value === null || value === "") return null;
  const num = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  return Number.isFinite(num) ? num : null;
}

export function buildItemPayload(
  values: ItemFormValues,
  schema: AttributesSchema | null | undefined,
): CreateItemPayload {
  const gtin = values.gtin.trim();
  const description = values.description.trim();
  return {
    identifier: values.identifier.trim(),
    gtin: gtin || null,
    name: values.name.trim(),
    description: description || null,
    itemTypeId: values.itemTypeId || null,
    unitOfMeasurement: values.unitOfMeasurement.trim(),
    unitSize: parseUnitSize(values.unitSize),
    isActive: values.isActive,
    manufacturerId: values.manufacturerId || null,
    supplierId: values.supplierId || null,
    attributes: sanitizeDynamicAttributes(values.attributes, schema),
  };
}

export function isItemFormUnchanged(
  values: ItemFormValues,
  editing: ItemOutput,
  schema: AttributesSchema | null | undefined,
): boolean {
  const current = buildItemPayload(values, schema);
  const original: CreateItemPayload = {
    identifier: editing.identifier.trim(),
    gtin: editing.gtin?.trim() || null,
    name: editing.name.trim(),
    description: editing.description?.trim() || null,
    itemTypeId: editing.itemTypeId || null,
    unitOfMeasurement: editing.unitOfMeasurement.trim(),
    unitSize: parseUnitSize(editing.unitSize),
    isActive: editing.isActive,
    manufacturerId: editing.manufacturerId || null,
    supplierId: editing.supplierId || null,
    attributes: sanitizeDynamicAttributes(
      buildInitialAttributesValues(editing.attributes, schema),
      schema,
    ),
  };
  return JSON.stringify(current) === JSON.stringify(original);
}

export function isItemAttributesUnchanged(
  values: Record<string, unknown>,
  editing: ItemOutput,
  schema: AttributesSchema | null | undefined,
): boolean {
  const current = sanitizeDynamicAttributes(values, schema);
  const original = sanitizeDynamicAttributes(
    buildInitialAttributesValues(editing.attributes, schema),
    schema,
  );
  return JSON.stringify(current) === JSON.stringify(original);
}
