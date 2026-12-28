import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChatHistory } from "./ChatHistory";

const meta = {
  title: "Chat/History",
  component: ChatHistory,
  decorators: [
    (Story) => (
      <div className="mx-auto flex min-h-[540px] max-w-4xl flex-col border border-line">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatHistory>;

export default meta;

type Story = StoryObj<typeof meta>;

function CompletedPreview() {
  const [starting, setStarting] = useState(false);

  return (
    <ChatHistory
      title="1월 둘째 주 · 친구 4명 · 2박 3일"
      messages={[
        { id: 1, role: "assistant", content: "언제 떠나시나요?" },
        { id: 2, role: "user", content: "1월 둘째 주요." },
        { id: 3, role: "assistant", content: "몇 명이 가시나요?" },
        { id: 4, role: "user", content: "4명이요." },
        { id: 5, role: "user", content: "양양군 선택" },
        { id: 6, role: "assistant", content: "양양군으로 정했어요. 즐거운 여행 되세요!" },
      ]}
      onNewSession={() => setStarting(true)}
      starting={starting}
    />
  );
}

export const Completed: Story = {
  args: { title: "완료된 상담", messages: [] },
  render: () => <CompletedPreview />,
};

export const Empty: Story = {
  args: { title: "대화 기록", messages: [] },
};
