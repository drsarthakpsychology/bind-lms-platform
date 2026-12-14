import { cn } from "@/lib/utils"

/**
 * The old design's loading shape: a still fill that fades in once after a
 * short wait (.ds-skel in globals.css), never a pulse. New screens use the
 * shapes in components/ds/loading.tsx.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("ds-skel rounded-md border border-border/60 bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
