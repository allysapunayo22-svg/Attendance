import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "ghost";
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = "default", asChild, children, ...props }, ref) => {
  const variants = {
    default: "bg-gradient-to-b from-brand-600 to-brand-700 text-white hover:from-brand-700 hover:to-brand-800 shadow-xs hover:shadow-sm active:scale-[0.985]",
    secondary: "bg-slate-100 text-slate-800 hover:bg-slate-200/90 active:scale-[0.985]",
    destructive: "bg-gradient-to-b from-rose-600 to-rose-700 text-white hover:from-rose-700 hover:to-rose-800 shadow-xs hover:shadow-sm active:scale-[0.985]",
    outline: "border border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950 hover:border-slate-300 shadow-xs active:scale-[0.985]",
    ghost: "text-slate-600 hover:bg-slate-100/90 hover:text-slate-950"
  };

  const classes = cn(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-200 focus:ring-offset-1 disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    className
  );

  if (asChild && React.isValidElement<{ className?: string }>(children)) {
    return React.cloneElement(children, {
      className: cn(classes, (children.props as { className?: string })?.className)
    });
  }

  return (
    <button
      ref={ref}
      className={classes}
      {...props}
    >
      {children}
    </button>
  );
});
Button.displayName = "Button";
