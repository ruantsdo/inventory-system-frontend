import type {
  AttributeFieldDefinition,
  AttributeFieldType,
  AttributesSchema,
  CreateItemTypePayload,
  ItemTypeOutput,
  PaginatedItemTypesOutput,
  QueryItemTypePayload,
  UpdateItemTypePayload,
} from "./api.contracts";

export const ATTRIBUTE_FIELD_TYPE_META: Record<AttributeFieldType, { label: string }> = {
  string: { label: "Texto" },
  number: { label: "Número" },
  boolean: { label: "Sim / Não" },
  date: { label: "Data" },
  enum: { label: "Lista de opções" },
};

export const ATTRIBUTE_FIELD_TYPE_OPTIONS = (
  Object.entries(ATTRIBUTE_FIELD_TYPE_META) as [AttributeFieldType, { label: string }][]
).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export interface AttributeFieldRow {
  key: string;
  label: string;
  type: AttributeFieldType;
  required: boolean;
  options: string[];
}

export interface ItemTypeFormValues {
  title: string;
  slug: string;
  description: string;
  attributes: AttributeFieldRow[];
}

export const EMPTY_ITEM_TYPE_FORM: ItemTypeFormValues = {
  title: "",
  slug: "",
  description: "",
  attributes: [],
};

export type {
  AttributeFieldDefinition,
  AttributeFieldType,
  AttributesSchema,
  CreateItemTypePayload,
  ItemTypeOutput,
  PaginatedItemTypesOutput,
  QueryItemTypePayload,
  UpdateItemTypePayload,
};
