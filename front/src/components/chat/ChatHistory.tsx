import type { ReactNode } from "react";
import { ChatBubble } from "@/components/ui/ChatBubble";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";

export type HistoryMessage = {
  id: string | number;
  role: "user" | "assistant";
  content: ReactNode;
};

type ChatHistoryProps = {
  title: string;
  messages: HistoryMessage[];
  onNewSession?: () => void;
  starting?: boolean;
};

// 완료된 상담의 읽기 전용 대화 기록
export function ChatHistory({ title, messages, onNewSession, starting = false }: ChatHistoryProps) {
  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-line p-4">
        <h2 className="font-bold">{title}</h2>
        <Chip>완료 · 읽기 전용</Chip>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
        {messages.map((message) => (
          <ChatBubble key={message.id} role={message.role}>
            {message.content}
          </ChatBubble>
        ))}

        {messages.length === 0 && (
          <p className="text-center text-sm text-muted">저장된 대화 기록이 없어요.</p>
        )}
      </div>

      <footer className="flex flex-col gap-3 border-t border-line p-4 sm:flex-row">
        <input
          disabled
          aria-label="완료된 상담 입력창"
          placeholder="추천이 끝난 상담이에요. 새 상담을 시작해 주세요."
          className="min-h-touch min-w-0 flex-1 rounded-control border border-line bg-surface px-4 text-sm placeholder:text-subtle"
        />

        <Button onClick={onNewSession} disabled={!onNewSession || starting}>
          {starting ? "새 상담 시작 중..." : "새 상담 시작"}
        </Button>
      </footer>
    </section>
  );
}
