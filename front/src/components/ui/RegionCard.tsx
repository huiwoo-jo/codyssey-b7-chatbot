"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";
import { Card } from "./Card";
import { Chip } from "./Chip";

export type RegionCardData = {
  /** 카드 번호. 예: "01" */
  no: string;
  /** 시도. 예: "강원" */
  sido: string;
  /** 시군구. 예: "양양군" */
  sigungu: string;
  /** 지역 대표 이미지 경로. 없으면 대체 화면을 보여 준다. */
  imageUrl?: string | null;
  /** 지역 대표 태그. 앞의 2개만 보여 준다. */
  tags: string[];
  /** 추천 이유 한 줄 (AI 문구) */
  reason: string;
  /** 인원별 취향 반영 한 줄. 일행이 2명 이상일 때만 넣는다. */
  taste?: string;
};

/** selectable: 선택 가능, selected: 고른 카드, disabled: 다른 카드를 골라 비활성 */
export type RegionCardStatus = "selectable" | "selected" | "disabled";

type RegionCardProps = {
  data: RegionCardData;
  status?: RegionCardStatus;
  /** 선택 요청을 보내는 중이면 true. 버튼을 잠가 중복 선택을 막는다. */
  selecting?: boolean;
  onSelect?: () => void;
};

// 지역 이미지 표시 및 로딩 실패 처리
function RegionImage({ url, name }: { url?: string | null; name: string }) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <div className="flex h-28 items-center justify-center rounded-control bg-surface text-xs text-muted">
        {failed ? "이미지를 불러올 수 없어요." : "지역 이미지 준비 중"}
      </div>
    );
  }

  return (
    <div className="relative h-28 w-full overflow-hidden rounded-control">
      <Image
        src={url}
        alt={`${name} 대표 이미지`}
        fill
        unoptimized
        sizes="360px"
        className="object-cover object-bottom"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

// 추천 지역 카드: 이미지, 지역명, 태그, 추천 이유, 취향 반영, 선택 버튼
export function RegionCard({
  data,
  status = "selectable",
  selecting = false,
  onSelect,
}: RegionCardProps) {
  const isSelected = status === "selected";
  const isDisabled = status === "disabled";

  return (
    <Card
      className={cn(
        // p-3!: Card 기본 안쪽 여백(p-5)보다 좁게 쓰려고 우선 적용한다
        "flex w-full flex-col gap-2 p-3!",
        isSelected && "ring-2 ring-primary",
        isDisabled && "opacity-50",
      )}
    >
      <RegionImage key={data.imageUrl ?? ""} url={data.imageUrl} name={data.sigungu} />

      {/* 한 줄에 지역명, 번호와 시도, 태그를 함께 둔다 (디자인 v9 화면 05) */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h3 className="text-lg font-extrabold tracking-tight">{data.sigungu}</h3>
        <p className="font-mono text-xs text-muted">
          {data.no} · {data.sido}
        </p>
        <div className="ml-auto flex gap-1.5">
          {data.tags.slice(0, 2).map((tag) => (
            <Chip key={tag} variant="primary">
              {tag}
            </Chip>
          ))}
        </div>
      </div>

      <p className="text-sm leading-normal">{data.reason}</p>

      {data.taste && (
        <p className="rounded-control bg-surface px-3 py-2 text-[13px] leading-relaxed">
          <b className="text-primary">취향 반영</b> {data.taste}
        </p>
      )}

      {isSelected ? (
        <Chip variant="dark" className="mt-1 py-2 text-center">
          선택됨 ✓
        </Chip>
      ) : (
        <Button
          fullWidth
          className="mt-1"
          disabled={isDisabled || selecting || !onSelect}
          onClick={onSelect}
          aria-label={`${data.sigungu} 선택`}
        >
          {selecting ? "선택 중..." : "선택"}
        </Button>
      )}
    </Card>
  );
}
