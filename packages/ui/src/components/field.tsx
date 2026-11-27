import {
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldGroup as FieldGroupPrimitive,
  FieldLabel as FieldLabelPrimitive,
  Field as FieldPrimitive,
} from "@ui-sdk/react/field"
import { cva } from "class-variance-authority"

import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"
import type { VariantProps } from "class-variance-authority"

type WithClassName<T> = Omit<T, "className"> & { className?: string }

function FieldGroup({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldGroupPrimitive>>) {
  return (
    <FieldGroupPrimitive
      className={cn("flex w-full flex-col gap-5", className)}
      {...props}
    />
  )
}

const fieldVariants = cva("group/field flex w-full gap-2", {
  variants: {
    orientation: {
      vertical: "flex-col",
      horizontal: "flex-row items-start",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
})

function Field({
  className,
  orientation = "vertical",
  ...props
}: WithClassName<React.ComponentProps<typeof FieldPrimitive>> &
  VariantProps<typeof fieldVariants>) {
  return (
    <FieldPrimitive
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn("flex flex-1 flex-col gap-1 leading-snug", className)}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldLabelPrimitive>>) {
  return (
    <FieldLabelPrimitive
      className={cn(
        "w-fit text-sm leading-snug font-medium select-none data-[disabled]:opacity-50 data-[invalid]:text-destructive",
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof FieldDescriptionPrimitive>>) {
  return (
    <FieldDescriptionPrimitive
      className={cn(
        "text-sm leading-normal font-normal text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function FieldError({
  className,
  children,
  ...props
}: WithClassName<
  Omit<React.ComponentProps<typeof FieldErrorPrimitive>, "children">
> & {
  children?: React.ReactNode
}) {
  if (!children) {
    return null
  }

  return (
    <FieldErrorPrimitive
      match
      className={cn("text-sm font-normal text-destructive", className)}
      {...props}
    >
      {children}
    </FieldErrorPrimitive>
  )
}

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
}
