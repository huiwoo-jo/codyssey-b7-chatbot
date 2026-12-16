import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ChipProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: "neutral" | "primary" | "dark" | "warning" | "danger";
};

/** 짧은 상태·분류 표시. 비용 같은 추정값에는 warning 칩에 "추정"을 쓴다. */
export function Chip({ variant = "neutral", className, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-block rounded-chip px-2.5 py-0.5 text-[12.5px] font-bold",
        variant === "neutral" && "bg-surface text-muted",
        variant === "primary" && "bg-primary-soft text-primary",
        variant === "dark" && "bg-foreground text-white",
        variant === "warning" && "bg-warning-soft text-warning",
        variant === "danger" && "bg-danger-soft text-danger",
        className,
      )}
      {...props}
    />
  );
}
