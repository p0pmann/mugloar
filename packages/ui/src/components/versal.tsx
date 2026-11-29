import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@mugloar/ui/lib/utils";

const versalVariants = cva("font-display inline-block select-none leading-[0.8]", {
  variants: {
    tone: {
      ink: "text-foreground/65",
      lapis: "text-lapis",
      vermilion: "text-vermilion",
      verdigris: "text-verdigris",
      ochre: "text-ochre",
    },
    size: {
      sm: "text-3xl",
      md: "text-[2.5rem]",
      lg: "text-6xl",
    },
  },
  defaultVariants: { tone: "ink", size: "md" },
});

export type VersalTone = NonNullable<VariantProps<typeof versalVariants>["tone"]>;

function Versal({
  className,
  tone,
  size,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof versalVariants>) {
  return (
    <span
      data-slot="versal"
      aria-hidden="true"
      className={cn(versalVariants({ tone, size }), className)}
      {...props}
    />
  );
}

export { Versal, versalVariants };
