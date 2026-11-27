import {
  TabsIndicator,
  TabsList as TabsListPrimitive,
  TabsPanel as TabsPanelPrimitive,
  Tabs as TabsPrimitive,
  TabsTab as TabsTabPrimitive,
} from "@ui-sdk/react/tabs"

import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"

type WithClassName<T> = Omit<T, "className"> & { className?: string }

function Tabs({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TabsPrimitive>>) {
  return (
    <TabsPrimitive className={cn("flex flex-col gap-6", className)} {...props} />
  )
}

function TabsList({
  className,
  children,
  ...props
}: WithClassName<
  Omit<React.ComponentProps<typeof TabsListPrimitive>, "children">
> & { children?: React.ReactNode }) {
  return (
    <TabsListPrimitive
      className={cn(
        "relative flex w-full items-center gap-5 border-b border-border",
        className
      )}
      {...props}
    >
      {children}
      <TabsIndicator className="absolute bottom-[-1px] left-[var(--active-tab-left)] h-0.5 w-[var(--active-tab-width)] bg-foreground transition-[left,width] duration-200 data-[activation-direction=none]:transition-none" />
    </TabsListPrimitive>
  )
}

function TabsTab({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TabsTabPrimitive>>) {
  return (
    <TabsTabPrimitive
      className={cn(
        "inline-flex h-9 items-center gap-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none rounded-sm hover:text-foreground focus-visible:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[selected]:text-foreground [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

function TabsPanel({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof TabsPanelPrimitive>>) {
  return (
    <TabsPanelPrimitive
      className={cn("text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsPanel, TabsTab }
