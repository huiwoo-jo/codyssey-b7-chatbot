"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { authRequest } from "@/lib/auth";

export default function SignupPage() {
  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const username = String(data.get("username") ?? "")
      .trim()
      .normalize("NFC");
    const password = String(data.get("password") ?? "");
    const confirmPassword = String(data.get("confirmPassword") ?? "");

    const nextErrors = {
      username: /^[\p{L}\p{N}_]{2,20}$/u.test(username)
        ? undefined
        : "아이디는 문자, 숫자, 밑줄을 사용해 2~20자로 입력해 주세요.",
      password:
        password.length >= 8 && password.length <= 128
          ? undefined
          : "비밀번호는 8~128자로 입력해 주세요.",
      confirmPassword:
        confirmPassword && password === confirmPassword
          ? undefined
          : "비밀번호가 일치하지 않습니다.",
    };

    setErrors(nextErrors);
    setMessage("");

    if (nextErrors.username || nextErrors.password || nextErrors.confirmPassword) return;

    setSubmitting(true);

    try {
      const response = await authRequest("signup", username, password);

      if (response.status === 409) {
        setErrors({ username: "이미 사용 중인 아이디예요." });
      } else if (response.ok) {
        setMessage("회원가입이 완료됐어요. 로그인해 주세요.");
        form.reset();
      } else {
        setMessage("회원가입에 실패했어요. 입력값을 확인해 주세요.");
      }
    } catch {
      setMessage("서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="회원가입"
      subtitle="SIGN UP"
      slogan={"친구와 가는 여행도\n혼자 가는 여행도\n한 번의 대화로"}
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
          autoComplete="new-password"
          placeholder="8자 이상"
          error={errors.password}
        />

        <Input
          label="비밀번호 확인"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="한 번 더 입력해 주세요"
          error={errors.confirmPassword}
        />

        <Button type="submit" fullWidth disabled={submitting}>
          {submitting ? "가입 중..." : "회원가입"}
        </Button>

        {message && (
          <p role="status" className="text-sm text-muted">
            {message}
          </p>
        )}
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        이미 계정이 있나요?{" "}
        <Link href="/login" className="font-bold text-primary">
          로그인
        </Link>
      </p>
    </AuthLayout>
  );
}
