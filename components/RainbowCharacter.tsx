"use client";

/**
 * Friendly animated rainbow mascot that "asks" each quiz question.
 * Inspired by the hand-drawn wireframe character.
 */
import { cn } from "@/lib/utils";

interface RainbowCharacterProps {
  /** Slight pose variation per question. */
  variant?: number;
  className?: string;
  /** When true, plays a gentle bounce + wave. */
  animate?: boolean;
}

export function RainbowCharacter({
  variant = 0,
  className,
  animate = true,
}: RainbowCharacterProps) {
  const glasses = variant % 3;

  return (
    <div
      className={cn(
        "quiz-character shrink-0",
        animate && "quiz-character-bounce",
        className
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 80 100"
        width="72"
        height="90"
        className="overflow-visible"
        role="img"
        aria-label=""
      >
        {/* Legs */}
        <line x1="32" y1="82" x2="28" y2="96" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="48" y1="82" x2="52" y2="96" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />

        {/* Arms — left waves when animated */}
        <g className={animate ? "quiz-character-wave-left" : undefined}>
          <line x1="18" y1="58" x2="6" y2="48" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <line x1="62" y1="58" x2="74" y2="52" stroke="#1a1a1a" strokeWidth="2.5" strokeLinecap="round" />

        {/* Rainbow body */}
        <path
          d="M 16 72 Q 8 50 16 28 Q 24 8 40 8 Q 56 8 64 28 Q 72 50 64 72 Z"
          fill="url(#rainbow-gradient)"
          stroke="#1a1a1a"
          strokeWidth="2"
        />

        {/* Face */}
        <circle cx="32" cy="42" r="3" fill="#1a1a1a" />
        <circle cx="48" cy="42" r="3" fill="#1a1a1a" />
        <path
          d="M 34 52 Q 40 58 46 52"
          fill="none"
          stroke="#1a1a1a"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Sunglasses variants */}
        {glasses === 1 && (
          <g stroke="#1a1a1a" strokeWidth="2" fill="none">
            <rect x="24" y="36" width="14" height="8" rx="2" />
            <rect x="42" y="36" width="14" height="8" rx="2" />
            <line x1="38" y1="40" x2="42" y2="40" />
          </g>
        )}
        {glasses === 2 && (
          <g stroke="#2563eb" strokeWidth="2" fill="rgba(37,99,235,0.15)">
            <circle cx="32" cy="40" r="7" />
            <circle cx="48" cy="40" r="7" />
            <line x1="39" y1="40" x2="41" y2="40" stroke="#1a1a1a" />
          </g>
        )}

        <defs>
          <linearGradient id="rainbow-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff6b6b" />
            <stop offset="25%" stopColor="#ffd93d" />
            <stop offset="50%" stopColor="#6bcb77" />
            <stop offset="75%" stopColor="#4d96ff" />
            <stop offset="100%" stopColor="#9b59b6" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
