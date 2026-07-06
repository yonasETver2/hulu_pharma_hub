import * as React from "react";
import { cn } from "@/lib/utils";
import { useGlobalState } from "@/app/globalContext/GlobalState";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const { status } = useGlobalState();
    const base =
      "inline-flex items-center justify-center rounded-xl text-sm font-medium transition";
    const variantClasses =
      variant === "default"
        ? `bg-blue-600 text-white hover:bg-blue-700`
        : variant === "outline"
          ? `border border-gray-300 cursor-pointer  ${status.setting?.theme === "light" ? "bg-white hover:bg-gray-100" : "bg-gray-600 hover:bg-gray-700"}`
          : "hover:bg-gray-100";
    const sizeClasses =
      size === "sm" ? "h-9 px-3" : size === "lg" ? "h-11 px-8" : "h-10 px-4";

    return (
      <button
        ref={ref}
        className={cn(base, variantClasses, sizeClasses, className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
