import type { SupplierFormValues } from "../schemas/suppliers";
import { EMPTY_SUPPLY_CHAIN_BASE_FORM } from "../schemas/supplyChain";
import type {
  CreateSupplierPayload,
  PaginatedSupplierItemsOutput,
  PaginatedSuppliersOutput,
  QuerySupplierPayload,
  SupplierAddressPayload,
  SupplierContactPayload,
  SupplierItemOutput,
  SupplierOutput,
  UpdateSupplierPayload,
} from "./api.contracts";

export const EMPTY_SUPPLIER_FORM: SupplierFormValues = {
  ...EMPTY_SUPPLY_CHAIN_BASE_FORM,
  defaultLeadTimeDays: "",
  minOrderValue: "",
  paymentTerms: "",
  notes: "",
};

export type {
  SupplierFormValues,
  SupplierAddressPayload,
  SupplierContactPayload,
  CreateSupplierPayload,
  UpdateSupplierPayload,
  SupplierOutput,
  PaginatedSuppliersOutput,
  QuerySupplierPayload,
  SupplierItemOutput,
  PaginatedSupplierItemsOutput,
};
