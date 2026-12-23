import type { IsoDateOnly } from "./api.contracts";
import type { ID } from "./permissions";

export interface AuthUser {
  id: ID;
  fullName: string;
}

export type ProfessionalDocumentType =
  | "CRM"
  | "CRMV"
  | "CRO"
  | "COREN"
  | "CREFITO"
  | "CREF"
  | "CRP"
  | "CRA"
  | "CREA"
  | "CAU"
  | "OAB"
  | "RQE"
  | "OTHER";

export interface UserRolePayload {
  roleName: string;
  facilities?: string[];
  permissionNames?: string[];
}

export interface UserProfessionalDocumentPayload {
  documentType: ProfessionalDocumentType;
  documentNumber: string;
  issuer?: string;
  issuerState?: string;
  issuedAt?: IsoDateOnly;
  expiresAt?: IsoDateOnly;
  notes?: string;
}

export interface UserData {
  fullName: string;
  email: string;
  cpf: string;
  birthDate: IsoDateOnly;
  phone?: string;

  zipCode?: string;
  streetAddress?: string;
  number?: string;
  additionalInfo?: string;
  neighborhood?: string;
  addressCity?: string;
  state?: string;

  roles: UserRolePayload[];
  professionalDocuments?: UserProfessionalDocumentPayload[];
}
