import { useBatchesStore } from "../stores/app/batches";
import { useItemsStore } from "../stores/app/items";
import { useItemTypesStore } from "../stores/app/itemTypes";
import { useLocationsStore } from "../stores/app/locations";
import { useManufacturersStore } from "../stores/app/manufacturers";
import { useSuppliersStore } from "../stores/app/suppliers";
import { useAuthStore } from "../stores/auth";

export function useFacilityContext() {
  const { currentSession, setCurrentSession } = useAuthStore();

  const facilities = currentSession?.facilities ?? [];
  const sessionRoles = currentSession?.sessionRoles ?? [];
  const roles = currentSession?.roles ?? [];

  const facilitySelectData = facilities.map((f) => ({
    value: f.id,
    label: f.name,
  }));

  const activeFacilityValue = currentSession?.activeContext?.facilityId ?? null;

  const resolveRoleForFacility = (facilityId: string | null): string | null => {
    if (!facilityId) return roles[0]?.displayName ?? null;

    const matchedSessionRole = sessionRoles.find((sr) => sr.facilities.includes(facilityId));
    if (!matchedSessionRole) return null;

    if (matchedSessionRole.displayName) return matchedSessionRole.displayName;

    const roleIndex = sessionRoles.indexOf(matchedSessionRole);
    return roles[roleIndex]?.displayName ?? null;
  };

  const handleFacilityChange = (facilityId: string | null) => {
    if (!currentSession) return;

    const selected = facilities.find((f) => f.id === facilityId) ?? null;
    const nextFacilityId = selected?.id ?? null;
    const activeRoleDisplayName = resolveRoleForFacility(facilityId);

    if (nextFacilityId !== currentSession.activeContext?.facilityId) {
      useBatchesStore.getState().reset();
      useItemsStore.getState().reset();
      useItemTypesStore.getState().reset();
      useLocationsStore.getState().reset();
      useManufacturersStore.getState().reset();
      useSuppliersStore.getState().reset();
    }

    setCurrentSession({
      ...currentSession,
      activeContext: {
        ...currentSession.activeContext,
        facilityId: nextFacilityId,
        facilityName: selected?.name ?? null,
        isGlobal: !selected || selected.id === "ALL",
        activeRoleDisplayName,
      },
    });
  };

  const activeRoleDisplayName =
    currentSession?.activeContext?.activeRoleDisplayName ??
    resolveRoleForFacility(activeFacilityValue);

  return {
    facilitySelectData,
    activeFacilityValue,
    handleFacilityChange,
    activeRoleDisplayName,
  };
}
