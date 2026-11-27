import {
  SegmentedControlIndicator,
  SegmentedControlItem as SegmentedControlItemPrimitive,
  SegmentedControl as SegmentedControlPrimitive,
} from "@ui-sdk/react/segmented-control"

import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"

function SegmentedControl<T extends string = string>({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof SegmentedControlPrimitive<T>>,
  "className" | "children"
> & {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <SegmentedControlPrimitive<T>
      className={cn(
        "relative isolate inline-flex w-fit flex-wrap items-center gap-0.5 rounded-lg bg-muted p-0.5",
        className
      )}
      {...props}
    >
      <SegmentedControlIndicator className="absolute top-[var(--segmented-control-indicator-top)] left-[var(--segmented-control-indicator-left)] -z-1 h-[var(--segmented-control-indicator-height)] w-[var(--segmented-control-indicator-width)] rounded-md bg-background shadow-sm transition-[top,left,width,height] duration-200 data-[activation-direction=none]:transition-none" />
      {children}
    </SegmentedControlPrimitive>
  )
}

function SegmentedControlItem({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof SegmentedControlItemPrimitive>,
  "className"
> & {
  className?: string
}) {
  return (
    <SegmentedControlItemPrimitive
      className={cn(
        "inline-flex h-7 items-center justify-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[checked]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { SegmentedControl, SegmentedControlItem }
