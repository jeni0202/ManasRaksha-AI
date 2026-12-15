import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B35]/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#174B35] text-white shadow-sm hover:bg-[#113827] active:scale-[0.99]",
        secondary:
          "bg-[#E5F0E7] text-[#174B35] hover:bg-[#D7E8DA] border border-[#C8DEC9]",
        outline:
          "border border-[#D5E2D8] bg-white text-[#26332B] hover:bg-[#F5F8F5] hover:border-[#8BAF96]",
        ghost: "text-[#26332B] hover:bg-[#F5F8F5] hover:text-[#174B35]",
        subtle: "bg-[#F5F8F5] text-[#26332B] hover:bg-[#E5F0E7]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
