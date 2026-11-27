import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose as AlertDialogClosePrimitive,
  AlertDialogContent as AlertDialogContentPrimitive,
  AlertDialogDescription as AlertDialogDescriptionPrimitive,
  AlertDialogTitle as AlertDialogTitlePrimitive,
} from "@ui-sdk/react/alert-dialog"

import { buttonVariants } from "@repo/ui/components/button"
import {
  backdropClassName,
  contentClassName,
} from "@repo/ui/components/dialog"
import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"
import type { VariantProps } from "class-variance-authority"

type WithClassName<T> = Omit<T, "className" | "children"> & {
  className?: string
  children?: React.ReactNode
}

function AlertDialogContent<TPayload = unknown>({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof AlertDialogContentPrimitive<TPayload>>,
  "className"
> & { className?: string }) {
  return (
    <>
      <AlertDialogBackdrop className={backdropClassName} />
      <AlertDialogContentPrimitive<TPayload>
        className={cn(contentClassName, className)}
        {...props}
      />
    </>
  )
}

function AlertDialogTitle({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof AlertDialogTitlePrimitive>>) {
  return (
    <AlertDialogTitlePrimitive
      className={cn("text-base leading-none font-semibold", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: WithClassName<
  React.ComponentProps<typeof AlertDialogDescriptionPrimitive>
>) {
  return (
    <AlertDialogDescriptionPrimitive
      className={cn("text-sm leading-6 text-muted-foreground", className)}
      {...props}
    />
  )
}

function AlertDialogClose({
  className,
  variant = "outline",
  ...props
}: WithClassName<React.ComponentProps<typeof AlertDialogClosePrimitive>> &
  Pick<VariantProps<typeof buttonVariants>, "variant">) {
  return (
    <AlertDialogClosePrimitive
      className={cn(
        buttonVariants({ variant }),
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[pending]:cursor-progress",
        className
      )}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
}
