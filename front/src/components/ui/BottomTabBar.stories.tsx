import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BottomTabBar } from "./BottomTabBar";

const items = [
  { key: "home", label: "홈", icon: "⌂" },
  { key: "chat", label: "채팅", icon: "✎" },
  { key: "history", label: "기록", icon: "☰" },
  { key: "me", label: "내 정보", icon: "○" },
];

const meta = {
  title: "UI/BottomTabBar",
  component: BottomTabBar,
  args: { items, activeKey: "home" },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BottomTabBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {};
export const Chat: Story = { args: { activeKey: "chat" } };
