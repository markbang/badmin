import {
  AvatarFallback as AvatarFallbackPrimitive,
  AvatarImage as AvatarImagePrimitive,
  Avatar as AvatarPrimitive,
} from "@ui-sdk/react/avatar"

import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"

type WithClassName<T> = Omit<T, "className" | "children"> & {
  className?: string
  children?: React.ReactNode
}

function Avatar({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof AvatarPrimitive>>) {
  return (
    <AvatarPrimitive
      className={cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-full bg-muted select-none",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof AvatarImagePrimitive>>) {
  return (
    <AvatarImagePrimitive
      className={cn("aspect-square size-full object-cover", className)}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof AvatarFallbackPrimitive>>) {
  return (
    <AvatarFallbackPrimitive
      className={cn(
        "flex size-full items-center justify-center text-sm text-muted-foreground data-[loading-status=loaded]:hidden",
        className
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarFallback, AvatarImage }
