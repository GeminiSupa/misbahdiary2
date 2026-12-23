import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg text-center text-sm font-semibold leading-snug transition-colors outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='h-']):not([class*='size-'])]:size-5 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
        /** Orange call to action. One per screen at most. */
        brand: "bg-brand text-brand-foreground hover:bg-brand/90 active:bg-brand/80",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80",
        success: "bg-success text-success-foreground hover:bg-success/90",
        warning: "bg-warning text-warning-foreground hover:bg-warning/90",
        outline: "border border-input bg-card text-foreground hover:bg-muted active:bg-muted",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/70 active:bg-secondary/60",
        ghost: "text-foreground hover:bg-muted active:bg-muted",
        link: "text-primary underline-offset-4 hover:underline",
      },
      // Touch-sized on phones, denser from the sm breakpoint up.
      size: {
        default: "min-h-12 px-4 py-2.5 text-base sm:min-h-10 sm:py-2 sm:text-sm",
        sm: "min-h-11 px-3 py-2 sm:min-h-9 sm:py-1.5",
        lg: "min-h-13 px-6 py-3 text-base sm:min-h-12",
        icon: "size-11 sm:size-10",
        "icon-sm": "size-11 sm:size-9",
        "icon-lg": "size-14 sm:size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
