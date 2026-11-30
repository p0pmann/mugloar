import type { ComponentProps, CSSProperties, ReactElement, ReactNode, SVGProps } from "react";
import { cloneElement } from "react";
import { cn } from "@mugloar/ui/lib/utils";

interface StatProps extends ComponentProps<"div"> {
  label: string;
  value: ReactNode;
  icon?: ReactElement<SVGProps<SVGSVGElement>>;
}

function Stat({ label, value, icon, className, ...props }: StatProps) {
  return (
    <div
      data-slot="stat"
      className={cn("flex min-w-0 items-center gap-1.5 max-[389px]:gap-1 sm:gap-2", className)}
      {...props}
    >
      {icon
        ? cloneElement(icon, { className: "size-5 shrink-0 max-[389px]:size-[1.125rem] sm:size-7" })
        : null}
      <div className="flex min-w-0 flex-col">
        <dt className="text-muted-foreground font-sans text-xs max-sm:sr-only">{label}</dt>
        <dd className="text-foreground leading-tight font-medium whitespace-nowrap tabular-nums">
          {value}
        </dd>
      </div>
    </div>
  );
}

interface StatListProps extends ComponentProps<"dl"> {
  characters: number;
}

function StatList({ characters, className, style, ...props }: StatListProps) {
  return (
    <dl
      data-slot="stat-list"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-base max-[389px]:gap-x-2 max-[389px]:text-[0.85rem] sm:grid sm:auto-cols-[calc(var(--stat-width)+2.25rem)] sm:grid-flow-col sm:justify-start sm:gap-x-5 sm:text-lg",
        className,
      )}
      style={{ "--stat-width": `${characters}ch`, ...style } as CSSProperties}
      {...props}
    />
  );
}

export { Stat, StatList };
