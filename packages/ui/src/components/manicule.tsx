import type { SVGProps } from "react";
import { cn } from "@mugloar/ui/lib/utils";

export function Manicule({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 64 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-[0.9em] w-auto", className)}
      {...props}
    >
      <path d="M3 9.5h8.5v15H3z" fill="currentColor" stroke="none" />
      <path d="M13.5 9.2c3.6-1.9 7.4-3.2 11.6-3.2h31.4a3.1 3.1 0 0 1 0 6.2H34" />
      <path d="M13.5 24.6c3.2 1.4 6.3 2.1 10 2.1h7.6a2.7 2.7 0 0 0 0-5.4h-2.4" />
      <path d="M29.1 21.3h3.6a2.7 2.7 0 0 0 0-5.4h-3.2" />
      <path d="M29.6 15.9h3.9a2.6 2.6 0 0 0 0-5.2h-4.8" />
      <path d="M13.5 9.2v15.4" />
      <path d="M21 11.8c2.6-.4 5.2.1 7.7 1.4" />
    </svg>
  );
}
