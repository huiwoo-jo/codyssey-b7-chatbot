import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Logo } from "./Logo";

const meta = {
  title: "UI/Logo",
  component: Logo,
} satisfies Meta<typeof Logo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Full: Story = {};
export const Large: Story = { args: { size: 56 } };
export const Mark: Story = { args: { variant: "mark", size: 48 } };
export const OtherName: Story = { args: { name: "Other", accent: "Name" } };
