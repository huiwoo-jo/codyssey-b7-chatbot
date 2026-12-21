# WayMate DB 구조 초안

이 문서는 팀이 API와 데이터 저장 방식을 맞추기 위한 스키마 초안이다. 아래 테이블은 SQLAlchemy 모델로 정의되어 앱 시작 시 생성된다. 상담·추천 API와 점수 계산은 아직 구현되지 않았다.

## 저장 원칙

- 모든 상담은 `user_id`에 속한다. 목록·상세 조회에서는 로그인한 사용자의 상담만 반환한다.
- 새 상담을 만들 때 이전 상담의 답변이나 취향을 복사하지 않는다. 추천 입력은 **해당 상담의 답변만** 사용한다.
- 질문과 답변, 추천 카드, 최종 선택을 저장해 완료된 상담을 채팅 형태로 다시 볼 수 있게 한다.
- 고정 질문은 서버에서 관리한다. 질문 문구가 바뀌어도 지난 상담을 읽을 수 있도록 질문 코드와 질문 목록 버전을 저장한다.
- 시간은 UTC로 저장한다. 비밀번호 원문, JWT, AI API 키는 대화·운영 로그에 저장하지 않는다.

## 관계

```mermaid
erDiagram
    users ||--o{ auth_sessions : "로그인"
    users ||--o{ chat_sessions : "상담 소유"
    chat_sessions ||--o{ chat_answers : "조건·취향"
    chat_sessions ||--o{ chat_messages : "대화 로그"
    chat_sessions ||--o{ candidate_scores : "후보 점수"
    regions ||--o{ region_tags : "분류"
    regions ||--o{ candidate_scores : "평가 대상"
    chat_sessions ||--o{ recommendations : "표시할 카드"
    regions ||--o{ recommendations : "추천 지역"
    chat_sessions ||--o| chat_selections : "최종 선택"
    recommendations ||--o| chat_selections : "선택된 카드"
    users |o--o{ error_logs : "오류 사용자"
    chat_sessions |o--o{ error_logs : "오류 상담"
```

## 테이블

| 테이블 | 핵심 컬럼 | 용도와 제약 |
| --- | --- | --- |
| `users` | `id` PK, `username`, `username_key` UNIQUE, `password_hash`, `created_at` | 기존 구현. 닉네임은 AI가 사용자를 부를 때도 사용할 수 있다. |
| `auth_sessions` | `jti` PK, `user_id` FK, `expires_at`, `revoked_at` | 기존 구현. 로그아웃 시 `revoked_at`을 기록해 JWT를 즉시 거부한다. |
| `chat_sessions` | `id` PK, `user_id` FK, `status`, `question_set_version`, `current_question_index`, `title`, `created_at`, `updated_at`, `completed_at` | 새 상담의 독립된 경계. 상태는 `collecting` → `recommending` → `awaiting_selection` → `completed`를 기본으로 한다. AI 실패 시 마지막 답을 보존하고 재시도할 수 있어야 한다. |
| `chat_answers` | `id` PK, `chat_session_id` FK, `question_code`, `answer_json`, `created_at`, `updated_at` | 점수 계산에 쓸 구조화된 답. `(chat_session_id, question_code)` UNIQUE. 인원별 취향도 **이 상담** 안에만 둔다. |
| `chat_messages` | `id` PK, `chat_session_id` FK, `sequence`, `role`, `message_type`, `content`, `payload_json`, `created_at` | 채팅 재생용 로그. 질문·답·안내·카드·최종 카드를 순서대로 기록한다. `(chat_session_id, sequence)` UNIQUE. 카드의 당시 표시 값은 `payload_json`에 스냅샷으로 보존한다. |
| `regions` | `id` PK, `region_code` UNIQUE, `name`, `province`, `level`, `parent_id` FK NULL, `image_url`, `is_active` | 허용된 국내 추천 지역 목록. 시·군·구를 기본 단위로 두고, 서울의 세부 단위는 팀 결정 후 입력한다. AI가 목록 밖의 지역을 만들지 못하게 `region_id`로 검증한다. |
| `region_tags` | `region_id` FK, `tag_code`, `weight` | 휴양·미식 등 규칙 점수에 쓰는 지역 특성. `(region_id, tag_code)` PK. 점수 공식 자체는 코드에서 관리한다. |
| `candidate_scores` | `id` PK, `chat_session_id` FK, `region_id` FK, `attempt_no`, `score`, `matched_json`, `unmet_json`, `scored_at` | 평가한 후보와 근거를 기록한다. `(chat_session_id, attempt_no, region_id)` UNIQUE. 기준점과 후보 개수를 바꾸어도 실제 점수 분포를 비교할 수 있다. |
| `recommendations` | `id` PK, `chat_session_id` FK, `region_id` FK, `display_rank`, `score`, `is_fallback`, `image_url`, `unmet_json`, `reason`, `taste_note`, `created_at` | 사용자에게 보여 준 카드. `(chat_session_id, display_rank)`와 `(chat_session_id, region_id)` UNIQUE. 기준 미달 후보를 채웠다면 `is_fallback=true`와 불충족 조건을 저장한다. |
| `chat_selections` | `chat_session_id` PK/FK, `recommendation_id` FK, `final_card_json`, `selected_at` | 상담당 최종 선택 최대 1개. 복합 외래 키가 같은 상담의 추천 카드만 선택하도록 검증한다. 선택 후 상담은 `completed`가 되며 변경을 막는다. |
| `error_logs` | `id` PK, `request_id`, `user_id` FK NULL, `chat_session_id` FK NULL, `code`, `stage`, `detail`, `created_at` | AI·DB·입력 오류를 문의 번호로 찾는다. 상세 내용은 비밀 값과 개인 정보를 제거한 뒤 기록한다. 요청 수신·처리 시간 등 일반 운영 로그는 서버의 구조화 로그로 남긴다. |

## 추천 카드 이미지

- AI가 만든 **이미지 파일 자체**는 DB의 BLOB 대신 정적 파일 저장소나 객체 저장소에 보관하고, DB에는 접근 가능한 이미지 주소를 저장한다.
- 지역별 이미지를 미리 생성해 재사용하면 `regions.image_url`을 사용한다. 추천이 확정될 때 그 값을 `recommendations.image_url`에 복사해 당시 카드를 보존한다. 상담별로 새 이미지를 생성하면 생성된 이미지 주소를 추천 행에 저장한다.
- `chat_messages.payload_json`과 `chat_selections.final_card_json`의 카드 스냅샷에도 해당 이미지 주소를 포함한다. 임시로 발급된 만료형 URL은 저장하지 않는다.
- 이미지를 실시간 생성할지는 추천 응답 시간과 비용을 측정한 뒤 결정한다. 초기 버전에서는 지역별 이미지를 미리 생성해 재사용할 수 있다.

## 저장 흐름과 무결성

1. 새 상담을 만들 때 `chat_sessions` 한 행만 만들고 이전 `chat_answers`는 참조하지 않는다.
2. 사용자가 답하면 `chat_answers`와 `chat_messages`를 같은 DB 트랜잭션으로 저장한다.
3. 마지막 답을 저장한 뒤 후보 점수를 계산한다. AI 호출이 실패해도 답은 남겨 재시도할 수 있게 한다.
4. 추천이 성공하면 `recommendations`와 카드 메시지를 같은 트랜잭션으로 저장한다. 기준점 이상이 부족하면 상위 후보로 채우되 `is_fallback`과 `unmet_json`을 함께 반환해 화면에 조건 미달을 표시한다.
5. 카드 선택 시 해당 상담에 속한 추천인지 확인하고 `chat_selections`와 완료 상태·최종 카드 메시지를 같은 트랜잭션으로 저장한다.
6. 조회·수정 API는 `chat_sessions.user_id`가 인증된 사용자와 같은지 확인한다. DB에는 FK·UNIQUE 제약을 둔다.

## 구현 전 결정할 항목

- 운영 DB: 현재 코드는 SQLAlchemy의 `DATABASE_URL`을 사용하며, 문서에는 SQLite, 이전 논의에는 MySQL이 있다. 배포 플랫폼과 함께 최종 DB를 정해야 한다.
- 지역 단위: 서울을 구 또는 동 중 어느 수준까지 나눌지, 지역 코드와 이미지 데이터 출처.
- 점수 공식과 기준점, 후보 수, 최종 카드 수(최소 3개), 동점 처리 방식. 테이블은 가변 개수를 지원한다.
- 질문 코드·버전과 `answer_json`의 정확한 형태, 다인원 취향 표현.
- 대화·오류 로그 보관 기간. 상담 삭제 기능을 넣는 경우 연관 기록 삭제 정책.

`Base.metadata.create_all()`은 없는 테이블만 만든다. 이미 생성한 테이블의 컬럼·제약 변경에는 별도 마이그레이션이 필요하다.

## 요구사항 대응 및 구현 상태

과제 원문은 사용자 식별·생성 시각·질문·AI 응답을 저장하고 사용자별로 조회할 수 있어야 한다고 명시한다. 또한 같은 사용자 또는 세션의 직전 Q/A 등 최소한의 문맥 유지 전략과 DB 확인 방법을 요구한다. 이 문서의 테이블은 그 저장 기반이며, API 구현 완료를 뜻하지 않는다.

| 요구사항 | 스키마에서 맡는 부분 | 현재 상태 |
| --- | --- | --- |
| 사용자 기준 대화 로그 | `chat_sessions.user_id` → `chat_messages`의 순서·역할·시각·내용 | 테이블 모델만 있음. 질문·AI 응답 저장 API와 사용자별 조회 API는 아직 없음. |
| 상담 안의 문맥 유지 | 같은 `chat_session_id`의 `chat_answers`와 `chat_messages`를 AI 요청에 사용 | 조회 범위와 프롬프트 구성 코드는 아직 없음. 새 상담에는 이전 상담을 넘기지 않음. |
| AI 실패·타임아웃 추적 | `error_logs.request_id`, `code`, `stage` | 테이블 모델만 있음. 요청 수신, AI 호출·응답, DB 저장 성공·실패의 서버 로그 및 타임아웃 처리는 아직 없음. |
| DB 조회 검증 | 아래의 사용자별 로그 조회 SQL | 테이블 생성과 SQL 형식은 확인됨. 실제 대화 로그 데이터는 챗봇 API 구현 후 확인 가능. |
| 실행·배포 | `DATABASE_URL`로 DB 연결, 로컬 테스트는 SQLite | SQLite는 과제의 권장 DB이며 필수 지정은 아님. 운영 DB가 정해지면 연결·조회 방법을 문서화해야 함. |

과제는 **웹의 텍스트 질문 → FastAPI의 AI API 호출 → 응답 표시 → 대화 로그 저장**을 요구한다. 현재 기획의 고정 질문 6개와 마지막 한 번의 AI 추천 호출이 이 요구를 충족하는지는 팀·운영진 확인이 필요하다. 이 파이프라인은 아직 구현 완료 상태가 아니다.

## DB 확인 예시

`check_logs.sql`은 `user_id = 1`인 예시 계정의 메시지를 시간·순서대로 조회한다. 실행 전 조회할 계정 ID로 값을 바꾼다. `role='user'` 행은 사용자의 답변, `role='assistant'` 행은 질문·AI 응답·추천 카드이며 카드의 구조화된 내용은 `payload_json`에 있다. SQL 직접 조회는 운영자용 확인 방법이고, 웹의 사용자별 조회에는 인증과 `chat_sessions.user_id` 확인이 필요하다.

```bash
sqlite3 back/user/dev.db < back/database/check_logs.sql
```

이 명령은 로컬 SQLite 예시다. 운영 DB가 MySQL 등으로 결정되면 연결 명령을 바꾸되 SQL의 조회 컬럼은 유지할 수 있다.

## 데이터 경계와 저장 정책

`users → chat_sessions → chat_messages` 관계로 메시지의 소유 사용자, 생성 시각, 순서를 추적한다. `chat_answers`는 점수 계산에 필요한 구조화된 답변을 보관하고, `chat_messages`는 질문과 답변을 채팅 화면에 다시 표시할 수 있도록 보관한다.

AI 요청의 문맥은 현재 `chat_session_id`에 속한 답변과 메시지로 구성한다. 새 상담은 같은 사용자의 이전 상담을 참조하지 않는다. 이에 따라 상담 내부의 문맥은 유지하면서 상담 간 취향 데이터는 분리된다. 문맥 조회와 AI 요청 코드는 아직 구현되지 않았다.

AI 호출에 실패하면 마지막 사용자 답변을 유지해 재시도를 허용하고, 요청 번호와 실패 원인을 기록하도록 설계했다. 성공한 추천 결과와 카드 메시지는 함께 저장한다. 서버 로그 이벤트와 타임아웃 응답은 후속 구현 대상이다.

이미지 파일은 별도 저장소에 보관하고 DB에는 지속되는 이미지 참조를 저장한다. 과거 카드가 같은 이미지를 표시하려면 기존 파일을 덮어쓰지 않는 파일 이름이나 객체 키가 필요하다.
