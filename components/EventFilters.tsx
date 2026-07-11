"use client";

/**
 * Plain-language filter chips for the browse tab. Large tap targets, toggles on/off.
 */
import type {
  AccessibilityFeature,
  ActivityType,
  AgeGroup,
  Attendance,
  Cost,
} from "@/types";
import type { EventFilters } from "@/lib/filters";
import { cn } from "@/lib/utils";

const ACTIVITY_LABELS: Record<ActivityType, string> = {
  outdoor: "🌳 Outdoor",
  arts: "🎨 Arts",
  sports: "⚽ Sports",
  music: "🎵 Music",
  social: "👋 Social",
  learning: "📚 Learning",
  wellness: "🧘 Wellness",
  food: "🍳 Food",
};

const COST_LABELS: Record<Cost, string> = {
  free: "Free",
  "low-cost": "Low cost",
  paid: "Paid",
};

const AGE_LABELS: Record<AgeGroup, string> = {
  kids: "Kids",
  youth: "Youth",
  adults: "Adults",
  seniors: "Seniors",
  "all-ages": "All ages",
};

const ATTENDANCE_LABELS: Record<Attendance, string> = {
  "in-person": "In person",
  virtual: "Online",
};

const ACCESS_LABELS: Record<AccessibilityFeature, string> = {
  "wheelchair-accessible": "♿ Wheelchair",
  "sensory-friendly": "🤫 Sensory friendly",
  "asl-interpretation": "🧏 ASL",
  "quiet-space": "😌 Quiet space",
  "support-worker-welcome": "🤝 Support welcome",
};

interface EventFiltersProps {
  filters: EventFilters;
  organizations: string[];
  onChange: (filters: EventFilters) => void;
}

function FilterGroup<T extends string>({
  label,
  options,
  labels,
  selected,
  onToggle,
}: {
  label: string;
  options: readonly T[];
  labels: Record<T, string>;
  selected: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-base font-semibold text-zinc-800">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(option)}
              className={cn(
                "touch-manipulation rounded-full border-2 px-4 py-2 text-base font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500",
                active
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-zinc-300 bg-white text-zinc-800 hover:border-emerald-400"
              )}
            >
              {labels[option]}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function toggleInList<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

export function EventFiltersPanel({
  filters,
  organizations,
  onChange,
}: EventFiltersProps) {
  const activityTypes = Object.keys(ACTIVITY_LABELS) as ActivityType[];
  const costs = Object.keys(COST_LABELS) as Cost[];
  const ageGroups = Object.keys(AGE_LABELS) as AgeGroup[];
  const attendance = Object.keys(ATTENDANCE_LABELS) as Attendance[];
  const accessFeatures = Object.keys(ACCESS_LABELS) as AccessibilityFeature[];

  const hasActive =
    filters.activityTypes.length > 0 ||
    filters.costs.length > 0 ||
    filters.ageGroups.length > 0 ||
    filters.attendance.length > 0 ||
    filters.organizations.length > 0 ||
    filters.accessibilityFeatures.length > 0;

  return (
    <section
      aria-label="Filter events"
      className="flex flex-col gap-5 rounded-2xl border-2 border-zinc-200 bg-zinc-50 p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-zinc-900">Filters</h2>
        {hasActive && (
          <button
            type="button"
            onClick={() =>
              onChange({
                activityTypes: [],
                costs: [],
                ageGroups: [],
                attendance: [],
                organizations: [],
                accessibilityFeatures: [],
              })
            }
            className="text-base font-medium text-emerald-700 underline underline-offset-4"
          >
            Clear all
          </button>
        )}
      </div>

      <FilterGroup
        label="Activity type"
        options={activityTypes}
        labels={ACTIVITY_LABELS}
        selected={filters.activityTypes}
        onToggle={(v) =>
          onChange({
            ...filters,
            activityTypes: toggleInList(filters.activityTypes, v),
          })
        }
      />

      <FilterGroup
        label="Cost"
        options={costs}
        labels={COST_LABELS}
        selected={filters.costs}
        onToggle={(v) =>
          onChange({ ...filters, costs: toggleInList(filters.costs, v) })
        }
      />

      <FilterGroup
        label="Age group"
        options={ageGroups}
        labels={AGE_LABELS}
        selected={filters.ageGroups}
        onToggle={(v) =>
          onChange({
            ...filters,
            ageGroups: toggleInList(filters.ageGroups, v),
          })
        }
      />

      <FilterGroup
        label="In person or online"
        options={attendance}
        labels={ATTENDANCE_LABELS}
        selected={filters.attendance}
        onToggle={(v) =>
          onChange({
            ...filters,
            attendance: toggleInList(filters.attendance, v),
          })
        }
      />

      {organizations.length > 0 && (
        <FilterGroup
          label="Organization"
          options={organizations}
          labels={Object.fromEntries(
            organizations.map((o) => [o, o])
          ) as Record<string, string>}
          selected={filters.organizations}
          onToggle={(v) =>
            onChange({
              ...filters,
              organizations: toggleInList(filters.organizations, v),
            })
          }
        />
      )}

      <FilterGroup
        label="Accessibility"
        options={accessFeatures}
        labels={ACCESS_LABELS}
        selected={filters.accessibilityFeatures}
        onToggle={(v) =>
          onChange({
            ...filters,
            accessibilityFeatures: toggleInList(
              filters.accessibilityFeatures,
              v
            ),
          })
        }
      />
    </section>
  );
}
