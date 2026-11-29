import type { ComponentProps, ReactNode } from "react";
import { cn } from "@mugloar/ui/lib/utils";

interface SealButtonProps extends ComponentProps<"button"> {
  seal: ReactNode;
  highlighted?: boolean;
}

function SealButton({
  seal,
  highlighted = false,
  className,
  children,
  type = "button",
  ...props
}: SealButtonProps) {
  return (
    <button
      type={type}
      data-slot="seal-button"
      data-highlighted={highlighted || undefined}
      className={cn(
        "group/seal inline-flex shrink-0 items-center gap-2 rounded-full border py-1 pr-3.5 pl-1 text-sm font-semibold whitespace-nowrap outline-none",
        "transition-[border-color,background-color,color,transform] duration-150 ease-out active:scale-[0.97]",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "disabled:pointer-events-none disabled:opacity-45",
        highlighted
          ? "border-lapis bg-lapis text-primary-foreground hover:bg-[#28398a]"
          : "border-input bg-card text-foreground hover:border-lapis",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-6 place-items-center rounded-full shadow-[inset_0_-1px_0_rgb(0_0_0/0.3)] transition-transform duration-200 ease-out group-hover/seal:-rotate-12",
          highlighted
            ? "bg-[radial-gradient(circle_at_35%_30%,#ff9c88,var(--vermilion)_70%)]"
            : "bg-[radial-gradient(circle_at_35%_30%,#7d92dc,var(--lapis)_70%)]",
        )}
      >
        {seal}
      </span>
      {children}
    </button>
  );
}

export { SealButton };
