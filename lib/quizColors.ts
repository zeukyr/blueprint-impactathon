import type { OptionColor } from "@/types";

/** Tailwind classes for chat-style option buttons (colored border + text). */
export const OPTION_COLOR_CLASSES: Record<
  OptionColor,
  { border: string; text: string; selectedBg: string }
> = {
  blue: {
    border: "border-[#2E598C]",
    text: "text-[#2E598C]",
    selectedBg: "bg-[#2E598C]/25 ring-[3px] ring-[#2E598C]",
  },
  red: {
    border: "border-[#8F2F25]",
    text: "text-[#8F2F25]",
    selectedBg: "bg-[#8F2F25]/25 ring-[3px] ring-[#8F2F25]",
  },
  orange: {
    border: "border-[#986716]",
    text: "text-[#986716]",
    selectedBg: "bg-[#986716]/25 ring-[3px] ring-[#986716]",
  },
  pink: {
    border: "border-[#9E4261]",
    text: "text-[#9E4261]",
    selectedBg: "bg-[#9E4261]/25 ring-[3px] ring-[#9E4261]",
  },
  purple: {
    border: "border-[#603771]",
    text: "text-[#603771]",
    selectedBg: "bg-[#603771]/25 ring-[3px] ring-[#603771]",
  },
  green: {
    border: "border-[#427E4A]",
    text: "text-[#265F2E]",
    selectedBg: "bg-[#427E4A]/25 ring-[3px] ring-[#427E4A]",
  },
};

export function getOptionColorClasses(color: OptionColor = "blue") {
  return OPTION_COLOR_CLASSES[color];
}
