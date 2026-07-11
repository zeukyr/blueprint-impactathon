import type {
  AccessibilityFeature,
  ActivityType,
  AgeGroup,
  Attendance,
  Cost,
  EventItem,
} from "@/types";

export interface EventFilters {
  activityTypes: ActivityType[];
  costs: Cost[];
  ageGroups: AgeGroup[];
  attendance: Attendance[];
  organizations: string[];
  accessibilityFeatures: AccessibilityFeature[];
}

export const EMPTY_FILTERS: EventFilters = {
  activityTypes: [],
  costs: [],
  ageGroups: [],
  attendance: [],
  organizations: [],
  accessibilityFeatures: [],
};

export function applyEventFilters(
  events: EventItem[],
  filters: EventFilters
): EventItem[] {
  return events.filter((event) => {
    if (
      filters.activityTypes.length > 0 &&
      !filters.activityTypes.includes(event.activityType)
    ) {
      return false;
    }
    if (filters.costs.length > 0 && !filters.costs.includes(event.cost)) {
      return false;
    }
    if (
      filters.ageGroups.length > 0 &&
      !filters.ageGroups.includes(event.ageGroup) &&
      event.ageGroup !== "all-ages"
    ) {
      return false;
    }
    if (
      filters.attendance.length > 0 &&
      !filters.attendance.includes(event.attendance)
    ) {
      return false;
    }
    if (
      filters.organizations.length > 0 &&
      !filters.organizations.includes(event.organization)
    ) {
      return false;
    }
    if (filters.accessibilityFeatures.length > 0) {
      const hasFeature = filters.accessibilityFeatures.some((f) =>
        event.accessibilityFeatures.includes(f)
      );
      if (!hasFeature) return false;
    }
    return true;
  });
}

export function getUniqueOrganizations(events: EventItem[]): string[] {
  return [...new Set(events.map((e) => e.organization))].sort();
}
