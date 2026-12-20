"use client";

import { useState } from "react";
import { User } from "lucide-react";

interface UserAvatarProps {
  src?: string | null;
  alt: string;
  className?: string;
  iconClassName?: string;
}

export function UserAvatar({
  src,
  alt,
  className = "h-full w-full",
  iconClassName = "h-5 w-5",
}: UserAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        className={`flex items-center justify-center ${className}`}
        aria-label={alt}
      >
        <User className={iconClassName} strokeWidth={2} aria-hidden="true" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover`}
    />
  );
}
