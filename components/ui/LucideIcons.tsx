import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  strokeWidth?: number;
};

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

/** Lucide-compatible SVG paths, kept local so the landing builds without an extra package. */
export function MenuIcon({ size = 20, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={strokeWidth} aria-hidden="true" {...props}>
      <path d="M4 5h16M4 12h16M4 19h16" />
    </svg>
  );
}

export function CloseIcon({ size = 20, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={strokeWidth} aria-hidden="true" {...props}>
      <path d="m18 6-12 12M6 6l12 12" />
    </svg>
  );
}

export function MoonIcon({ size = 18, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={strokeWidth} aria-hidden="true" {...props}>
      <path d="M20.985 12.486A9 9 0 1 1 11.514 3.015a.75.75 0 0 0 9.471 9.471Z" />
    </svg>
  );
}

export function SunIcon({ size = 18, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={strokeWidth} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
    </svg>
  );
}
