import Link from "next/link";
import { ChatBubble } from "@/components/ui/ChatBubble";
import { Button } from "@/components/ui/Button";
import { Banner } from "@/components/ui/Banner";

const errorMessages: Record<string, string> = {
  AI_TIMEOUT: "응답이 지연되고 있어요. 잠시 후 다시 시도해 주세요.",
  AI_ERROR: "추천을 만들지 못했어요. 다시 시도해 주세요.",
  CARD_FORMAT_ERROR: "추천 정보를 불러오지 못했어요. 다시 시도해 주세요.",
  UNAUTHORIZED: "로그인이 필요해요.",
  INVALID_TOKEN: "로그인이 필요해요.",
  EMPTY_MESSAGE: "답을 입력해 주세요.",
  MESSAGE_TOO_LONG: "1000자 이내로 입력해 주세요.",
  INVALID_ANSWER: "올바른 값을 입력해 주세요.",
  SLOTS_INCOMPLETE: "필수 조건을 모두 입력해 주세요.",
  SESSION_NOT_FOUND: "상담을 찾을 수 없어요.",
  SESSION_COMPLETED: "이미 완료된 상담이에요.",
  INVALID_REGION: "추천된 지역 중에서 선택해 주세요.",
  NOT_RECOMMENDED: "추천 결과가 아직 준비되지 않았어요.",
};

// 오류 코드에 맞는 안내 문구
export function getErrorMessage(code: string) {
  return Object.hasOwn(errorMessages, code)
    ? errorMessages[code]
    : "오류가 발생했어요. 잠시 후 다시 시도해 주세요.";
}

type ChatErrorProps = {
  code: string;
  requestId?: string;
  onRetry?: () => void;
  retrying?: boolean;
};

// 채팅 오류 및 다시 시도
export function ChatError({ code, requestId, onRetry, retrying = false }: ChatErrorProps) {
  const canRetry = ["AI_TIMEOUT", "AI_ERROR", "CARD_FORMAT_ERROR"].includes(code);

  if (code === "UNAUTHORIZED" || code === "INVALID_TOKEN") {
    return (
      <div role="alert" className="rounded-card border border-line p-6 text-center">
        <p className="font-bold">로그인이 필요해요</p>
        <p className="my-3 text-sm text-muted">상담은 로그인한 뒤 사용할 수 있어요.</p>
        <div className="flex justify-center gap-4">
          <Link href="/login" className="rounded-control bg-primary px-5 py-3 font-bold text-white">
            로그인
          </Link>
          <Link href="/signup" className="rounded-control bg-surface px-5 py-3 font-bold">
            회원가입
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ChatBubble role="error">
      <div role="alert">
        <p>{getErrorMessage(code)}</p>
        <p className="text-xs">({code})</p>
        {requestId && <p className="mt-2 text-xs">문의 번호 {requestId}</p>}
      </div>

      {canRetry && onRetry && (
        <Button variant="secondary" onClick={onRetry} disabled={retrying} className="mt-3">
          {retrying ? "다시 시도 중..." : "다시 시도"}
        </Button>
      )}
    </ChatBubble>
  );
}

// 추천은 성공했지만 대화 기록 저장에 실패한 경우
export function SaveFailureBanner() {
  return (
    <Banner tone="notice">
      추천은 만들었지만 대화 기록 저장에 실패했어요. 이 추천은 목록에 남지 않을 수 있어요.
    </Banner>
  );
}
