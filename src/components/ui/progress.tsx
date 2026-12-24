"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Progress({
  className,
  value,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "relative h-3 w-full overflow-hidden rounded-full border-2 border-foreground bg-card",
        className
      )}
      {...props}
    >
      <div
        data-slot="progress-indicator"
        // Drawn at its value at once (server included); only a later change slides.
        className="h-full w-full flex-1 origin-left bg-primary transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `scaleX(${(value || 0) / 100})` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
