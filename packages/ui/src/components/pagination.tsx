import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"

import { Button } from "@repo/ui/components/button"
import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  )
}

function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

function PaginationLink({
  className,
  isActive,
  size = "icon-sm",
  type = "button",
  variant = isActive ? "secondary" : "outline",
  ...props
}: React.ComponentProps<typeof Button> & {
  isActive?: boolean
}) {
  return (
    <Button
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      size={size}
      type={type}
      variant={variant}
      className={cn("min-w-8", className)}
      {...props}
    />
  )
}

function PaginationPrevious({
  children = "Previous",
  ...props
}: Omit<React.ComponentProps<typeof PaginationLink>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <PaginationLink
      aria-label="Previous page"
      size="sm"
      className="gap-1 pl-2.5 pr-3"
      {...props}
    >
      <ChevronLeftIcon aria-hidden="true" />
      <span className="hidden sm:inline">{children}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  children = "Next",
  ...props
}: Omit<React.ComponentProps<typeof PaginationLink>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <PaginationLink
      aria-label="Next page"
      size="sm"
      className="gap-1 pl-3 pr-2.5"
      {...props}
    >
      <span className="hidden sm:inline">{children}</span>
      <ChevronRightIcon aria-hidden="true" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  children = "More pages",
  className,
  ...props
}: React.ComponentProps<"span"> & { children?: React.ReactNode }) {
  return (
    <span
      aria-label={typeof children === "string" ? children : undefined}
      data-slot="pagination-ellipsis"
      className={cn("flex size-8 items-center justify-center text-muted-foreground", className)}
      {...props}
    >
      <MoreHorizontalIcon aria-hidden="true" />
      <span className="sr-only">{children}</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
