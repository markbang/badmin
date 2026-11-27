import {
  ToggleGroup as ToggleGroupPrimitive,
  Toggle as TogglePrimitive,
  createToggleGroupController,
} from "@ui-sdk/react/toggle"

import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"

function ToggleGroup<T extends string = string>({
  className,
  ...props
}: Omit<React.ComponentProps<typeof ToggleGroupPrimitive<T>>, "className"> & {
  className?: string
}) {
  return (
    <ToggleGroupPrimitive<T>
      className={cn("flex w-fit flex-wrap items-center gap-2", className)}
      {...props}
    />
  )
}

function ToggleGroupItem({
  className,
  ...props
}: Omit<React.ComponentProps<typeof TogglePrimitive>, "className"> & {
  className?: string
}) {
  return (
    <TogglePrimitive
      className={cn(
        "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg border border-input bg-transparent px-2.5 text-sm font-medium whitespace-nowrap transition-colors outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[pressed]:border-foreground/20 data-[pressed]:bg-muted data-[pressed]:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem, createToggleGroupController }
