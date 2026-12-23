import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Card } from "./Card";
import { Chip } from "./Chip";

const meta = {
  title: "UI/Card",
  component: Card,
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="w-80">
      <p className="text-xs text-muted">12-14</p>
      <p className="mt-1.5 text-base font-bold">혼자 해외 3박 4일</p>
      <p className="mt-1 text-[13px] text-muted">후쿠오카 외 2곳 추천</p>
      <div className="mt-3">
        <Chip variant="primary">완료</Chip>
      </div>
    </Card>
  ),
};
