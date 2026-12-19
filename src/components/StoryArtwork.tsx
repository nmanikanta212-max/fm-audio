import { useEffect, useState } from "react";
import { Radio } from "lucide-react";

interface StoryArtworkProps {
  src: string;
  alt: string;
  className?: string;
  title?: string;
}

export function StoryArtwork({ src, alt, className = "", title }: StoryArtworkProps) {
  const [failed, setFailed] = useState(false);

  // Reset error state when the artwork URL changes (e.g., hero carousel or track switch)
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#23204a] via-[#181b2a] to-[#0c2d3d] text-secondary select-none ${className}`}
      >
        <Radio className="w-6 h-6 opacity-80" aria-hidden="true" />
        {title ? (
          <span className="mt-1 px-2 text-[11px] font-title text-on-surface-variant truncate max-w-full">
            {title}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
