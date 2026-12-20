import type {
  CreateLocationPayload,
  LocationOutput,
  UpdateLocationPayload,
} from "../types/api.contracts";
import type { LocationFormValues } from "../types/locations";

export function normalizeLocationCode(value: string): string {
  return value.trim().toUpperCase();
}

export function buildCreateLocationPayload(
  values: LocationFormValues,
  includeFacilityId: boolean,
): CreateLocationPayload {
  const trimmedFacilityId = values.facilityId.trim();
  const payload: CreateLocationPayload = {
    code: normalizeLocationCode(values.code),
    name: values.name.trim() || null,
    description: values.description.trim() || null,
    isActive: values.isActive,
  };
  if (includeFacilityId && trimmedFacilityId) {
    payload.facilityId = trimmedFacilityId;
  }
  return payload;
}

export function buildUpdateLocationPayload(values: LocationFormValues): UpdateLocationPayload {
  return {
    code: normalizeLocationCode(values.code),
    name: values.name.trim() || null,
    description: values.description.trim() || null,
    isActive: values.isActive,
  };
}

export function isLocationFormUnchanged(
  values: LocationFormValues,
  editing: LocationOutput | null,
): boolean {
  if (!editing) return false;
  return (
    normalizeLocationCode(values.code) === editing.code &&
    values.name.trim() === (editing.name ?? "") &&
    values.description.trim() === (editing.description ?? "") &&
    values.isActive === editing.isActive
  );
}
