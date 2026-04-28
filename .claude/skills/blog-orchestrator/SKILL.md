---
name: blog-orchestrator
description: "SEO 블로그 Next.js 웹 애플리케이션을 빌드하는 오케스트레이터. 6명의 전문 에이전트(architect, db-engineer, frontend-engineer, seo-specialist, typography-engineer, qa-reviewer)를 조율하여 프로덕션 수준의 블로그를 구축한다. 블로그 구축, 블로그 개발, 블로그 페이지 구현, Next.js 블로그, 포스트 페이지, 카테고리 페이지, SEO 설정 시 이 스킬을 사용할 것. 후속 작업: 블로그 수정, 부분 재실행, 업데이트, 보완, 다시 빌드, 이전 결과 개선, 특정 에이전트만 재실행 요청 시에도 반드시 이 스킬을 사용."
---

# Blog Orchestrator

6명의 전문 에이전트를 조율하여 SEO 최적화된 Next.js 15 블로그 웹 애플리케이션을 구축하는 통합 스킬.

## 실행 모드: 하이브리드

| Phase | 모드 | 이유 |
|-------|------|------|
| Phase 2 (Architecture) | 서브 에이전트 | architect 단독 작업, 팀 통신 불필요 |
| Phase 3 (Database) | 서브 에이전트 | db-engineer 단독, architect 결과만 입력 |
| Phase 4 (Parallel Build) | 에이전트 팀 | frontend + seo + typography 3명이 실시간 조율 필요 |
| Phase 5 (QA Review) | 서브 에이전트 | qa-reviewer 독립 검증, 객관성 보장 |

## 에이전트 구성

| 에이전트 | 타입 | Phase | 역할 | 스킬 |
|---------|------|-------|------|------|
| architect | architect | 2 | Clean Architecture 설계 | clean-architecture-nextjs, cloudflare-pages-nextjs |
| db-engineer | db-engineer | 3 | Drizzle 스키마 + 쿼리 | drizzle-supabase-setup |
| frontend-engineer | frontend-engineer | 4 | 페이지 + 컴포넌트 | minimal-ui-components, nextjs-isr-revalidation, lighthouse-optimization, dark-mode-restraint |
| seo-specialist | seo-specialist | 4 | 메타데이터 + JSON-LD | seo-schema-builders, trust-signals-blog |
| typography-engineer | typography-engineer | 4 | 타이포그래피 + prose | editorial-typography, dark-mode-restraint |
| qa-reviewer | qa-reviewer | 5 | 품질 검증 | lighthouse-optimization, trust-signals-blog |

## 워크플로우

### Phase 0: 컨텍스트 확인

기존 산출물 존재 여부를 확인하여 실행 모드를 결정한다:

1. `_workspace/` 디렉토리 존재 여부 확인
2. 실행 모드 결정:
   - **`_workspace/` 미존재** → 초기 실행. Phase 1로 진행
   - **`_workspace/` 존재 + 사용자가 부분 수정 요청** → 부분 재실행. 해당 Phase의 에이전트만 재호출
   - **`_workspace/` 존재 + 새 빌드 요청** → 새 실행. 기존 `_workspace/`를 `_workspace_{YYYYMMDD_HHMMSS}/`로 이동
3. 프로젝트의 현재 상태 확인:
   - `package.json` 존재 여부 → Next.js 프로젝트 초기화 필요 여부 판단
   - `src/` 디렉토리 존재 여부 → 기존 코드 위에 증분 빌드인지 판단

### Phase 1: 프로젝트 초기화

프로젝트가 아직 초기화되지 않았으면:

```bash
pnpm create next-app . --typescript --tailwind --eslint --app --src-dir --no-import-alias
pnpm add drizzle-orm postgres @neondatabase/serverless
pnpm add -D drizzle-kit @cloudflare/next-on-pages wrangler
pnpm add next-themes @tailwindcss/typography
pnpm add zod
# shadcn/ui 초기화
pnpm dlx shadcn@latest init
```

`_workspace/` 생성:
- **초기 실행**: 새 `_workspace/` 생성
- **새 실행**: 기존 `_workspace/`를 `_workspace_{YYYYMMDD_HHMMSS}/`로 이동한 직후 새 `_workspace/` 재생성

### Phase 2: Architecture (서브 에이전트)

**실행 모드:** 서브 에이전트

```
Agent(
  description: "Design blog architecture",
  prompt: "당신은 architect 에이전트입니다. .claude/agents/architect.md의 정의를 읽고 따르세요.
    Skill 도구로 /clean-architecture-nextjs, /cloudflare-pages-nextjs 스킬을 호출하여 참조하세요.
    출력: _workspace/01_architect_blueprint.md에 아키텍처 청사진을 작성하세요.
    포함 사항: 폴더 구조 트리, 레이어별 책임, DB 스키마 ERD, API 계약, ISR 전략, Cloudflare 고려사항.",
  subagent_type: "architect",
  model: "opus"
)
```

**산출물:** `_workspace/01_architect_blueprint.md`

### Phase 3: Database (서브 에이전트)

**실행 모드:** 서브 에이전트 (Phase 2 완료 후)

```
Agent(
  description: "Implement blog database",
  prompt: "당신은 db-engineer 에이전트입니다. .claude/agents/db-engineer.md의 정의를 읽고 따르세요.
    Skill 도구로 /drizzle-supabase-setup 스킬을 호출하여 참조하세요.
    _workspace/01_architect_blueprint.md를 읽고 스키마 ERD를 기반으로 구현하세요.
    프로젝트 디렉토리에 직접 코드를 작성하세요:
    - src/infrastructure/db/schema.ts
    - src/infrastructure/db/index.ts
    - src/infrastructure/db/queries/
    추가로 _workspace/02_db_schema_report.md에 결정 사항을 요약하세요.",
  subagent_type: "db-engineer",
  model: "opus"
)
```

**산출물:** DB 소스 코드 + `_workspace/02_db_schema_report.md`

### Phase 4: Parallel Build (에이전트 팀)

**실행 모드:** 에이전트 팀

frontend-engineer, seo-specialist, typography-engineer 3명이 동시에 작업하며 실시간으로 조율한다. 타이포그래피가 디자인의 80%를 차지하므로 typography-engineer의 결정이 다른 두 에이전트에게 실시간으로 전달되어야 한다.

1. 팀 생성:
```
TeamCreate(
  team_name: "blog-builders",
  members: [
    {
      name: "frontend",
      agent_type: "frontend-engineer",
      model: "opus",
      prompt: ".claude/agents/frontend-engineer.md를 읽고 역할을 수행하세요.
        _workspace/01_architect_blueprint.md에서 폴더 구조와 라우트 맵을 확인하세요.
        src/infrastructure/db/의 스키마와 쿼리를 참조하세요.
        Skill 도구로 /minimal-ui-components, /nextjs-isr-revalidation, /lighthouse-optimization, /dark-mode-restraint 스킬을 필요 시 호출하세요.
        typography 팀원의 타입 스케일/prose 결정을 기다린 후 적용하세요.
        seo 팀원과 메타데이터/JSON-LD 배치를 조율하세요."
    },
    {
      name: "seo",
      agent_type: "seo-specialist",
      model: "opus",
      prompt: ".claude/agents/seo-specialist.md를 읽고 역할을 수행하세요.
        _workspace/01_architect_blueprint.md에서 라우트 구조를 확인하세요.
        _workspace/02_db_schema_report.md에서 메타데이터 필드를 확인하세요.
        Skill 도구로 /seo-schema-builders, /trust-signals-blog 스킬을 호출하세요.
        frontend 팀원에게 메타데이터 API 사용 패턴을 SendMessage로 전달하세요.
        typography 팀원에게 OG 이미지용 폰트 정보를 요청하세요."
    },
    {
      name: "typography",
      agent_type: "typography-engineer",
      model: "opus",
      prompt: ".claude/agents/typography-engineer.md를 읽고 역할을 수행하세요.
        Skill 도구로 /editorial-typography, /dark-mode-restraint 스킬을 호출하세요.
        타입 스케일과 prose 스타일을 먼저 확정하고 frontend 팀원에게 SendMessage로 전달하세요.
        seo 팀원에게 OG 이미지용 폰트 파일 경로와 스타일을 SendMessage로 전달하세요.
        tailwind.config.ts, globals.css, 폰트 로딩 코드를 직접 작성하세요.
        _workspace/03_typography_spec.md에 스펙을 문서화하세요."
    }
  ]
)
```

2. 작업 등록:
```
TaskCreate(tasks: [
  // Typography (우선 — 다른 에이전트들이 이 결정에 의존)
  { title: "타입 스케일 및 폰트 설정", assignee: "typography", description: "Pretendard 폰트 로딩, 타입 스케일, Tailwind 설정" },
  { title: "Prose 스타일링", assignee: "typography", description: "마크다운 콘텐츠 전체 요소 스타일링, @tailwindcss/typography 커스텀", depends_on: ["타입 스케일 및 폰트 설정"] },
  { title: "다크 모드 색상 토큰", assignee: "typography", description: "CSS 변수 기반 라이트/다크 색상 시스템" },

  // SEO (typography와 병렬 시작 가능)
  { title: "JSON-LD 빌더 구현", assignee: "seo", description: "BlogPosting, BreadcrumbList, FAQPage 빌더 + Zod 검증" },
  { title: "sitemap.ts + robots.ts", assignee: "seo", description: "동적 사이트맵, robots, 네이버 서치어드바이저" },
  { title: "메타데이터 API 패턴", assignee: "seo", description: "generateMetadata 구현, OG 이미지 생성", depends_on: ["타입 스케일 및 폰트 설정"] },

  // Frontend (typography 완성 후 본격 시작)
  { title: "레이아웃 및 네비게이션", assignee: "frontend", description: "RootLayout, 네비게이션, 푸터, 테마 토글", depends_on: ["다크 모드 색상 토큰"] },
  { title: "홈페이지 + 포스트 목록", assignee: "frontend", description: "홈, 카테고리, 태그 목록 페이지", depends_on: ["레이아웃 및 네비게이션"] },
  { title: "포스트 상세 페이지", assignee: "frontend", description: "포스트 본문, TOC, 작성자, 관련 포스트", depends_on: ["Prose 스타일링", "메타데이터 API 패턴"] },
  { title: "검색 페이지", assignee: "frontend", description: "검색 UI + 서버사이드 검색" },
  { title: "에러/로딩 페이지", assignee: "frontend", description: "error.tsx, loading.tsx, not-found.tsx" },
])
```

**팀원 간 통신 규칙:**
- typography → frontend: 타입 스케일, Tailwind 설정, 폰트 로딩 완료 알림
- typography → seo: OG 이미지 폰트 경로 + 스타일 가이드
- seo → frontend: generateMetadata 패턴, JSON-LD 컴포넌트 사용법
- frontend ↔ seo: 라우트 구조 변경 시 상호 알림

**산출물:** 프로젝트 소스 코드 + `_workspace/03_typography_spec.md`

### Phase 5: QA Review (서브 에이전트)

**실행 모드:** 서브 에이전트 (Phase 4 팀 정리 후)

```
Agent(
  description: "QA review blog quality",
  prompt: "당신은 qa-reviewer 에이전트입니다. .claude/agents/qa-reviewer.md의 정의를 읽고 따르세요.
    Skill 도구로 /lighthouse-optimization, /trust-signals-blog 스킬을 호출하여 검증 기준을 확인하세요.
    프로젝트 전체 소스 코드를 검증하세요:
    1. tsc --noEmit으로 타입 체크
    2. Clean Architecture 경계 위반 검사 (domain이 infrastructure를 import하는지)
    3. 모든 페이지의 메타데이터/JSON-LD 존재 확인
    4. 디자인 철학 'trust through restraint' 위반 탐지
    5. 접근성 기본 검증 (aria-label, 포커스 링, 색상 대비)
    6. 통합 정합성 (DB 스키마 ↔ API 응답 ↔ 컴포넌트 props)
    _workspace/04_qa_report.md에 상세 보고서를 작성하세요.
    FAIL 항목이 있으면 파일:라인 + 구체적 수정 방법을 포함하세요.",
  subagent_type: "qa-reviewer",
  model: "opus"
)
```

**산출물:** `_workspace/04_qa_report.md`

### Phase 6: QA 피드백 반영

QA 보고서에 FAIL 항목이 있으면:

1. FAIL 항목을 담당 에이전트별로 분류
2. 해당 에이전트를 서브 에이전트로 재호출하여 수정 지시
3. 수정 완료 후 qa-reviewer를 재호출하여 재검증
4. 최대 2회 반복. 3회차에도 FAIL이면 WARN으로 격하하고 사용자에게 보고

### Phase 7: 정리

1. `_workspace/` 보존 (사후 검증/감사 추적용)
2. 사용자에게 결과 요약:
   - 생성된 페이지 목록
   - QA 결과 요약 (PASS/FAIL/WARN)
   - 남은 작업 (수동 설정 필요 항목: Supabase 프로젝트, Cloudflare Pages, 환경 변수)
3. 피드백 요청: "결과에서 개선할 부분이 있나요?"

## 데이터 흐름

```
[오케스트레이터]
    │
    ├── Phase 2: Agent(architect) → _workspace/01_architect_blueprint.md
    │
    ├── Phase 3: Agent(db-engineer) → src/infrastructure/db/ + _workspace/02_db_schema_report.md
    │
    ├── Phase 4: TeamCreate(blog-builders)
    │     ├── typography ──SendMessage──→ frontend (타입 스케일, 폰트)
    │     ├── typography ──SendMessage──→ seo (OG 이미지 폰트)
    │     ├── seo ────────SendMessage──→ frontend (메타데이터 패턴)
    │     └── 모두 → 프로젝트 소스 코드 직접 작성
    │
    ├── Phase 5: Agent(qa-reviewer) → _workspace/04_qa_report.md
    │
    └── Phase 6: FAIL 항목 → Agent(해당 에이전트) → Agent(qa-reviewer) 재검증
```

## 에러 핸들링

| 상황 | 전략 |
|------|------|
| architect 실패 | 사용자에게 알리고 재시도 여부 확인. 아키텍처 없이는 진행 불가 |
| db-engineer 실패 | 스키마 없이 frontend는 mock 데이터로 진행 가능. 사용자에게 알림 |
| 팀원 1명 실패 | Phase 4에서 나머지 팀원 결과로 진행. 실패 영역 명시 |
| 팀원 과반 실패 | 사용자에게 알리고 진행 여부 확인 |
| QA 재검증 3회 실패 | WARN으로 격하, 사용자에게 수동 수정 권고 |
| 빌드 에러 | 에러 로그 분석 → 해당 에이전트 재호출 |

## 테스트 시나리오

### 정상 흐름
1. 사용자가 "블로그 빌드 시작"
2. Phase 0: _workspace/ 미존재 → 초기 실행
3. Phase 1: Next.js 프로젝트 초기화
4. Phase 2: architect가 blueprint 생성 (10분)
5. Phase 3: db-engineer가 스키마 구현 (15분)
6. Phase 4: 3명 팀이 병렬 빌드 (30분)
   - typography가 먼저 타입 스케일 확정 → frontend/seo에 전달
   - frontend가 페이지 구현, seo가 메타데이터 구현
7. Phase 5: qa-reviewer가 검증, FAIL 2건 발견
8. Phase 6: FAIL 항목 수정 → 재검증 → PASS
9. Phase 7: 결과 요약 + 수동 설정 안내

### 에러 흐름
1. Phase 4에서 seo-specialist가 타임아웃
2. frontend와 typography 결과는 정상 보존
3. 사용자에게 알림: "SEO 메타데이터/JSON-LD 미구현. 재실행하시겠습니까?"
4. 사용자 확인 시 seo-specialist만 서브 에이전트로 재호출
5. 재호출 시 기존 프로젝트 코드를 읽고 SEO 부분만 추가

### 부분 재실행 흐름
1. 사용자: "타이포그래피만 다시 해줘, line-height를 1.9로 올리고 싶어"
2. Phase 0: _workspace/ 존재 + 부분 수정 요청 → 부분 재실행
3. typography-engineer만 서브 에이전트로 호출
4. 이전 _workspace/03_typography_spec.md를 읽고 피드백 반영
5. 수정된 코드 작성 → qa-reviewer로 변경 부분만 재검증
