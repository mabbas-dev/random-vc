"use client";

import { forwardRef } from "react";
import { buttonVariants, type ButtonProps } from "./variants";
import { cn } from "@/lib/utils";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";
