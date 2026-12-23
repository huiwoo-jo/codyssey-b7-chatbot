import { cn } from "@/lib/cn";

type LogoProps = {
  /** mark: 아이콘만, full: 아이콘과 글자 */
  variant?: "mark" | "full";
  /** 아이콘 한 변의 길이(px) */
  size?: number;
  /** 서비스명 앞부분(검정). 서비스명이 바뀌면 name과 accent만 바꾼다. */
  name?: string;
  /** 서비스명 뒷부분(파랑). 필요 없으면 빈 문자열 */
  accent?: string;
  className?: string;
};

/** 길 위의 핀 모양 아이콘. public/logo/mark.svg, src/app/icon.svg와 같은 도형이다. */
function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <rect width="48" height="48" rx="12" fill="var(--color-primary)" />
      <path
        fill="var(--color-background)"
        d="M24 9.5c-6.9 0-12.5 5.4-12.5 12.1 0 8.6 12.5 18.9 12.5 18.9s12.5-10.3 12.5-18.9C36.5 14.9 30.9 9.5 24 9.5Z"
      />
      <circle cx="24" cy="21.6" r="4.6" fill="var(--color-primary)" />
    </svg>
  );
}

export function Logo({
  variant = "full",
  size = 32,
  name = "Way",
  accent = "Mate",
  className,
}: LogoProps) {
  if (variant === "mark") {
    return (
      <span className={cn("inline-flex", className)} role="img" aria-label={`${name}${accent}`}>
        <Mark size={size} />
      </span>
    );
  }

  return (
    <span
      className={cn("inline-flex items-center gap-2 font-extrabold tracking-[-0.02em]", className)}
      style={{ fontSize: size * 0.66 }}
    >
      <Mark size={size} />
      <span>
        {name}
        <span className="text-primary">{accent}</span>
      </span>
    </span>
  );
}
