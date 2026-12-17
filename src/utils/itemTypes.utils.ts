import type {
  AttributeFieldRow,
  AttributesSchema,
  CreateItemTypePayload,
  ItemTypeFormValues,
  ItemTypeOutput,
} from "../types/itemTypes";

export function slugifyTitle(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "");
}

export function attributesSchemaToRows(
  schema: AttributesSchema | null | undefined,
): AttributeFieldRow[] {
  if (!schema) return [];
  return Object.entries(schema).map(([key, def]) => ({
    key,
    label: def.label,
    type: def.type,
    required: Boolean(def.required),
    options: def.type === "enum" ? [...(def.options ?? [])] : [],
  }));
}

export function rowsToAttributesSchema(rows: AttributeFieldRow[]): AttributesSchema | null {
  if (!rows || rows.length === 0) return null;
  const schema: AttributesSchema = {};
  for (const row of rows) {
    const key = row.key.trim();
    if (!key) continue;
    schema[key] = {
      label: row.label.trim(),
      type: row.type,
      ...(row.required ? { required: true } : {}),
      ...(row.type === "enum"
        ? {
            options: row.options.map((opt) => opt.trim()).filter(Boolean),
          }
        : {}),
    };
  }
  return Object.keys(schema).length > 0 ? schema : null;
}

export function buildItemTypePayload(values: ItemTypeFormValues): CreateItemTypePayload {
  const description = values.description.trim();
  const attributesSchema = rowsToAttributesSchema(values.attributes);
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    description: description || null,
    attributesSchema,
  };
}

function normalizeItemTypeForComparison(data: {
  title: string;
  slug: string;
  description?: string | null;
  attributes: AttributeFieldRow[];
}) {
  return {
    title: data.title.trim(),
    slug: data.slug.trim(),
    description: (data.description ?? "").trim(),
    attributes: data.attributes.map((row) => ({
      key: row.key.trim(),
      label: row.label.trim(),
      type: row.type,
      required: Boolean(row.required),
      options: row.type === "enum" ? row.options.map((o) => o.trim()).filter(Boolean) : [],
    })),
  };
}

export function isItemTypeFormUnchanged(
  values: ItemTypeFormValues,
  editing: ItemTypeOutput,
): boolean {
  const current = normalizeItemTypeForComparison(values);
  const original = normalizeItemTypeForComparison({
    title: editing.title,
    slug: editing.slug,
    description: editing.description,
    attributes: attributesSchemaToRows(editing.attributesSchema),
  });
  return JSON.stringify(current) === JSON.stringify(original);
}
