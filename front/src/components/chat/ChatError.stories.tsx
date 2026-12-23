import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ChatError, SaveFailureBanner, getErrorMessage } from "./ChatError";

const meta = {
  title: "Chat/ErrorStates",
  component: ChatError,
  args: { code: "AI_TIMEOUT" },
} satisfies Meta<typeof ChatError>;

export default meta;

type Story = StoryObj<typeof meta>;

// AI 오류 3종은 다시 시도 버튼까지 함께 확인한다
function RetryPreview({ code }: { code: string }) {
  const [retrying, setRetrying] = useState(false);

  return (
    <ChatError
      code={code}
      requestId="req_example"
      onRetry={() => setRetrying(true)}
      retrying={retrying}
    />
  );
}

export const Timeout: Story = {
  render: () => <RetryPreview code="AI_TIMEOUT" />,
};

export const AiError: Story = {
  render: () => <RetryPreview code="AI_ERROR" />,
};

export const CardError: Story = {
  render: () => <RetryPreview code="CARD_FORMAT_ERROR" />,
};

export const LoginRequired: Story = {
  args: { code: "UNAUTHORIZED" },
};

export const SaveFailure: Story = {
  render: () => <SaveFailureBanner />,
};

export const InputValidation: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Input label="직접 입력" error={getErrorMessage("EMPTY_MESSAGE")} />
      <Input label="인원" defaultValue="0" error={getErrorMessage("INVALID_ANSWER")} />
      <Button disabled>다음</Button>
    </div>
  ),
};
