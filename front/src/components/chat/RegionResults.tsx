"use client";

import { useEffect, useState } from "react";
import { ChatBubble } from "@/components/ui/ChatBubble";
import { RegionCard, type RegionCardData, type RegionCardStatus } from "@/components/ui/RegionCard";

/** 카드를 하나씩 띄우는 간격 (기획서 v10 7절 제안값) */
const REVEAL_INTERVAL_MS = 500;

type RegionResultsProps = {
  regions: RegionCardData[];
  /** 서버에 저장된 선택 지역 번호. 있으면 나머지 카드는 비활성이 된다. */
  selectedNo?: string;
  /** 선택 요청을 보내는 중인 카드 번호. 이 동안 다른 카드는 선택할 수 없다. */
  selectingNo?: string;
  /** 처음 받았을 때만 true. 카드를 위에서 아래로 하나씩 보여 준다. */
  animated?: boolean;
  onSelect?: (region: RegionCardData) => void;
};

function getCardStatus(no: string, selectedNo?: string): RegionCardStatus {
  if (!selectedNo) return "selectable";
  return no === selectedNo ? "selected" : "disabled";
}

// 추천 지역 카드를 챗봇 말풍선으로 세로로 쌓고, 한 곳을 선택하게 한다
export function RegionResults({
  regions,
  selectedNo,
  selectingNo,
  animated = false,
  onSelect,
}: RegionResultsProps) {
  const [visibleCount, setVisibleCount] = useState(0);
  const shownCount = animated ? Math.min(visibleCount, regions.length) : regions.length;
  const allShown = shownCount >= regions.length;

  useEffect(() => {
    if (!animated || visibleCount >= regions.length) return;
    const timer = setTimeout(() => setVisibleCount((count) => count + 1), REVEAL_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [animated, visibleCount, regions.length]);

  if (regions.length === 0) {
    return (
      <ChatBubble role="assistant">
        조건에 맞는 지역을 찾지 못했어요. 새 상담을 시작해 주세요.
      </ChatBubble>
    );
  }

  return (
    <div className="flex flex-col gap-3" aria-live="polite">
      {regions.slice(0, shownCount).map((region) => {
        const isSelecting = selectingNo === region.no;
        // 선택 요청 중에는 다른 카드를 누를 수 없게 onSelect를 넘기지 않는다
        const canSelect = !selectedNo && !selectingNo && onSelect;

        return (
          <ChatBubble key={region.no} role="assistant" className="w-full max-w-[376px]! p-2!">
            <RegionCard
              data={region}
              status={getCardStatus(region.no, selectedNo)}
              selecting={isSelecting}
              onSelect={canSelect ? () => onSelect(region) : undefined}
            />
          </ChatBubble>
        );
      })}

      {allShown && (
        <ChatBubble role="assistant">
          <p>마음에 드는 곳을 선택해 주세요. 선택하면 상담이 끝나요.</p>
          <p className="mt-1 text-[13px] text-muted">
            AI 추천 참고용입니다. 운영 시간과 예약 정보는 직접 확인하세요.
          </p>
        </ChatBubble>
      )}
    </div>
  );
}
