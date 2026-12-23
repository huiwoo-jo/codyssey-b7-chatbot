import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** 테두리만 있는 기본 카드. 지역 카드 같은 화면 단위 컴포넌트의 바탕으로 쓴다. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-card border-[1.5px] border-line bg-background p-5", className)}
      {...props}
    />
  );
}
