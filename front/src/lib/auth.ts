const ACCESS_TOKEN_KEY = "waymate_access_token";

// sessionStorage: 새로고침에도 유지되고 탭을 닫으면 사라진다. localStorage보다 노출 기간이 짧다.
export function setAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  }
}

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function authRequest(action: "signup" | "login", username: string, password: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) throw new Error("API 주소가 설정되지 않았습니다.");

  return fetch(`${baseUrl}/api/auth/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
    signal: AbortSignal.timeout(10000),
  });
}

export function getCurrentUser(token: string) {
  return fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10000),
  });
}

// 로그아웃 및 인증 토큰 제거
export async function logout() {
  const token = getAccessToken();
  if (!token) return;

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/logout`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok && response.status !== 401) {
    throw new Error("로그아웃에 실패했어요.");
  }

  setAccessToken(null);
}
