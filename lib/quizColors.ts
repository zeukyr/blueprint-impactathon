import type { OptionColor } from "@/types";

/** Tailwind classes for chat-style option buttons (colored border + text). */
export const OPTION_COLOR_CLASSES: Record<
  OptionColor,
  { border: string; text: string; selected: string }
> = {
  blue: {
    border: "border-[#4A90E2]",
    text: "text-[#4A90E2]",
    selected: "bg-[#4A90E2]/15 ring-2 ring-[#4A90E2]",
  },
  red: {
    border: "border-[#E74C3C]",
    text: "text-[#E74C3C]",
    selected: "bg-[#E74C3C]/15 ring-2 ring-[#E74C3C]",
  },
  orange: {
    border: "border-[#F5A623]",
    text: "text-[#F5A623]",
    selected: "bg-[#F5A623]/15 ring-2 ring-[#F5A623]",
  },
  pink: {
    border: "border-[#FF6B9D]",
    text: "text-[#FF6B9D]",
    selected: "bg-[#FF6B9D]/15 ring-2 ring-[#FF6B9D]",
  },
  purple: {
    border: "border-[#9B59B6]",
    text: "text-[#9B59B6]",
    selected: "bg-[#9B59B6]/15 ring-2 ring-[#9B59B6]",
  },
  green: {
    border: "border-[#6bcb77]",
    text: "text-[#3d9a4a]",
    selected: "bg-[#6bcb77]/20 ring-2 ring-[#6bcb77]",
  },
};

export function getOptionColorClasses(color: OptionColor = "blue") {
  return OPTION_COLOR_CLASSES[color];
}
