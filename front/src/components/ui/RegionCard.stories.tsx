import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RegionCard } from "./RegionCard";

const meta = {
  title: "UI/RegionCard",
  component: RegionCard,
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RegionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

// 화면 속 지역·금액은 샘플이다.
export const Default: Story = {
  args: {
    data: {
      no: "01",
      area: "강원 · 국내",
      city: "양양",
      summary: "서핑과 해변 휴식을 한 곳에서",
      fits: ["예산 적합", "시간 적합"],
      tastes: (
        <>
          <b className="text-primary">액티비티</b> 서핑 체험
          <br />
          <b className="text-primary">휴양</b> 해변 카페, 숙소 휴식
        </>
      ),
      activities: "서핑 · 해변 카페 · 일몰 산책",
      costPerPerson: "30~45만 원",
      costTotal: "120~180만 원",
      caution: "겨울 바다는 바람이 세요",
    },
  },
};
