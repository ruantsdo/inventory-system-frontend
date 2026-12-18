import type {
  CreateItemPayload,
  DeepSearchItemPayload,
  ItemOutput,
  PaginatedItemsOutput,
  QueryItemPayload,
  UpdateItemAttributesPayload,
  UpdateItemPayload,
} from "./api.contracts";

export const UNIT_OF_MEASUREMENT_SUGGESTIONS = [
  "UN",
  "CX",
  "FR",
  "ML",
  "MG",
  "G",
  "KG",
  "L",
  "PCT",
  "AMP",
  "COMP",
  "PAR",
  "RL",
  "KIT",
];

export interface ItemFormValues {
  identifier: string;
  gtin: string;
  name: string;
  description: string;
  itemTypeId: string;
  unitOfMeasurement: string;
  unitSize: number | string;
  isActive: boolean;
  manufacturerId: string;
  supplierId: string;
  attributes: Record<string, unknown>;
}

export const EMPTY_ITEM_FORM: ItemFormValues = {
  identifier: "",
  gtin: "",
  name: "",
  description: "",
  itemTypeId: "",
  unitOfMeasurement: "",
  unitSize: "",
  isActive: true,
  manufacturerId: "",
  supplierId: "",
  attributes: {},
};

export type {
  CreateItemPayload,
  DeepSearchItemPayload,
  ItemOutput,
  PaginatedItemsOutput,
  QueryItemPayload,
  UpdateItemAttributesPayload,
  UpdateItemPayload,
};
