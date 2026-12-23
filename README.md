# codyssey-b7-chatbot

Codyssey 도구과정 텀프로젝트 B7-1, 웹 기반 AI 챗봇 서비스 개발. front와 back을 한 레포에서 관리한다.

## 프로젝트 개요

로그인한 사용자가 대화로 조건을 입력하면 AI가 여행지를 추천해 주는 챗봇 웹 서비스. 서비스명은 가칭 "어디가지?"이다.

## 구조

```
.
├── front/     Next.js 15 · React 19 · TypeScript · Tailwind CSS v4
├── back/      백엔드 (담당이 구성)
├── .claude/   AI 사용 규정
└── .github/   PR 템플릿
```

## 프론트엔드

스택: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, OxLint, Oxfmt, Storybook, pnpm.

```bash
cd front
pnpm install
cp .env.example .env.local
pnpm dev            # http://localhost:3000
```

| 명령 | 설명 |
| --- | --- |
| `pnpm dev` | 개발 서버 |
| `pnpm build` | 프로덕션 빌드 |
| `pnpm lint` | OxLint |
| `pnpm format` | Oxfmt로 포맷 |
| `pnpm type-check` | 타입 검사 |
| `pnpm storybook` | Storybook (http://localhost:6006) |

## 백엔드

`back/`은 비어 있다. 구성과 실행 방법은 백엔드 담당이 이 README에 추가한다.

## 협업 규칙

브랜치, 커밋 메시지, PR 규칙은 [.claude/rules/03-git.md](.claude/rules/03-git.md), AI 사용 규정은 [.claude/rules/05-ai-usage.md](.claude/rules/05-ai-usage.md)를 따른다. PR은 `.github/pull_request_template.md`로 작성한다.

## 과제 제출용 문서 (작성 예정)

아래 항목은 개발을 진행하면서 채운다.

- 아키텍처
- API 명세
- DB 구조 / ERD
- 배포 방법과 환경 변수
- 팀 역할과 개인별 작업 요약
- 민감 정보 관리 방식 (`.env`, `.gitignore`, `.env.example`)
- DB 확인 방법

<!-- smoke-test-2: 토큰 재등록 후 Claude 리뷰 재확인, 머지 안 함 -->
