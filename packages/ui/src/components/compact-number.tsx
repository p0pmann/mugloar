import { Tooltip, TooltipContent, TooltipTrigger } from "@mugloar/ui/components/tooltip";
import { formatCompact, formatFull, isCompacted } from "@mugloar/ui/lib/format";
import { cn } from "@mugloar/ui/lib/utils";

interface CompactNumberProps {
  value: number;
  formatSmall?: (value: number) => string;
  className?: string;
}

function CompactNumber({ value, formatSmall = formatFull, className }: CompactNumberProps) {
  if (!isCompacted(value)) {
    return (
      <span data-slot="compact-number" className={className}>
        {formatSmall(value)}
      </span>
    );
  }

  const full = formatFull(value);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          data-slot="compact-number"
          tabIndex={0}
          className={cn(
            "focus-visible:ring-ring/50 cursor-default rounded-sm focus-visible:ring-2 focus-visible:outline-none",
            className,
          )}
        >
          <span aria-hidden="true">{formatCompact(value)}</span>
          <span className="sr-only">{full}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={6} className="numerals">
        {full}
      </TooltipContent>
    </Tooltip>
  );
}

export { CompactNumber };
