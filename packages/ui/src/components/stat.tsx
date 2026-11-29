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
    <div data-slot="stat" className={cn("flex min-w-0 items-center gap-2", className)} {...props}>
      {icon ? cloneElement(icon, { className: "hidden size-7 sm:block" }) : null}
      <div className="flex min-w-0 flex-col">
        <dt className="text-muted-foreground flex items-center gap-1 font-sans text-xs">
          {icon ? cloneElement(icon, { className: "size-3.5 sm:hidden" }) : null}
          {label}
        </dt>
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
        "grid auto-cols-[var(--stat-width)] grid-flow-col gap-x-4 font-mono text-base sm:auto-cols-[calc(var(--stat-width)+2.25rem)] sm:gap-x-5 sm:text-lg",
        className,
      )}
      style={{ "--stat-width": `${characters}ch`, ...style } as CSSProperties}
      {...props}
    />
  );
}

export { Stat, StatList };
