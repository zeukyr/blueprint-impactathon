"use client";

/**
 * Friendly rainbow mascot — uses the hand-drawn PNG with a gentle float.
 */
import Image from "next/image";
import { cn } from "@/lib/utils";

interface RainbowCharacterProps {
  className?: string;
  /** When true, plays a subtle hover float. */
  animate?: boolean;
  /** Display size in pixels (width; height scales proportionally). */
  size?: number;
}

export function RainbowCharacter({
  className,
  animate = true,
  size = 150,
}: RainbowCharacterProps) {
  return (
    <div
      className={cn(
        "quiz-character shrink-0",
        animate && "quiz-character-float",
        className
      )}
      aria-hidden="true"
    >
      <Image
        src="/rainbow-mascot.png"
        alt=""
        width={size}
        height={size}
        className="quiz-character-img h-auto w-auto"
        style={{ width: size, height: "auto" }}
        priority
      />
    </div>
  );
}
