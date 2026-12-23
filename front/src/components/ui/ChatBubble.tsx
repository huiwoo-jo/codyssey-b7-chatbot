import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ChatBubbleProps = HTMLAttributes<HTMLDivElement> & {
  /** user: 내 말풍선, assistant: 챗봇 말풍선, error: 오류 안내(챗봇 쪽) */
  role: "user" | "assistant" | "error";
};

export function ChatBubble({ role, className, ...props }: ChatBubbleProps) {
  return (
    <div
      className={cn(
        "max-w-[78%] rounded-bubble px-4 py-3 text-[15px] leading-relaxed",
        role === "user" && "self-end rounded-br-sm bg-primary text-white",
        role === "assistant" && "self-start rounded-bl-sm bg-surface text-foreground",
        role === "error" && "self-start rounded-bl-sm bg-danger-soft text-danger",
        className,
      )}
      {...props}
    />
  );
}
