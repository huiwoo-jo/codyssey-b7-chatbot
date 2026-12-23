import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TabItem = {
  key: string;
  label: string;
  icon: ReactNode;
};

type BottomTabBarProps = {
  items: TabItem[];
  activeKey: string;
  onSelect?: (key: string) => void;
};

/**
 * 모바일 하단 탭. 터치 영역은 56px, 아래쪽은 홈 인디케이터 영역(safe-area)을 비운다.
 * 화면 폭이 작을 때(640px 미만)만 쓰고 큰 화면에서는 상단 내비게이션을 쓴다.
 */
export function BottomTabBar({ items, activeKey, onSelect }: BottomTabBarProps) {
  return (
    <nav
      aria-label="주요 메뉴"
      className="flex border-t border-line bg-background pb-[env(safe-area-inset-bottom)]"
    >
      {items.map((item) => {
        const active = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onSelect?.(item.key)}
            className={cn(
              "flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11.5px]",
              active ? "font-bold text-primary" : "text-subtle",
            )}
          >
            <span className="text-xl leading-none" aria-hidden="true">
              {item.icon}
            </span>
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
