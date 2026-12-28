import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { RegionCardData } from "@/components/ui/RegionCard";
import { RegionResults } from "./RegionResults";

const meta = {
  title: "Chat/RegionResults",
  component: RegionResults,
  decorators: [
    (Story) => (
      <div className="flex max-w-xl flex-col p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RegionResults>;

export default meta;
type Story = StoryObj<typeof meta>;

// 여러 명 여행 예시 (기획서 v10 시나리오 B, 화면 확인용 데이터)
const GROUP_REGIONS: RegionCardData[] = [
  {
    no: "01",
    sido: "강원",
    sigungu: "양양군",
    tags: ["휴양", "액티비티"],
    reason: "서핑과 해변 휴식을 한곳에서",
    taste: "서핑(액티비티), 해변 카페(휴양)",
  },
  {
    no: "02",
    sido: "경남",
    sigungu: "남해군",
    tags: ["휴양", "자연"],
    reason: "바다 전망 숙소와 산책, 체험 활동",
    taste: "패러글라이딩, 전망 숙소 산책",
  },
  {
    no: "03",
    sido: "강원",
    sigungu: "강릉시",
    tags: ["휴양", "액티비티"],
    reason: "카페 거리와 해변, 자전거 코스",
    taste: "서핑과 자전거, 카페 거리 휴식",
  },
];

// 선택 요청을 흉내 내는 미리보기. 실제 선택 저장은 서버가 한다.
function SelectPreview({ animated = false }: { animated?: boolean }) {
  const [selectingNo, setSelectingNo] = useState<string>();
  const [selectedNo, setSelectedNo] = useState<string>();

  function handleSelect(region: RegionCardData) {
    setSelectingNo(region.no);
    setTimeout(() => {
      setSelectingNo(undefined);
      setSelectedNo(region.no);
    }, 800);
  }

  return (
    <RegionResults
      regions={GROUP_REGIONS}
      animated={animated}
      selectingNo={selectingNo}
      selectedNo={selectedNo}
      onSelect={handleSelect}
    />
  );
}

// 카드 3개가 0.5초 간격으로 하나씩 나타남 (처음 받았을 때)
export const Revealing: Story = {
  args: { regions: GROUP_REGIONS },
  render: () => <SelectPreview animated />,
};

// 선택 버튼을 눌러 한 곳을 고름
export const SelectFlow: Story = {
  args: { regions: GROUP_REGIONS },
  render: () => <SelectPreview />,
};

// 선택이 끝난 뒤 다시 연 상담
export const Selected: Story = {
  args: { regions: GROUP_REGIONS, selectedNo: "01" },
};

// 후보가 3곳보다 적을 때는 있는 만큼만
export const TwoRegions: Story = {
  args: { regions: GROUP_REGIONS.slice(0, 2), onSelect: () => {} },
};

// 추천 결과가 없을 때
export const Empty: Story = {
  args: { regions: [] },
};
