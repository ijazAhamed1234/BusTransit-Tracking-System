import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[8px] text-sm font-medium transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 disabled:active:scale-100 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:opacity-92 hover:shadow-sm",
        destructive:
          "bg-error text-white shadow-xs hover:opacity-92 hover:shadow-sm",
        outline:
          "border border-border bg-card text-foreground shadow-2xs hover:bg-foreground/[0.03] dark:hover:bg-foreground/[0.05] hover:border-muted-foreground/40",
        secondary:
          "bg-background text-foreground border border-border shadow-2xs hover:bg-border/40",
        ghost:
          "text-foreground hover:bg-foreground/[0.05] dark:hover:bg-foreground/[0.08]",
        ai: "bg-ai-accent text-white dark:text-slate-950 shadow-xs hover:opacity-92 hover:shadow-sm",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-6 text-base",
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
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
