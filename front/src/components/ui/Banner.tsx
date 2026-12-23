import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type BannerProps = HTMLAttributes<HTMLDivElement> & {
  /** notice: 안내(노랑), error: 오류(빨강) */
  tone?: "notice" | "error";
};

/** 화면 안에 끼워 넣는 안내 줄. 예: "추천은 만들었지만 대화 기록 저장에 실패했어요." */
export function Banner({ tone = "notice", className, ...props }: BannerProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-control px-3.5 py-3 text-sm leading-normal",
        tone === "notice" && "bg-warning-soft text-warning",
        tone === "error" && "bg-danger-soft text-danger",
        className,
      )}
      {...props}
    />
  );
}
