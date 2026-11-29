import type { ComponentProps } from "react";
import { cn } from "@mugloar/ui/lib/utils";

interface DivergingBarProps extends ComponentProps<"div"> {
  value: number;
  limit: number;
}

function DivergingBar({ value, limit, className, ...props }: DivergingBarProps) {
  const share = Math.min(Math.abs(value) / limit, 1) * 50;
  return (
    <div
      data-slot="diverging-bar"
      role="presentation"
      className={cn("bg-muted relative h-1.5 w-full overflow-hidden rounded-full", className)}
      {...props}
    >
      <span className="bg-foreground/25 absolute inset-y-0 left-1/2 w-px" />
      <span
        className={cn(
          "absolute inset-y-0 rounded-full transition-[width,left] duration-500 ease-out",
          value >= 0 ? "bg-verdigris left-1/2" : "bg-vermilion",
        )}
        style={value >= 0 ? { width: `${share}%` } : { width: `${share}%`, left: `${50 - share}%` }}
      />
    </div>
  );
}

export { DivergingBar };
