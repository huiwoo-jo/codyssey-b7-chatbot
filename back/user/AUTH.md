# WayMate 인증 API와 과제 요구사항 점검

이 문서는 `back/user` 브랜치의 **현재 구현**을 설명한다. 근거는 「B7-1. 웹 기반 AI 챗봇 서비스 개발 프로젝트」의 최종 결과물·기능 요구사항·제약 사항(2~4쪽)이다. 과제는 회원가입·로그인, 로그인 여부에 따른 접근 제어, 로그인 사용자만 챗봇 사용, API 명세와 환경 변수 문서를 요구한다.

## 구현된 흐름

```text
회원가입(닉네임·비밀번호) → 로그인(JWT 응답 JSON)
→ Authorization: Bearer <access_token> → 인증된 API 요청
→ 로그아웃(DB 세션 폐기) → 같은 토큰으로 재요청 시 401
```

닉네임은 이메일 주소가 아닌 로그인 ID이며 사용자에게 표시할 이름이다. JWT의 `sub`에는 바뀔 수 있는 닉네임 대신 내부 `users.id`를 넣는다. 비밀번호는 Argon2 해시로 저장하고 원문은 응답에 포함하지 않는다. JWT 서명·만료와 DB의 `auth_sessions.jti`를 함께 확인하므로 로그아웃한 토큰은 남은 만료 시간과 관계없이 거부한다.

## API 계약

| 기능 | 요청 | 성공 | 주요 실패 |
| --- | --- | --- | --- |
| 회원가입 | `POST /api/auth/signup` JSON `{ "username": "minji", "password": "sample-pass-123" }` | `201` `{ "id": 1, "username": "minji" }` | 닉네임 중복 `409 USERNAME_TAKEN`, 입력 오류 `422 VALIDATION_ERROR` |
| 로그인 | `POST /api/auth/login` 같은 JSON 형식 | `200` `{ "access_token": "<JWT>", "token_type": "bearer" }` | 계정 또는 비밀번호 오류 `401 INVALID_CREDENTIALS` |
| 현재 사용자 | `GET /api/users/me` + Bearer 헤더 | `200` `{ "id": 1, "username": "minji" }` | 토큰 없음·변조·만료·로그아웃 `401 INVALID_TOKEN` |
| 로그아웃 | `POST /api/auth/logout` + Bearer 헤더 | `204` 응답 본문 없음 | 유효하지 않은 토큰 `401 INVALID_TOKEN` |

오류 응답의 공통 형태는 `{ "code": "...", "message": "..." }`다. 회원가입 닉네임은 공백 제거·NFC 정규화 후 2~20자 문자·숫자·밑줄만 허용하며, 대소문자만 다른 닉네임은 중복으로 처리한다. 비밀번호는 회원가입 시 8~128자여야 한다. 프론트의 비밀번호 확인 입력은 프론트에서 비교하고 서버에는 `username`, `password`만 보낸다.

프론트는 로그인 응답의 `access_token`을 이후 인증 요청의 `Authorization: Bearer <access_token>` 헤더에 넣는다. `401 INVALID_TOKEN`을 받으면 로그인 화면으로 이동시키는 흐름은 프론트와 연결해야 한다. 브라우저에서 토큰을 어디에 보관할지는 아직 팀과 결정하지 않았다.

## 실행·검증

저장소 루트에서 `back/user/requirements.txt`를 설치한다. 로컬 시연에서는 `back/user/.env.example`을 복사해 `back/user/.env`를 만들고 아래 **환경 변수 이름**을 채운다. 실제 비밀 값은 저장소·발표 자료에 넣지 않는다.

| 변수 | 역할 |
| --- | --- |
| `DATABASE_URL` | DB 연결 주소. 로컬 SQLite 예: `sqlite+pysqlite:///./back/user/dev.db` |
| `JWT_SECRET_KEY` | 32자 이상의 JWT 서명 비밀 값 |
| `ACCESS_TOKEN_MINUTES` | 토큰 유효 시간(분), 미설정 시 60 |
| `FRONTEND_ORIGIN` | 브라우저 요청을 허용할 프론트 주소, 미설정 시 `http://localhost:3000` |

```bash
python -m pip install -r back/user/requirements-dev.txt
python -m pytest -q back/user/tests
python -m uvicorn back.main:app --reload
```

서버 실행 후 `http://127.0.0.1:8000/docs`의 Swagger UI에서 회원가입·로그인을 실행할 수 있다. 로그인 응답의 토큰을 **Authorize**에 입력한 뒤 현재 사용자 조회·로그아웃·기존 토큰 재조회 순서로 확인한다. `/openapi.json`은 프론트가 요청·응답 타입을 맞출 때 참고할 수 있다. `/docs` 자체가 프론트 앱의 API 주소는 아니다.

현재 자동 테스트는 회원가입, 로그인, 토큰 검증, 로그아웃, CORS를 임시 SQLite에서 검사한다. 실제 MySQL 연결, 프론트 화면 연동, 외부 배포는 검증하지 않았다.

## 과제 요구사항과 남은 작업

| 과제 요구 | 현재 상태 |
| --- | --- |
| 회원가입·로그인 | 구현 및 자동 테스트 완료. |
| 인증 상태에 따른 접근 제어 | `/api/users/me`, `/api/auth/logout`에 적용. **챗봇 라우터는 아직 없으므로** 질문·추천 API에도 `get_current_user` 또는 `require_auth`를 적용해야 함. 프론트 화면 숨김만으로는 서버 접근 제어를 대신할 수 없음. |
| AI API 키 노출 방지 | 챗봇 API가 서버에서 AI를 호출하도록 구현해야 함. 현재 인증 코드에 AI API 호출은 없음. |
| API 명세·환경 변수 | 이 문서와 `.env.example`에 인증 영역을 기록. 팀 규칙상 최종 API 계약은 루트 README에도 반영해야 함. |
| 외부 접속 가능한 URL | 배포 후 제공해야 함. 로컬 `/docs` 주소만으로는 과제의 외부 접근성 조건을 충족하지 않음. |

## 발표할 때 설명할 내용

1. **로그인이 필요한 이유:** 대화 로그를 `users.id`에 연결해 본인의 상담만 조회하고, 비로그인 사용자의 챗봇 요청을 서버에서 거부하기 위해서다.
2. **인증 과정:** 닉네임·비밀번호를 확인한 뒤 JWT를 발급한다. 보호된 요청마다 JWT 서명·만료와 DB 세션의 폐기 여부를 확인한다.
3. **즉시 로그아웃:** 토큰은 만료 전이라도 해당 `jti`의 DB 세션을 폐기하면 곧바로 `401`이 된다. 다른 로그인 세션의 토큰은 유지된다.
4. **현재 범위:** 인증 API는 동작하지만 챗봇 API의 로그인 제한, 대화 로그 저장, AI 응답, 배포는 서비스 통합 단계에서 확인해야 한다.
