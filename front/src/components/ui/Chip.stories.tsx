import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Chip } from "./Chip";

const meta = {
  title: "UI/Chip",
  component: Chip,
  args: { children: "예산 적합" },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};
export const Primary: Story = { args: { variant: "primary" } };
export const Dark: Story = { args: { variant: "dark", children: "진행 중" } };
export const Estimate: Story = { args: { variant: "warning", children: "추정" } };
export const Danger: Story = { args: { variant: "danger", children: "오류" } };
