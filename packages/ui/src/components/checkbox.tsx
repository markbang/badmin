import {
  CheckboxGroup,
  CheckboxIndicator,
  Checkbox as CheckboxPrimitive,
} from "@ui-sdk/react/checkbox"
import { CheckIcon, MinusIcon } from "lucide-react"

import { cn } from "@repo/ui/lib/utils"
import type * as React from "react"

function Checkbox({
  className,
  ...props
}: Omit<React.ComponentProps<typeof CheckboxPrimitive>, "className" | "children"> & {
  className?: string
}) {
  return (
    <CheckboxPrimitive
      className={cn(
        "group/checkbox relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[checked]:border-primary data-[checked]:bg-primary data-[checked]:text-primary-foreground data-[indeterminate]:border-primary data-[indeterminate]:bg-primary data-[indeterminate]:text-primary-foreground dark:bg-input/30",
        className
      )}
      {...props}
    >
      <CheckboxIndicator className="grid place-content-center text-current [&>svg]:size-3.5">
        <CheckIcon
          aria-hidden="true"
          className="group-data-[indeterminate]/checkbox:hidden"
        />
        <MinusIcon
          aria-hidden="true"
          className="hidden group-data-[indeterminate]/checkbox:block"
        />
      </CheckboxIndicator>
    </CheckboxPrimitive>
  )
}

export { Checkbox, CheckboxGroup }
