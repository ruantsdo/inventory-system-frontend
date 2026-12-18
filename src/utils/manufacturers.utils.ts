import type {
  CreateManufacturerPayload,
  ManufacturerOutput,
  UpdateManufacturerPayload,
} from "../types/api.contracts";
import type { ManufacturerFormValues } from "../types/manufacturers";
import { buildSupplyChainBasePayload, normalizeSupplyChainBaseFields } from "./supplyChain.utils";

export function buildManufacturerPayload(
  form: ManufacturerFormValues,
): CreateManufacturerPayload | UpdateManufacturerPayload {
  return buildSupplyChainBasePayload(form);
}

export function isManufacturerFormUnchanged(
  values: ManufacturerFormValues,
  editing: ManufacturerOutput,
): boolean {
  const v = normalizeSupplyChainBaseFields(values);
  const e = normalizeSupplyChainBaseFields({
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
  });

  return JSON.stringify(v) === JSON.stringify(e);
}
