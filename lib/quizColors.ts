import type { OptionColor } from "@/types";

/**
 * Tailwind classes for chat-style option buttons (colored border + text).
 * Each hue is a vivid, saturated shade rather than a muted/greyed-down one —
 * "bright" — while still holding at least 4.5:1 contrast against the white
 * card background it sits on (verified against #FFFFFF, the WCAG AA floor
 * for normal text).
 */
export const OPTION_COLOR_CLASSES: Record<
  OptionColor,
  { border: string; text: string; selectedBg: string }
> = {
  blue: {
    border: "border-[#1D4ED8]",
    text: "text-[#1D4ED8]",
    selectedBg: "bg-[#1D4ED8]/15 ring-[3px] ring-[#1D4ED8]",
  },
  red: {
    border: "border-[#DC2626]",
    text: "text-[#DC2626]",
    selectedBg: "bg-[#DC2626]/15 ring-[3px] ring-[#DC2626]",
  },
  orange: {
    border: "border-[#C2410C]",
    text: "text-[#C2410C]",
    selectedBg: "bg-[#C2410C]/15 ring-[3px] ring-[#C2410C]",
  },
  pink: {
    border: "border-[#BE185D]",
    text: "text-[#BE185D]",
    selectedBg: "bg-[#BE185D]/15 ring-[3px] ring-[#BE185D]",
  },
  purple: {
    border: "border-[#7C3AED]",
    text: "text-[#7C3AED]",
    selectedBg: "bg-[#7C3AED]/15 ring-[3px] ring-[#7C3AED]",
  },
  green: {
    border: "border-[#15803D]",
    text: "text-[#15803D]",
    selectedBg: "bg-[#15803D]/15 ring-[3px] ring-[#15803D]",
  },
};

export function getOptionColorClasses(color: OptionColor = "blue") {
  return OPTION_COLOR_CLASSES[color];
}
