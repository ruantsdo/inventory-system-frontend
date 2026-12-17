import type { ID } from "./permissions";

export interface CityOutput {
  id: ID;
  name: string;
  state: string | null;
  country: string;
}

export interface FacilityOutput {
  id: ID;
  name: string;
  description: string | null;
  cnes: string | null;
  phone: string | null;
  isActive: boolean;
}

export interface FacilityForSession {
  id: ID;
  name: string;
  isDefault?: boolean;
}

export type PermissionScopeMode = "GLOBAL" | "FACILITY" | "OWN";

export type UserRoleScopeMode = "GLOBAL" | "FACILITY_SET";

export interface PermissionOutput {
  id: ID;
  name: string;
  displayName: string;
  description: string | null;
  scopeMode: PermissionScopeMode;
}

export interface RoleWithPermissionsOutput {
  id: ID;
  name: string;
  displayName: string;
  description: string | null;
  category: string;
  governanceLevel: string;
  permissions: PermissionOutput[];
}

export type RoleCategory = "FUNCTIONAL" | "ADMINISTRATIVE";

export type GovernanceLevel = "ROOT" | "SUPER_ADMIN" | "SYSTEM_ADMIN" | "MANAGER";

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
  roleId: ID;
  facilities: ID[];
  permissionIds: ID[];
}

export interface UserProfessionalDocumentPayload {
  documentType: ProfessionalDocumentType;
  documentNumber: string;
  issuer?: string;
  issuerState?: string;
  issuedAt?: string;
  expiresAt?: string;
  notes?: string;
}

export interface CreateUserPayload {
  fullName: string;
  email: string;
  cpf: string;
  birthDate: string;
  phone?: string | undefined;

  zipCode: string;
  streetAddress: string;
  number?: string | undefined;
  additionalInfo?: string | undefined;
  neighborhood: string;
  addressCity: string;
  state: string;

  roles: UserRolePayload[];
  professionalDocuments?: UserProfessionalDocumentPayload[] | undefined;
}

export interface ResendActivationPayload {
  cpf: string;
  email: string;
  birthDate: string;
}

export interface ConfirmActivationPayload {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface MessageResponse {
  message: string;
}

export interface CreateUserResponse {
  id: ID;
  message: string;
}

export interface UpdateUserPayload {
  fullName: string;
  email: string;
  cpf: string;
  birthDate: string;
  phone?: string | undefined;

  zipCode: string;
  streetAddress: string;
  number?: string | undefined;
  additionalInfo?: string | undefined;
  neighborhood: string;
  addressCity: string;
  state: string;

  roles: UserRolePayload[];
  professionalDocuments?: UserProfessionalDocumentPayload[] | undefined;
}

export interface UserRoleEditDetail {
  roleId: string;
  roleName: string;
  facilities: string[];
  permissionNames?: string[] | undefined;
  facilityDetails?:
    | { id: string; name: string; cityId?: string | undefined; cityName?: string | undefined }[]
    | undefined;
  permissionDetails?: { id: string; name: string; displayName: string }[] | undefined;
}

export interface UserEditData {
  fullName: string;
  email: string;
  cpf: string;
  birthDate: string;
  phone?: string | undefined;

  zipCode?: string | undefined;
  streetAddress?: string | undefined;
  number?: string | undefined;
  additionalInfo?: string | undefined;
  neighborhood?: string | undefined;
  addressCity?: string | undefined;
  state?: string | undefined;

  roles: UserRoleEditDetail[];
  professionalDocuments?: UserProfessionalDocumentPayload[] | undefined;
}

// AUDITS
export interface AuditOutput {
  id: string;
  origin: string;
  createdAt: string;
  action: string;
  category: string;
  severity: string;
  facilityName: string;
  performedByUserName: string;
}

export interface DetailAuditOutput extends AuditOutput {
  schemaVersion: string;
  entity: string;
  entityId: string;
  entityName: string;
  performedByUserId: string;
  performedByUserEmail: string;
  performedByRole: string;
  facilityId: string;

  ip: string;
  userAgent: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
}

export interface ManufacturerContactPayload {
  email?: string | undefined;
  phone?: string | undefined;
  contactPerson?: string | undefined;
}

export interface ManufacturerAddressPayload {
  zipCode?: string | undefined;
  street?: string | undefined;
  number?: string | undefined;
  complement?: string | undefined;
  neighborhood?: string | undefined;
}

export interface CreateManufacturerPayload {
  name: string;
  tradeName?: string | undefined;
  cnpj?: string | undefined;
  country?: string | undefined;
  website?: string | undefined;
  regulatoryCode?: string | undefined;
  contact?: ManufacturerContactPayload | undefined;
  address?: ManufacturerAddressPayload | undefined;
  cityId?: string | undefined;
  isActive?: boolean | undefined;
}

export interface UpdateManufacturerPayload {
  name?: string | undefined;
  tradeName?: string | undefined;
  cnpj?: string | undefined;
  country?: string | undefined;
  website?: string | undefined;
  regulatoryCode?: string | undefined;
  contact?: ManufacturerContactPayload | undefined;
  address?: ManufacturerAddressPayload | undefined;
  cityId?: string | undefined;
  isActive?: boolean | undefined;
}

export interface ManufacturerOutput {
  id: ID;
  name: string;
  tradeName: string | null;
  cnpj: string | null;
  country: string;
  website: string | null;
  regulatoryCode: string | null;
  contact: ManufacturerContactPayload | null;
  address: ManufacturerAddressPayload | null;
  cityId: string | null;
  city?: { id: ID; name: string; state: string | null } | null;
  isActive: boolean;
  isDeleted?: boolean;
  deletedAt?: string | Date | null;
  createdByUserId?: string | null;
  updatedByUserId?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  _count?: { items: number; batches: number };
}

export interface PaginatedManufacturersOutput {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: ManufacturerOutput[];
}

export interface ManufacturerItemOutput {
  id: ID;
  identifier: string;
  gtin: string | null;
  name: string;
  description: string | null;
  unitOfMeasurement: string;
  unitSize?: number | string | null | undefined;
  isActive: boolean;
  itemTypeId: string | null;
  itemType?: { id: ID; slug: string; title: string } | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface PaginatedManufacturerItemsOutput {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: ManufacturerItemOutput[];
}

export type SupplierContactPayload = ManufacturerContactPayload;
export type SupplierAddressPayload = ManufacturerAddressPayload;

export interface SupplierOutput {
  id: ID;
  name: string;
  tradeName: string | null;
  cnpj: string | null;
  country: string;
  website: string | null;
  regulatoryCode: string | null;
  contact: SupplierContactPayload | null;
  address: SupplierAddressPayload | null;
  cityId: string | null;
  city?: { id: ID; name: string; state: string | null } | null;
  defaultLeadTimeDays: number | null;
  minOrderValue: number | string | null;
  paymentTerms: string | null;
  notes: string | null;
  isActive: boolean;
  isDeleted?: boolean;
  deletedAt?: string | Date | null;
  createdByUserId?: string | null;
  updatedByUserId?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  _count?: { items: number; batches: number };
}

export interface PaginatedSuppliersOutput {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: SupplierOutput[];
}

export interface QuerySupplierPayload {
  page?: number | undefined;
  limit?: number | undefined;
  search?: string | undefined;
  cityId?: string | undefined;
  country?: string | undefined;
  isActive?: boolean | undefined;
  includeDeleted?: boolean | undefined;
  sortBy?: "name" | "tradeName" | "createdAt" | "defaultLeadTimeDays" | "minOrderValue" | undefined;
  sortOrder?: "asc" | "desc" | undefined;
}

export type AttributeFieldType = "string" | "number" | "boolean" | "date" | "enum";

export interface AttributeFieldDefinition {
  label: string;
  type: AttributeFieldType;
  required?: boolean | undefined;
  options?: string[] | undefined;
}

export type AttributesSchema = Record<string, AttributeFieldDefinition>;

export interface CreateItemTypePayload {
  slug: string;
  title: string;
  description?: string | null | undefined;
  attributesSchema?: AttributesSchema | null | undefined;
}

export interface UpdateItemTypePayload {
  slug?: string | undefined;
  title?: string | undefined;
  description?: string | null | undefined;
  attributesSchema?: AttributesSchema | null | undefined;
}

export interface QueryItemTypePayload {
  page?: number | undefined;
  limit?: number | undefined;
  search?: string | undefined;
  includeDeleted?: boolean | undefined;
  sortBy?: "title" | "slug" | "createdAt" | undefined;
  sortOrder?: "asc" | "desc" | undefined;
}

export interface ItemTypeOutput {
  id: ID;
  slug: string;
  title: string;
  description: string | null;
  attributesSchema: AttributesSchema | null;
  isDeleted: boolean;
  deletedAt: string | Date | null;
  createdByUserId?: string | null;
  updatedByUserId?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  _count?: { items: number };
}

export interface PaginatedItemTypesOutput {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: ItemTypeOutput[];
}

export interface CreateItemPayload {
  identifier: string;
  gtin?: string | null | undefined;
  name: string;
  description?: string | null | undefined;
  itemTypeId?: string | null | undefined;
  unitOfMeasurement: string;
  unitSize?: number | null | undefined;
  isActive?: boolean | undefined;
  attributes?: Record<string, unknown> | null | undefined;
  manufacturerId?: string | null | undefined;
  supplierId?: string | null | undefined;
}

export interface UpdateItemPayload {
  identifier?: string | undefined;
  gtin?: string | null | undefined;
  name?: string | undefined;
  description?: string | null | undefined;
  itemTypeId?: string | null | undefined;
  unitOfMeasurement?: string | undefined;
  unitSize?: number | null | undefined;
  isActive?: boolean | undefined;
  attributes?: Record<string, unknown> | null | undefined;
  manufacturerId?: string | null | undefined;
  supplierId?: string | null | undefined;
}

export interface UpdateItemAttributesPayload {
  attributes: Record<string, unknown> | null;
}

export interface QueryItemPayload {
  page?: number | undefined;
  limit?: number | undefined;
  search?: string | undefined;
  itemTypeId?: string | undefined;
  manufacturerId?: string | undefined;
  supplierId?: string | undefined;
  isActive?: boolean | undefined;
  includeDeleted?: boolean | undefined;
  sortBy?: "name" | "identifier" | "createdAt" | "updatedAt" | undefined;
  sortOrder?: "asc" | "desc" | undefined;
}

export interface DeepSearchItemPayload {
  page?: number | undefined;
  limit?: number | undefined;
  query?: string | undefined;
  identifier?: string | undefined;
  gtin?: string | undefined;
  name?: string | undefined;
  itemTypeId?: string | undefined;
  manufacturerId?: string | undefined;
  supplierId?: string | undefined;
  unitOfMeasurement?: string | undefined;
  isActive?: boolean | undefined;
  includeDeleted?: boolean | undefined;
  sortBy?: "name" | "identifier" | "createdAt" | "updatedAt" | undefined;
  sortOrder?: "asc" | "desc" | undefined;
}

export interface ItemOutput {
  id: ID;
  identifier: string;
  gtin: string | null;
  name: string;
  description: string | null;
  itemTypeId: string | null;
  itemType?: { id: ID; slug: string; title: string } | null;
  unitOfMeasurement: string;
  unitSize: number | string | null;
  isActive: boolean;
  attributes: Record<string, unknown> | null;
  manufacturerId: string | null;
  manufacturer?: { id: ID; name: string; tradeName: string | null } | null;
  supplierId: string | null;
  supplier?: { id: ID; name: string; tradeName: string | null } | null;
  version: number;
  isDeleted: boolean;
  deletedAt: string | Date | null;
  createdByUserId?: string | null;
  updatedByUserId?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  _count?: {
    batches: number;
    inventory: number;
    movements: number;
    requests: number;
  };
}

export interface PaginatedItemsOutput {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: ItemOutput[];
}
