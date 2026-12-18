import type {
  CreateSupplierPayload,
  SupplierOutput,
  UpdateSupplierPayload,
} from "../types/api.contracts";
import type { SupplierFormValues } from "../types/suppliers";
import { buildSupplyChainBasePayload, normalizeSupplyChainBaseFields } from "./supplyChain.utils";

function parseOptionalNumber(
  raw: number | string | null | undefined,
  integerOnly = false,
): number | null {
  if (raw === undefined || raw === null || raw === "") return null;
  const num = typeof raw === "number" ? raw : Number(String(raw).replace(",", "."));
  if (!Number.isFinite(num)) return null;
  return integerOnly ? Math.trunc(num) : num;
}

export function buildSupplierPayload(
  form: SupplierFormValues,
): CreateSupplierPayload | UpdateSupplierPayload {
  const base = buildSupplyChainBasePayload(form);
  return {
    ...base,
    defaultLeadTimeDays: parseOptionalNumber(form.defaultLeadTimeDays, true),
    minOrderValue: parseOptionalNumber(form.minOrderValue, false),
    paymentTerms: form.paymentTerms.trim() || null,
    notes: form.notes.trim() || null,
  };
}

export function isSupplierFormUnchanged(
  values: SupplierFormValues,
  editing: SupplierOutput,
): boolean {
  const current = {
    ...normalizeSupplyChainBaseFields(values),
    defaultLeadTimeDays: parseOptionalNumber(values.defaultLeadTimeDays, true),
    minOrderValue: parseOptionalNumber(values.minOrderValue, false),
    paymentTerms: values.paymentTerms.trim(),
    notes: values.notes.trim(),
  };

  const original = {
    ...normalizeSupplyChainBaseFields({
      name: editing.name,
      tradeName: editing.tradeName,
      country: editing.country,
      cnpj: editing.cnpj,
      stateRegistration: editing.stateRegistration,
      regulatoryCode: editing.regulatoryCode,
      website: editing.website,
      cityId: editing.cityId,
      isActive: editing.isActive,
      zipCode: editing.address?.zipCode,
      street: editing.address?.street,
      number: editing.address?.number,
      complement: editing.address?.complement,
      neighborhood: editing.address?.neighborhood,
      contactPerson: editing.contact?.contactPerson,
      email: editing.contact?.email,
      phone: editing.contact?.phone,
    }),
    defaultLeadTimeDays: parseOptionalNumber(editing.defaultLeadTimeDays, true),
    minOrderValue: parseOptionalNumber(editing.minOrderValue, false),
    paymentTerms: (editing.paymentTerms ?? "").trim(),
    notes: (editing.notes ?? "").trim(),
  };

  return JSON.stringify(current) === JSON.stringify(original);
}
