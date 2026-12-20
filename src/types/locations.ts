export type {
  CreateLocationPayload,
  LocationOutput,
  UpdateLocationPayload,
} from "./api.contracts";

export interface LocationFormValues {
  facilityId: string;
  code: string;
  name: string;
  description: string;
  isActive: boolean;
}

export const EMPTY_LOCATION_FORM: LocationFormValues = {
  facilityId: "",
  code: "",
  name: "",
  description: "",
  isActive: true,
};
