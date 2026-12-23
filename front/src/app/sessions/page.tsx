"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { getAccessToken, getCurrentUser, setAccessToken, logout } from "@/lib/auth";

// 개발용 상담 목록
const sampleSessions = [
  {
    status: "진행 중",
    title: "2월 셋째 주 · 혼자 · 2박 3일",
    tags: "휴양 · 미식",
    result: "질문 4 / 6",
    date: "2026-12-18",
  },
  {
    status: "완료",
    title: "1월 둘째 주 · 친구 4명 · 2박 3일",
    tags: "휴양 · 액티비티",
    result: "양양군 선택",
    date: "2026-12-16",
  },
  {
    status: "선택 대기",
    title: "12월 마지막 주 · 가족 · 3박 4일",
    tags: "문화 · 미식",
    result: "추천 3곳",
    date: "2026-12-11",
  },
];

export default function SessionsPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const preview = process.env.NODE_ENV === "development";
  const sessions = preview ? sampleSessions : [];

  // 로그인 사용자 확인
  useEffect(() => {
    const token = getAccessToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    async function loadUser() {
      try {
        const response = await getCurrentUser(token!);

        if (response.status === 401) {
          setAccessToken(null);
          router.replace("/login");
          return;
        }

        if (!response.ok) throw new Error();

        const user = await response.json();
        setUsername(user.username);
      } catch {
        setMessage("사용자 정보를 불러오지 못했어요.");
      }
    }

    void loadUser();
  }, [router]);

  // 로그아웃 처리
  async function handleLogout() {
    setLoggingOut(true);

    try {
      await logout();
      router.replace("/login");
    } catch {
      setMessage("로그아웃에 실패했어요. 다시 시도해 주세요.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (!username) {
    return <main className="p-10 text-center">{message || "로그인 확인 중..."}</main>;
  }

  return (
    <main className="min-h-screen">
      <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-10">
        <Logo />
        <div className="flex items-center gap-4 text-sm">
          <span className="font-bold">{username} 님</span>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="cursor-pointer text-muted hover:text-primary hover:underline"
          >
            로그아웃
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-sm text-muted">CHAT LIST</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
              {username} 님,
              <br />
              어디로 떠나볼까요?
            </h1>
          </div>

          <Button disabled>새 상담 시작</Button>
        </div>

        <h2 className="mt-12 border-b border-line pb-4 font-bold">내 상담</h2>

        {preview && <p className="py-3 text-sm text-muted">개발용 예시 목록</p>}

        {sessions.map((session) => (
          <div
            key={session.date}
            className="grid items-center gap-3 border-b border-line py-5 sm:grid-cols-[90px_1fr_110px_100px]"
          >
            <div>
              <Chip
                variant={
                  session.status === "완료"
                    ? "primary"
                    : session.status === "진행 중"
                      ? "dark"
                      : "warning"
                }
              >
                {session.status}
              </Chip>
            </div>
            <div>
              <p className="font-bold">{session.title}</p>
              <p className="text-sm text-muted">{session.tags}</p>
            </div>
            <span className="text-sm text-muted">{session.result}</span>
            <span className="text-sm text-muted">{session.date}</span>
          </div>
        ))}

        <p className="mt-5 text-sm text-muted">
          상담 목록과 새 상담은 API 연동 후 사용할 수 있어요.
        </p>
        {message && (
          <p role="status" className="mt-4 text-danger">
            {message}
          </p>
        )}
      </section>
    </main>
  );
}
