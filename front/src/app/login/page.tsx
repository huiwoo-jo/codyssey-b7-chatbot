"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { authRequest, getCurrentUser, setAccessToken } from "@/lib/auth";

export default function LoginPage() {
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const username = String(data.get("username") ?? "").trim();
    const password = String(data.get("password") ?? "");

    const nextErrors = {
      username: username ? undefined : "아이디를 입력해 주세요.",
      password: password ? undefined : "비밀번호를 입력해 주세요.",
    };

    setErrors(nextErrors);
    setMessage("");

    if (nextErrors.username || nextErrors.password) return;

    setSubmitting(true);

    try {
      const response = await authRequest("login", username, password);

      if (response.status === 401) {
        setErrors({ password: "아이디 또는 비밀번호가 올바르지 않습니다." });
        return;
      }

      if (!response.ok) {
        setMessage("로그인에 실패했어요. 입력값을 확인해 주세요.");
        return;
      }

      const { access_token } = await response.json();

      if (typeof access_token !== "string") {
        throw new Error("인증 토큰 오류");
      }

      const userResponse = await getCurrentUser(access_token);

      if (!userResponse.ok) {
        setMessage("사용자 인증에 실패했어요.");
        return;
      }

      const user = await userResponse.json();

      setAccessToken(access_token);
      setMessage(`${user.username}님, 로그인 인증에 성공했어요.`);
      form.reset();
    } catch {
      setMessage("로그인 요청을 완료하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="로그인"
      subtitle="SIGN IN"
      slogan={"질문에 답하면\n이미지 카드로\n정리해 드려요"}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <Input
          label="아이디"
          name="username"
          autoComplete="username"
          placeholder="아이디를 입력해 주세요"
          error={errors.username}
        />

        <Input
          label="비밀번호"
          name="password"
          type="password"
          autoComplete="current-password"
          error={errors.password}
        />

        <Button type="submit" fullWidth disabled={submitting}>
          {submitting ? "로그인 중..." : "로그인"}
        </Button>

        {message && (
          <p role="status" className="text-sm text-muted">
            {message}
          </p>
        )}
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        계정이 없나요?{" "}
        <Link href="/signup" className="font-bold text-primary">
          회원가입
        </Link>
      </p>
    </AuthLayout>
  );
}
