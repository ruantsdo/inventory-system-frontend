import type { SupplyChainBaseFormValues } from "../schemas/supplyChain";
import type { AddressPayload, ContactPayload } from "../types/api.contracts";

export function normalizeWebsite(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  return `https://${trimmed}`;
}

export interface SupplyChainBasePayload {
  name: string;
  tradeName?: string | null;
  country?: string;
  cnpj?: string | null;
  stateRegistration?: string | null;
  regulatoryCode?: string | null;
  website?: string | null;
  cityId?: string | null;
  isActive?: boolean;
  contact?: ContactPayload | null;
  address?: AddressPayload | null;
}

export function buildSupplyChainBasePayload(
  form: SupplyChainBaseFormValues,
): SupplyChainBasePayload {
  const contactPerson = form.contactPerson.trim();
  const email = form.email.trim();
  const phone = form.phone.trim();
  const hasContact = Boolean(contactPerson || email || phone);

  const zipCode = form.zipCode.trim();
  const street = form.street.trim();
  const number = form.number.trim();
  const complement = form.complement.trim();
  const neighborhood = form.neighborhood.trim();
  const hasAddress = Boolean(zipCode || street || number || complement || neighborhood);

  const website = normalizeWebsite(form.website);

  return {
    name: form.name.trim(),
    tradeName: form.tradeName.trim() || null,
    country: form.country || "BR",
    cnpj: form.cnpj ? form.cnpj.replace(/\D/g, "") || null : null,
    stateRegistration: form.stateRegistration.trim() || null,
    regulatoryCode: form.regulatoryCode.trim() || null,
    website: website || null,
    cityId: form.cityId || null,
    isActive: form.isActive,
    contact: hasContact
      ? {
          contactPerson: contactPerson || null,
          email: email || null,
          phone: phone || null,
        }
      : null,
    address: hasAddress
      ? {
          zipCode: zipCode || null,
          street: street || null,
          number: number || null,
          complement: complement || null,
          neighborhood: neighborhood || null,
        }
      : null,
  };
}

export function normalizeSupplyChainBaseFields(data: {
  name?: string | null;
  tradeName?: string | null;
  country?: string | null;
  cnpj?: string | null;
  stateRegistration?: string | null;
  regulatoryCode?: string | null;
  website?: string | null;
  cityId?: string | null;
  isActive?: boolean | null;
  zipCode?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
}) {
  return {
    name: (data.name ?? "").trim(),
    tradeName: (data.tradeName ?? "").trim(),
    country: data.country || "BR",
    cnpj: (data.cnpj ?? "").replace(/\D/g, ""),
    stateRegistration: (data.stateRegistration ?? "").trim(),
    regulatoryCode: (data.regulatoryCode ?? "").trim(),
    website: normalizeWebsite(data.website),
    cityId: data.cityId ?? "",
    isActive: data.isActive !== undefined && data.isActive !== null ? data.isActive : true,
    zipCode: (data.zipCode ?? "").replace(/\D/g, ""),
    street: (data.street ?? "").trim(),
    number: (data.number ?? "").trim(),
    complement: (data.complement ?? "").trim(),
    neighborhood: (data.neighborhood ?? "").trim(),
    contactPerson: (data.contactPerson ?? "").trim(),
    email: (data.email ?? "").trim(),
    phone: (data.phone ?? "").replace(/\D/g, ""),
  };
}
