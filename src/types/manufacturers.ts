import type { ManufacturerFormValues } from "../schemas/manufacturers";
import { EMPTY_SUPPLY_CHAIN_BASE_FORM } from "../schemas/supplyChain";
import type {
  CreateManufacturerPayload,
  ManufacturerAddressPayload,
  ManufacturerContactPayload,
  ManufacturerItemOutput,
  ManufacturerOutput,
  PaginatedManufacturerItemsOutput,
  PaginatedManufacturersOutput,
  QueryManufacturerPayload,
  UpdateManufacturerPayload,
} from "./api.contracts";

export const EMPTY_MANUFACTURER_FORM: ManufacturerFormValues = {
  ...EMPTY_SUPPLY_CHAIN_BASE_FORM,
};

export type {
  ManufacturerFormValues,
  ManufacturerAddressPayload,
  ManufacturerContactPayload,
  CreateManufacturerPayload,
  UpdateManufacturerPayload,
  ManufacturerOutput,
  PaginatedManufacturersOutput,
  QueryManufacturerPayload,
  ManufacturerItemOutput,
  PaginatedManufacturerItemsOutput,
};
