"use client";

import { useId } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};

/** 라벨, 오류 문구, 안내 문구를 묶은 입력창. 오류는 입력창 바로 아래에 보인다. */
export function Input({ label, error, hint, className, id, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-[13px] font-bold text-muted">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          "min-h-touch rounded-control border-[1.5px] border-line bg-background px-3.5 text-[15px] text-foreground placeholder:text-subtle",
          "focus-visible:border-primary disabled:bg-surface disabled:text-subtle",
          error && "border-danger bg-danger-soft/40",
          className,
        )}
        {...props}
      />
      {message && (
        <p
          id={messageId}
          className={cn("text-[13px]", error ? "font-semibold text-danger" : "text-muted")}
        >
          {message}
        </p>
      )}
    </div>
  );
}
