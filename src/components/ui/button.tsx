// Adapted from the shadcn/ui Radix Button pattern; StayEase theme classes live in styles.css.
import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
const buttonVariants = cva("button", {
  variants: {
    variant: {
      primary: "primary",
      secondary: "secondary",
      pale: "pale",
      transparent: "transparent",
    },
  },
  defaultVariants: { variant: "primary" },
});
export function Button({
  variant,
  asChild = false,
  className,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      data-slot="button"
      className={buttonVariants({ variant, className })}
      {...props}
    />
  );
}
