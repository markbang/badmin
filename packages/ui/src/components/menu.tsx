import {
  Menu,
  MenuContent as MenuContentPrimitive,
  MenuItem as MenuItemPrimitive,
  MenuSeparator as MenuSeparatorPrimitive,
  MenuTrigger as MenuTriggerPrimitive,
} from "@ui-sdk/react/menu"

import { buttonVariants } from "@repo/ui/components/button"
import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"
import type { VariantProps } from "class-variance-authority"

type WithClassName<T> = Omit<T, "className" | "children"> & {
  className?: string
  children?: React.ReactNode
}

function MenuTrigger({
  className,
  variant = "ghost",
  size = "default",
  ...props
}: WithClassName<React.ComponentProps<typeof MenuTriggerPrimitive>> &
  VariantProps<typeof buttonVariants>) {
  return (
    <MenuTriggerPrimitive
      className={cn(
        buttonVariants({ variant, size }),
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[open]:bg-muted",
        className
      )}
      {...props}
    />
  )
}

function MenuContent({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuContentPrimitive>>) {
  return (
    <MenuContentPrimitive
      align="end"
      sideOffset={4}
      className={cn(
        "z-50 min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md transition-opacity duration-100 outline-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function MenuItem({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuItemPrimitive>>) {
  return (
    <MenuItemPrimitive
      className={cn(
        "flex w-full cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none data-[destructive]:text-destructive data-[disabled]:opacity-50 data-[highlighted]:bg-muted data-[pending]:cursor-progress [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

function MenuSeparator({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuSeparatorPrimitive>>) {
  return (
    <MenuSeparatorPrimitive
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

export { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger }
