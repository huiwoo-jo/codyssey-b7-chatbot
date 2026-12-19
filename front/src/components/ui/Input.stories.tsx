import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "./Input";

const meta = {
  title: "UI/Input",
  component: Input,
  args: { label: "아이디", placeholder: "아이디 입력" },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithHint: Story = { args: { hint: "영문과 숫자 4자 이상" } };
export const WithError: Story = {
  args: { label: "비밀번호", type: "password", error: "비밀번호를 입력해 주세요" },
};
export const Disabled: Story = { args: { disabled: true, value: "minji" } };
