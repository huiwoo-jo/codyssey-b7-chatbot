import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChatBubble } from "./ChatBubble";

const meta = {
  title: "UI/ChatBubble",
  component: ChatBubble,
  decorators: [
    (Story) => (
      <div className="flex w-96 flex-col gap-3">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatBubble>;

export default meta;
type Story = StoryObj<typeof meta>;

export const User: Story = { args: { role: "user", children: "연휴에 혼자 해외로 가고 싶어요" } };
export const Assistant: Story = { args: { role: "assistant", children: "어떤 여행을 원하세요?" } };
export const Error: Story = {
  args: {
    role: "error",
    children: "응답이 지연되고 있어요. 잠시 후 다시 시도해 주세요. (error: AI_TIMEOUT)",
  },
};
