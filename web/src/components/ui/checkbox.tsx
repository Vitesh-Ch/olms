"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"

import { cn } from "@/lib/utils"

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-4 w-4 shrink-0 rounded-sm border-2 border-[#707070] bg-olms-primary-white focus-visible:ring-1 focus-visible:ring-[#008F83] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-[#ffffff] data-[state=checked]:bg-[#008F83] data-[state=checked]:ring-2 data-[state=checked]:ring-white data-[state=checked]:ring-offset-2 data-[state=checked]:ring-offset-[#008F83]",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn("flex items-center justify-center text-current")}
    />
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }