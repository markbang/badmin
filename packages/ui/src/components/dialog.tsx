import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogTitle as DialogTitlePrimitive,
} from "@ui-sdk/react/dialog"
import { XIcon } from "lucide-react"

import { buttonVariants } from "@repo/ui/components/button"
import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"

type WithClassName<T> = Omit<T, "className" | "children"> & {
  className?: string
  children?: React.ReactNode
}

const backdropClassName =
  "fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"

const contentClassName =
  "fixed top-1/2 left-1/2 z-50 m-0 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-5 rounded-xl border border-border bg-background p-6 text-foreground shadow-xl outline-none transition-[opacity,scale] duration-150 data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[starting-style]:scale-98 data-[starting-style]:opacity-0 sm:max-w-md"

function DialogContent({
  className,
  children,
  closeLabel,
  ...props
}: WithClassName<React.ComponentProps<typeof DialogContentPrimitive>> & {
  closeLabel?: string
}) {
  return (
    <>
      <DialogBackdrop className={backdropClassName} />
      <DialogContentPrimitive
        className={cn(contentClassName, className)}
        {...props}
      >
        {children}
        {closeLabel ? (
          <DialogClose
            aria-label={closeLabel}
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "absolute top-3 right-3"
            )}
          >
            <XIcon aria-hidden="true" />
          </DialogClose>
        ) : null}
      </DialogContentPrimitive>
    </>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5 pr-8", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof DialogTitlePrimitive>>) {
  return (
    <DialogTitlePrimitive
      className={cn("text-base leading-none font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof DialogDescriptionPrimitive>>) {
  return (
    <DialogDescriptionPrimitive
      className={cn("text-sm leading-6 text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  backdropClassName,
  contentClassName,
}
