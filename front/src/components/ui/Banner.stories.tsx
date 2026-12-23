import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Banner } from "./Banner";

const meta = {
  title: "UI/Banner",
  component: Banner,
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Notice: Story = {
  args: { children: "추천은 만들었지만 대화 기록 저장에 실패했어요." },
};
export const ErrorTone: Story = {
  args: { tone: "error", children: "로그인이 필요해요. 다시 로그인해 주세요." },
};
