import type { OptionColor } from "@/types";

/** Tailwind classes for chat-style option buttons (colored border + text). */
export const OPTION_COLOR_CLASSES: Record<
  OptionColor,
  { border: string; text: string; selectedBg: string }
> = {
  blue: {
    border: "border-[#4A90E2]",
    text: "text-[#4A90E2]",
    selectedBg: "bg-[#4A90E2]/25 ring-[3px] ring-[#4A90E2]",
  },
  red: {
    border: "border-[#E74C3C]",
    text: "text-[#E74C3C]",
    selectedBg: "bg-[#E74C3C]/25 ring-[3px] ring-[#E74C3C]",
  },
  orange: {
    border: "border-[#F5A623]",
    text: "text-[#F5A623]",
    selectedBg: "bg-[#F5A623]/25 ring-[3px] ring-[#F5A623]",
  },
  pink: {
    border: "border-[#FF6B9D]",
    text: "text-[#FF6B9D]",
    selectedBg: "bg-[#FF6B9D]/25 ring-[3px] ring-[#FF6B9D]",
  },
  purple: {
    border: "border-[#9B59B6]",
    text: "text-[#9B59B6]",
    selectedBg: "bg-[#9B59B6]/25 ring-[3px] ring-[#9B59B6]",
  },
  green: {
    border: "border-[#6bcb77]",
    text: "text-[#3d9a4a]",
    selectedBg: "bg-[#6bcb77]/25 ring-[3px] ring-[#6bcb77]",
  },
};

export function getOptionColorClasses(color: OptionColor = "blue") {
  return OPTION_COLOR_CLASSES[color];
}
