import React from "react";

export function MoonleafCrest({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="14" fill="#2B2A6B" />
      <circle cx="20" cy="19" r="10.5" fill="#FFF9EF" />
      <circle cx="16.2" cy="18.2" r="3.4" stroke="#FFC857" strokeWidth="1.6" fill="#2B2A6B" />
      <circle cx="23.8" cy="18.2" r="3.4" stroke="#FFC857" strokeWidth="1.6" fill="#2B2A6B" />
      <circle cx="16.2" cy="18.2" r="1.1" fill="#FFF9EF" />
      <circle cx="23.8" cy="18.2" r="1.1" fill="#FFF9EF" />
      <path d="M18.3 21.8L20 24.4L21.7 21.8H18.3Z" fill="#FFC857" />
      <path
        d="M12.5 29.5C14.8 27.6 17.3 27 20 27C22.7 27 25.2 27.6 27.5 29.5"
        stroke="#FF7A6B"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M13 10.2L15.8 12.2M27 10.2L24.2 12.2"
        stroke="#2B2A6B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
