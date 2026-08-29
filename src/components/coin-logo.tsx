import { useId } from "react";
import { classNames } from "@/lib/utils";

const sizes = {
  sm: 16,
  md: 22,
  lg: 36,
  xl: 48,
} as const;

export function CoinLogo({
  size = "md",
  className,
}: {
  size?: keyof typeof sizes | number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const px = typeof size === "number" ? size : sizes[size];

  return (
    <svg
      viewBox="0 0 32 32"
      width={px}
      height={px}
      className={classNames("loop-coin", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${uid}-rim`} x1="6" y1="2" x2="26" y2="30">
          <stop offset="0" stopColor="#f8e7b0" />
          <stop offset="0.38" stopColor="#d4a44a" />
          <stop offset="0.72" stopColor="#8f6a1d" />
          <stop offset="1" stopColor="#e8c56a" />
        </linearGradient>
        <radialGradient id={`${uid}-face`} cx="36%" cy="28%" r="72%">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="0.48" stopColor="#e0b44a" />
          <stop offset="1" stopColor="#b8862c" />
        </radialGradient>
        <linearGradient id={`${uid}-shine`} x1="8" y1="4" x2="22" y2="18">
          <stop offset="0" stopColor="#fff8dc" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff8dc" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="15.2" fill={`url(#${uid}-rim)`} />
      <circle cx="16" cy="16" r="12.35" fill={`url(#${uid}-face)`} />
      <circle
        cx="16"
        cy="16"
        r="10.7"
        fill="none"
        stroke="#f6e7b8"
        strokeWidth="0.75"
        opacity="0.7"
      />
      <circle
        cx="16"
        cy="16"
        r="9.35"
        fill="none"
        stroke="#8f6a1d"
        strokeWidth="0.4"
        opacity="0.35"
      />
      <path
        d="M8.4 11.2a9 9 0 0 1 11.2-5.1"
        fill="none"
        stroke={`url(#${uid}-shine)`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <g
        fill="none"
        stroke="#15553c"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11.2 13.2a4.6 4.6 0 0 1 7.4-2.8" />
        <path d="M20.8 18.8a4.6 4.6 0 0 1-7.4 2.8" />
        <path d="M19.6 9.4v2.6h-2.6" />
        <path d="M12.4 22.6v-2.6h2.6" />
      </g>
    </svg>
  );
}
