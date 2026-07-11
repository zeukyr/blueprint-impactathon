"use client";

/**
 * Event hero image with fallback to the default illustration if the remote
 * site image fails to load.
 */
import { useState } from "react";
import Image from "next/image";
import { DEFAULT_EVENT_IMAGE } from "@/lib/eventImages";
import { cn } from "@/lib/utils";

interface EventImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function EventImage({ src, alt, className }: EventImageProps) {
  const [imgSrc, setImgSrc] = useState(src);

  return (
    <div className={cn("relative aspect-[4/3] w-full overflow-hidden bg-emerald-50", className)}>
      <Image
        src={imgSrc}
        alt={alt}
        fill
        sizes="(max-width: 640px) 100vw, 50vw"
        className="object-cover"
        onError={() => {
          if (imgSrc !== DEFAULT_EVENT_IMAGE) setImgSrc(DEFAULT_EVENT_IMAGE);
        }}
      />
    </div>
  );
}
