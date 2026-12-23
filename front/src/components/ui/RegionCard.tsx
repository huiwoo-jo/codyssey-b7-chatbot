import type { ReactNode } from "react";
import { Card } from "./Card";
import { Chip } from "./Chip";

export type RegionCardData = {
  /** 카드 번호. 예: "01" */
  no: string;
  /** 지역 구분. 예: "강원 · 국내" */
  area: string;
  city: string;
  summary: string;
  /** 조건 적합 태그. 예: ["예산 적합", "시간 적합"] */
  fits: string[];
  /** 일행 취향별 반영 내용(다수 여행). 단독 여행이면 비운다. */
  tastes?: ReactNode;
  activities: string;
  costPerPerson: string;
  costTotal: string;
  caution: string;
};

/** 추천 결과 카드. 비용은 항상 "추정" 칩과 함께 보인다. */
export function RegionCard({ data }: { data: RegionCardData }) {
  return (
    <Card className="flex flex-col gap-3 p-6">
      <div className="flex justify-between font-mono text-xs tracking-wide text-muted">
        <span>{data.no}</span>
        <span>{data.area}</span>
      </div>
      <h3 className="text-4xl font-extrabold tracking-tight">{data.city}</h3>
      <p className="text-base leading-normal">{data.summary}</p>
      <div className="flex flex-wrap gap-1.5">
        {data.fits.map((fit) => (
          <Chip key={fit} variant="primary">
            {fit}
          </Chip>
        ))}
      </div>
      {data.tastes && (
        <div className="rounded-control bg-surface px-3.5 py-2.5 text-[13.5px] leading-relaxed">
          {data.tastes}
        </div>
      )}
      <dl className="flex justify-between border-t border-line pt-3 text-sm">
        <dt className="text-muted">활동</dt>
        <dd className="font-bold">{data.activities}</dd>
      </dl>
      <div className="mt-auto border-t border-line pt-3 text-sm leading-relaxed">
        <p className="text-muted">
          예상 비용 <Chip variant="warning">추정</Chip>
        </p>
        <p>
          <b className="text-[17px]">{data.costPerPerson}</b>{" "}
          <span className="text-muted">1인</span>
        </p>
        <p>
          <b className="text-[17px]">{data.costTotal}</b> <span className="text-muted">총액</span>
        </p>
        <p className="mt-1 text-[13px] text-muted">유의 · {data.caution}</p>
      </div>
    </Card>
  );
}
