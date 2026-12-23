import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  fullWidth?: boolean;
};

export function Button({
  variant = "primary",
  fullWidth = false,
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-touch items-center justify-center rounded-control px-5 text-[15px] font-bold whitespace-nowrap transition-colors",
        "disabled:cursor-not-allowed disabled:bg-surface-strong disabled:text-subtle disabled:border-transparent",
        variant === "primary" && "bg-primary text-white hover:bg-primary/90",
        variant === "secondary" &&
          "border-[1.5px] border-foreground bg-background text-foreground hover:bg-surface",
        variant === "ghost" && "bg-surface text-foreground hover:bg-surface-strong",
        fullWidth && "w-full",
        className,
      )}
      {...props}
    />
  );
}
