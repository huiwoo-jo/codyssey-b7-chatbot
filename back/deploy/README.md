# 백엔드 CI/CD

WayMate 백엔드는 GitHub Actions에서 테스트한 `main` 커밋만 AWS EC2에 배포한다. PR에서는 테스트만 수행한다.

## 배포 대상

| 항목 | 값 |
| --- | --- |
| AWS 리전 | `ap-southeast-2` |
| EC2 인스턴스 | `i-0107b4f1d8d127d6a` |
| 공개 API | `https://codysseywaymate.duckdns.org` |
| AWS 배포 역할 | `WayMateGitHubMainDeploy` |
| 실행 서비스 | `waymate.service` |

`/etc/waymate.env`의 JWT 설정과 `/var/lib/waymate/waymate.db`의 SQLite 데이터는 코드 릴리스 밖에 둔다. Caddy가 HTTPS를 처리하고 FastAPI는 `127.0.0.1:8000`에서만 요청을 받는다.

## 실행 조건

- `main` 대상 PR에서 백엔드 또는 이 워크플로가 바뀌면 테스트를 수행한다. PR에서는 AWS 배포 권한을 요청하지 않는다.
- `main`의 `back/main.py`, `back/user/**`, `back/database/**`에 변경이 들어온 `push`에서 테스트 후 배포한다. `back/deploy/**`와 워크플로만 추가한 PR의 병합은 기존 서버 코드를 덮어쓰지 않는다.
- `workflow_dispatch`로 수동 실행할 수 있으나 배포 작업은 `main`에서만 실행된다.
- 동시에 여러 배포가 발생하면 작업을 겹치지 않게 처리하고, 실행 직전에 최신 `main`이 아닌 커밋은 건너뛴다.

`push` 트리거 자체는 직접 push와 PR 병합을 구별하지 않는다. 현재 GitHub의 `protect-main` 규칙은 기본 브랜치에 PR과 리뷰 1명 이상을 요구한다. 테스트 통과는 아직 필수 조건이 아니므로 저장소 관리자 또는 소유자가 `Backend CI and deploy / test` 검사를 필수로 추가하는 것이 좋다. 배포 작업은 병합 후에도 테스트가 실패하면 실행되지 않는다.

## 인증과 배포 절차

GitHub Actions는 OIDC로 AWS 역할의 임시 권한을 받는다. 영구 AWS 액세스 키를 GitHub Secret이나 저장소에 저장하지 않는다. 역할의 신뢰 정책은 `refs/heads/main`으로 제한한다. 역할 정책은 현재 EC2에 대한 `AWS-RunShellScript` 전송과 실행 결과 조회만 허용한다.

> **⚠️ AWS 콘솔 수동 반영 필요**: [`trust-policy.json`](iam/trust-policy.json)의 `sub` 조건을 저장소 slug 기준 표준 형식(`repo:huiwoo-jo/codyssey-b7-chatbot:ref:refs/heads/main`)으로 고쳤다. 이 레포 파일은 참고용 문서일 뿐이므로, 실제 AWS IAM 역할(`WayMateGitHubMainDeploy`)의 신뢰 정책도 AWS 콘솔/CLI에서 같은 값으로 **직접 갱신해야** 첫 배포 때 `AssumeRoleWithWebIdentity`가 성공한다. 레포 불변 ID로 제한하고 싶다면 `sub`에 끼워 넣지 말고 `token.actions.githubusercontent.com:repository_id`, `:repository_owner_id` 조건을 별도로 추가해야 한다.

1. [backend.yml](../../.github/workflows/backend.yml)의 `test` 작업이 개발 의존성을 설치하고 `pytest -q back`을 실행한다.
2. `deploy` 작업이 SSM Run Command로 [deploy.sh](deploy.sh)를 실행한다. 스크립트는 정확한 `main` 커밋 SHA의 공개 GitHub 소스 아카이브를 받는다.
3. 새 릴리스를 `/opt/waymate/releases/<SHA>`에 준비한 뒤 `/opt/waymate/current` 심볼릭 링크를 전환하고 서비스를 재시작한다.
4. 서버 내부의 `/api/health`가 실패하면 이전 릴리스로 링크를 되돌린다. GitHub Actions는 공개 HTTPS의 `/api/health`와 `/docs`도 검사한다.

기존 수동 배포는 첫 자동 배포의 복구 대상으로 유지한다. 배포가 기존 SQLite 파일이나 HTTPS 설정을 교체하지는 않는다.

## 현재 상태와 제한

이 워크플로를 작성한 시점의 원격 `main`에는 `back/.gitkeep`만 있다. 백엔드 기능 PR을 `main`에 병합한 뒤 자동 배포가 시작된다. 현재 운영 서버는 `back/db-schema`의 수동 배포본이다.

소스 아카이브는 공개 GitHub 저장소에서 받는다. 저장소를 비공개로 변경하면 인증된 아티팩트 전달 방식으로 교체해야 한다. 현재 앱의 `Base.metadata.create_all()`은 새 테이블만 생성하므로 기존 DB 구조 변경에는 별도 마이그레이션이 필요하다. EC2를 중지 후 시작하면 공개 IP가 바뀔 수 있어 DuckDNS 주소 갱신이 필요하다.
