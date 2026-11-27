import {
  Drawer,
  DrawerBackdrop,
  DrawerContent as DrawerContentPrimitive,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger as DrawerTriggerPrimitive,
} from "@ui-sdk/react/drawer"

import { buttonVariants } from "@repo/ui/components/button"
import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"
import type { VariantProps } from "class-variance-authority"

type WithClassName<T> = Omit<T, "className" | "children"> & {
  className?: string
  children?: React.ReactNode
}

function DrawerTrigger({
  className,
  variant = "outline",
  size = "icon",
  ...props
}: WithClassName<React.ComponentProps<typeof DrawerTriggerPrimitive>> &
  VariantProps<typeof buttonVariants>) {
  return (
    <DrawerTriggerPrimitive
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

function DrawerContent({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof DrawerContentPrimitive>>) {
  return (
    <>
      <DrawerBackdrop className="bg-black/40" />
      <DrawerContentPrimitive
        className={cn(
          "h-full w-[88vw] max-w-[340px] bg-background text-foreground shadow-xl outline-none",
          className
        )}
        {...props}
      />
    </>
  )
}

export { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger }
