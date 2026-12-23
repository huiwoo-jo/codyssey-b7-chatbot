"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken } from "@/lib/auth";

/** 루트 진입점: 로그인 상태면 상담 목록으로, 아니면 로그인 화면으로 보낸다. */
export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace(getAccessToken() ? "/sessions" : "/login");
  }, [router]);

  return null;
}
