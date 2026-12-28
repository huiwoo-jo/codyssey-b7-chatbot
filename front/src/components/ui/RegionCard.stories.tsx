import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RegionCard, type RegionCardData } from "./RegionCard";

const meta = {
  title: "UI/RegionCard",
  component: RegionCard,
  decorators: [
    (Story) => (
      <div className="max-w-[360px]">
        <Story />
      </div>
    ),
  ],
  args: { onSelect: () => {} },
} satisfies Meta<typeof RegionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

// 혼자 여행: 취향 반영 줄이 없다
const soloData: RegionCardData = {
  no: "01",
  sido: "경남",
  sigungu: "통영시",
  tags: ["휴양", "미식"],
  reason: "바다 전망 숙소와 시장 골목을 한 번에",
};

// 여러 명 여행: 취향 반영 줄이 있다
const groupData: RegionCardData = {
  no: "01",
  sido: "강원",
  sigungu: "양양군",
  tags: ["휴양", "액티비티"],
  reason: "서핑과 해변 휴식을 한곳에서",
  taste: "서핑(액티비티), 해변 카페(휴양)",
};

export const Solo: Story = {
  args: { data: soloData },
};

export const Group: Story = {
  args: { data: groupData },
};

// 정상 이미지 표시
export const WithImage: Story = {
  args: {
    data: {
      ...groupData,
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/4/40/%EC%96%91%EC%96%91_%EC%9D%B8%EA%B5%AC%ED%95%B4%EB%B3%80.jpg",
    },
  },
  render: (args) => (
    <>
      <RegionCard {...args} />
      <p className="mt-2 text-xs text-muted">
        사진:{" "}
        <a
          href="https://commons.wikimedia.org/wiki/File:양양_인구해변.jpg"
          target="_blank"
          rel="noreferrer"
        >
          Yunjinlee / Wikimedia Commons
        </a>
        {" · "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
      </p>
    </>
  ),
};

// 이미지 로딩 실패
export const BrokenImage: Story = {
  args: { data: { ...groupData, imageUrl: "/missing-region-image.jpg" } },
};

// 선택 요청 중: 버튼이 잠긴다
export const Selecting: Story = {
  args: { data: groupData, selecting: true },
};

// 사용자가 고른 카드
export const Selected: Story = {
  args: { data: groupData, status: "selected" },
};

// 다른 카드를 골라 비활성이 된 카드
export const Disabled: Story = {
  args: { data: soloData, status: "disabled" },
};
