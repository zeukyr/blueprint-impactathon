"use client";

/**
 * Friendly rainbow mascot — cycles through three hand-drawn poses, one per
 * question (Q1 → Q2 → Q3 → Q1 …).
 */
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Mascot pose per question index (cycles with modulo). */
export const MASCOT_IMAGES = [
  "/rainbow-mascot.png",
  "/rainbow-mascot-2.png",
  "/rainbow-mascot-3.png",
] as const;

interface RainbowCharacterProps {
  className?: string;
  /** When true, plays a subtle hover float. */
  animate?: boolean;
  /** Display size in pixels (width; height scales proportionally). */
  size?: number;
  /** Question index — picks which of the three mascot images to show. */
  variant?: number;
}

export function RainbowCharacter({
  className,
  animate = true,
  size = 150,
  variant = 0,
}: RainbowCharacterProps) {
  const src = MASCOT_IMAGES[((variant % MASCOT_IMAGES.length) + MASCOT_IMAGES.length) % MASCOT_IMAGES.length];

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
        src={src}
        alt=""
        width={size}
        height={size}
        className="quiz-character-img h-auto w-auto"
        style={{ width: size, height: "auto" }}
        priority={variant === 0}
      />
    </div>
  );
}
