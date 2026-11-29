import { type SVGProps, useId } from "react";
import { cn } from "@mugloar/ui/lib/utils";

type IconProps = SVGProps<SVGSVGElement>;

const OUTLINE = "#2b1b12";

function InventoryIcon({ className, children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-7 shrink-0", className)}
      strokeLinejoin="round"
      strokeLinecap="round"
      {...props}
    >
      <ellipse cx="16" cy="29.4" rx="9" ry="1.6" fill={OUTLINE} opacity={0.16} />
      {children}
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  const id = useId();
  return (
    <InventoryIcon {...props}>
      <defs>
        <radialGradient id={`${id}-face`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff6c4" />
          <stop offset="0.45" stopColor="#f7c843" />
          <stop offset="1" stopColor="#b5780f" />
        </radialGradient>
        <linearGradient id={`${id}-bevel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset="1" stopColor="#f2b52c" />
        </linearGradient>
      </defs>
      <path
        d="M16 4 19.29 12.47 28.36 12.98 21.33 18.73 23.64 27.52 16 22.6 8.36 27.52 10.67 18.73 3.64 12.98 12.71 12.47Z"
        fill={`url(#${id}-face)`}
        stroke={OUTLINE}
        strokeWidth={1.4}
      />
      <path
        d="M16 8.9 18.12 14.39 23.99 14.7 19.42 18.41 20.94 24.1 16 20.9 11.06 24.1 12.58 18.41 8.01 14.7 13.88 14.39Z"
        fill={`url(#${id}-bevel)`}
        opacity={0.55}
      />
      <path
        d="M11.4 13.6 14.6 13.3 16 9.6"
        fill="none"
        stroke="#ffffff"
        strokeWidth={1.2}
        opacity={0.85}
      />
    </InventoryIcon>
  );
}

const COIN_STACK = [
  { cx: 15.2, cy: 22.6 },
  { cx: 16.8, cy: 18.2 },
  { cx: 15.6, cy: 13.8 },
];

const RIDGES = [-7.5, -5, -2.5, 0, 2.5, 5, 7.5];

export function CoinIcon(props: IconProps) {
  const id = useId();
  return (
    <InventoryIcon {...props}>
      <defs>
        <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5508" />
          <stop offset="0.35" stopColor="#e6ac2e" />
          <stop offset="0.7" stopColor="#c48619" />
          <stop offset="1" stopColor="#7a4706" />
        </linearGradient>
        <radialGradient id={`${id}-face`} cx="38%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff4b8" />
          <stop offset="0.55" stopColor="#f2bf3e" />
          <stop offset="1" stopColor="#b37612" />
        </radialGradient>
      </defs>
      {COIN_STACK.map(({ cx, cy }) => (
        <g key={cy}>
          <path
            d={`M${cx - 10} ${cy}v3a10 4 0 0 0 20 0v-3`}
            fill={`url(#${id}-edge)`}
            stroke={OUTLINE}
            strokeWidth={1.2}
          />
          {RIDGES.map((offset) => (
            <path
              key={offset}
              d={`M${cx + offset} ${cy + 3.4 + (1 - (offset / 10) ** 2) * 0.6}v2`}
              stroke="#5e3604"
              strokeWidth={0.6}
              opacity={0.55}
            />
          ))}
          <ellipse
            cx={cx}
            cy={cy}
            rx="10"
            ry="4"
            fill={`url(#${id}-face)`}
            stroke={OUTLINE}
            strokeWidth={1.2}
          />
        </g>
      ))}
      <ellipse
        cx="15.6"
        cy="13.8"
        rx="6.6"
        ry="2.5"
        fill="none"
        stroke="#a26a0e"
        strokeWidth={0.9}
      />
      <path
        d="M15.6 12.2 17.6 13.8 15.6 15.4 13.6 13.8Z"
        fill="#fff1b0"
        stroke="#a26a0e"
        strokeWidth={0.7}
      />
      <path
        d="M8.4 12.6c1.2-1.2 3-1.9 5-2.2"
        fill="none"
        stroke="#ffffff"
        strokeWidth={1.1}
        opacity={0.85}
      />
    </InventoryIcon>
  );
}

export function HeartIcon(props: IconProps) {
  const id = useId();
  return (
    <InventoryIcon {...props}>
      <defs>
        <radialGradient id={`${id}-face`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ff9c88" />
          <stop offset="0.45" stopColor="#e0391f" />
          <stop offset="1" stopColor="#7c150a" />
        </radialGradient>
      </defs>
      <path
        d="M16 27.4S3.6 20.2 3.6 11.6A6.4 6.4 0 0 1 16 8.9a6.4 6.4 0 0 1 12.4 2.7c0 8.6-12.4 15.8-12.4 15.8Z"
        fill={`url(#${id}-face)`}
        stroke={OUTLINE}
        strokeWidth={1.4}
      />
      <ellipse
        cx="9.6"
        cy="11.4"
        rx="2.6"
        ry="1.7"
        fill="#ffffff"
        opacity={0.75}
        transform="rotate(-35 9.6 11.4)"
      />
      <circle cx="12.6" cy="9.2" r="0.8" fill="#ffffff" opacity={0.85} />
    </InventoryIcon>
  );
}

export function LevelUpIcon(props: IconProps) {
  const id = useId();
  return (
    <InventoryIcon {...props}>
      <defs>
        <radialGradient id={`${id}-badge`} cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor="#8fe3c4" />
          <stop offset="0.5" stopColor="#2e9a78" />
          <stop offset="1" stopColor="#124a3a" />
        </radialGradient>
        <linearGradient id={`${id}-arrow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff8d6" />
          <stop offset="1" stopColor="#f0b937" />
        </linearGradient>
      </defs>
      <path
        d="M16 3.4 27 7.6v8.2c0 6.2-4.6 10.6-11 12.8C9.6 26.4 5 22 5 15.8V7.6Z"
        fill={`url(#${id}-badge)`}
        stroke={OUTLINE}
        strokeWidth={1.4}
      />
      <path
        d="M16 8.6 22.4 15h-3.9v7.2h-5V15H9.6Z"
        fill={`url(#${id}-arrow)`}
        stroke={OUTLINE}
        strokeWidth={1.2}
      />
      <path d="M8.2 9.2 15.4 6.4" fill="none" stroke="#ffffff" strokeWidth={1.3} opacity={0.7} />
    </InventoryIcon>
  );
}

export function HourglassIcon(props: IconProps) {
  const id = useId();
  return (
    <InventoryIcon {...props}>
      <defs>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d49a5c" />
          <stop offset="1" stopColor="#7a4518" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="0.6" stopColor="#dcebf2" stopOpacity={0.85} />
          <stop offset="1" stopColor="#a9c3cf" stopOpacity={0.9} />
        </linearGradient>
        <linearGradient id={`${id}-sand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7d77a" />
          <stop offset="1" stopColor="#c48a1e" />
        </linearGradient>
      </defs>
      <path
        d="M9.6 6.4h12.8c0 5-6.4 6.8-6.4 9.6s6.4 4.6 6.4 9.6H9.6c0-5 6.4-6.8 6.4-9.6S9.6 11.4 9.6 6.4Z"
        fill={`url(#${id}-glass)`}
        stroke={OUTLINE}
        strokeWidth={1.2}
      />
      <path d="M12 9.6h8c-.9 1.6-2.6 2.6-4 3.6-1.4-1-3.1-2-4-3.6Z" fill={`url(#${id}-sand)`} />
      <path d="M11 25c.4-2.6 3-3.6 5-5 2 1.4 4.6 2.4 5 5Z" fill={`url(#${id}-sand)`} />
      <path d="M16 13.4v6.2" stroke="#d9a63a" strokeWidth={0.9} />
      <path d="M8.4 6.4V25.6M23.6 6.4V25.6" stroke={OUTLINE} strokeWidth={1.6} />
      <rect
        x="6.4"
        y="3.4"
        width="19.2"
        height="3.4"
        rx="1.2"
        fill={`url(#${id}-wood)`}
        stroke={OUTLINE}
        strokeWidth={1.3}
      />
      <rect
        x="6.4"
        y="25.2"
        width="19.2"
        height="3.4"
        rx="1.2"
        fill={`url(#${id}-wood)`}
        stroke={OUTLINE}
        strokeWidth={1.3}
      />
      <path
        d="M11.6 8.4c.4 1.6 1.4 2.8 2.6 3.8"
        fill="none"
        stroke="#ffffff"
        strokeWidth={1.1}
        opacity={0.9}
      />
    </InventoryIcon>
  );
}

export function SwordIcon({ className, ...props }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
      strokeLinejoin="round"
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-blade`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#cfd8de" />
          <stop offset="1" stopColor="#7f8d96" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff0a8" />
          <stop offset="1" stopColor="#c48a1e" />
        </linearGradient>
      </defs>
      <g transform="rotate(45 12 12)" stroke={OUTLINE} strokeWidth={1.2}>
        <path d="M12 1.5 14 4.5V15h-4V4.5Z" fill={`url(#${id}-blade)`} />
        <path d="M12 3.6v10.8" stroke="#ffffff" strokeOpacity={0.7} strokeWidth={0.8} />
        <rect x="7" y="15" width="10" height="2.4" rx="1" fill={`url(#${id}-gold)`} />
        <rect x="11" y="17.4" width="2" height="3.4" fill="#7a4518" />
        <circle cx="12" cy="21.6" r="1.5" fill={`url(#${id}-gold)`} />
      </g>
    </svg>
  );
}

export function SmallCoinIcon({ className, ...props }: IconProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
      {...props}
    >
      <defs>
        <radialGradient id={`${id}-face`} cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#fff4b8" />
          <stop offset="0.55" stopColor="#f2bf3e" />
          <stop offset="1" stopColor="#a86c0e" />
        </radialGradient>
      </defs>
      <circle
        cx="12"
        cy="12"
        r="8.6"
        fill={`url(#${id}-face)`}
        stroke={OUTLINE}
        strokeWidth={1.3}
      />
      <circle cx="12" cy="12" r="5.6" fill="none" stroke="#a26a0e" strokeWidth={1} />
      <path d="M12 8.8 14.2 12 12 15.2 9.8 12Z" fill="#fff1b0" stroke="#a26a0e" strokeWidth={0.7} />
    </svg>
  );
}
