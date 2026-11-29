import { useState } from "react";
import { safeImageUrl } from "../blueprint/utils";

/** Image if we have a valid URL, otherwise a themed geometric placeholder. */
export function Media({ src, alt, className = "" }: { src?: string | null; alt?: string | null; className?: string }) {
  const url = safeImageUrl(src);
  const [failed, setFailed] = useState(false);
  if (url && !failed) {
    return (
      <div className={`sb-media ${className}`}>
        <img src={url} alt={alt ?? ""} loading="lazy" onError={() => setFailed(true)} />
      </div>
    );
  }
  return (
    <div className={`sb-media sb-media--placeholder ${className}`} role={alt ? "img" : undefined} aria-label={alt ?? undefined}>
      <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="sb-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--sb-primary)" />
            <stop offset="1" stopColor="var(--sb-secondary)" />
          </linearGradient>
        </defs>
        <rect width="400" height="320" fill="url(#sb-g)" />
        <circle cx="320" cy="60" r="120" fill="#fff" opacity=".10" />
        <circle cx="70" cy="290" r="150" fill="#fff" opacity=".08" />
        <path d="M150 105 L280 160 L150 215 Z" fill="#fff" opacity=".92" strokeLinejoin="round" stroke="#fff" strokeWidth="26" />
      </svg>
    </div>
  );
}
