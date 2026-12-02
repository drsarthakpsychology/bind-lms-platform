"use client"

import {
  CheckIcon,
  InfoIcon,
  Loader2Icon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

/** A small filled disc behind a toast's icon: the shape and the colour both say what happened. */
const disc = "grid size-5 shrink-0 place-items-center rounded-full [&_svg]:size-3.5"

/**
 * Toasts, one look for the whole product: the page's own typeface, an ink
 * outline, and a status disc (lime tick for done, red cross for a problem,
 * blue for a note), so the meaning never rides on colour alone. They sit above
 * the phone tab bar and any pinned action.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      // Sit above the phone bottom tab bar (--nav-h is 0 when there is none,
      // from 768px and on pages without it) and any thumb bar or pinned action.
      offset={{ bottom: "calc(var(--nav-h) + var(--thumb-h, 0px) + var(--sticky-h, 0px) + 24px)" }}
      mobileOffset={{ bottom: "calc(var(--nav-h) + var(--thumb-h, 0px) + var(--sticky-h, 0px) + 16px)" }}
      icons={{
        success: <span className={`${disc} bg-primary text-primary-foreground`}><CheckIcon strokeWidth={3} /></span>,
        info: <span className={`${disc} bg-brand text-brand-foreground`}><InfoIcon strokeWidth={2.5} /></span>,
        warning: <span className={`${disc} bg-foreground text-background`}><TriangleAlertIcon strokeWidth={2.5} /></span>,
        error: <span className={`${disc} bg-destructive text-destructive-foreground`}><XIcon strokeWidth={3} /></span>,
        loading: <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" />,
      }}
      toastOptions={{
        classNames: {
          toast: "!font-sans !gap-3 !py-3.5",
          title: "!text-[0.9375rem] !leading-5 !font-semibold",
          description: "!text-sm !text-muted-foreground",
          actionButton: "!min-h-9 !rounded-lg !bg-foreground !px-3 !font-semibold !text-background",
          cancelButton: "!min-h-9 !rounded-lg !px-3 !font-semibold",
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--ds-radius)",
          fontFamily: "inherit",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
