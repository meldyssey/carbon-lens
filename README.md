# Carbon Lens

제품 탄소 발자국(PCF) 데이터를 입력·관리하고 시각화하는 탄소 배출량 대시보드.

### 시연 영상

https://youtu.be/sxQ9dozseiw

---

## 실행 방법

```bash
# 1. 저장소 클론
git clone <repo-url>
cd carbon-lens

# 2. 의존성 설치
yarn

# 3. 개발 서버 실행
yarn dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속.

> Node.js 18+, yarn 1.x 필요  
> 프로덕션 빌드로 실행하려면: `yarn build && yarn start`

---

## 화면 구성

| 경로                | 설명                                                                |
| ------------------- | ------------------------------------------------------------------- |
| `/`                 | 대시보드 — 연도 선택, 총 배출량·Scope별·유형별 카드, 월별 추이 차트 |
| `/activities`       | 활동데이터 목록·추가                                                |
| `/emission-factors` | 배출계수 목록·추가                                                  |

---

## 구현 순서

**1단계 — 기반 구조**

- [x] Next.js 프로젝트 초기화 및 개발 환경 세팅 (Tailwind, shadcn/ui, TanStack Query)
- [x] 타입 정의 (`types/index.ts`)
- [x] seed 데이터 (`lib/seed.ts`)
- [x] fake backend (`lib/api.ts`) — in-memory store, jitter, 15% write failure

**2단계 — 페이지 구현**

- [x] 사이드바 기반 앱 셸 레이아웃
- [x] 대시보드 페이지 (`/`) — TanStack Query 데이터 레이어 포함
- [x] 활동 데이터 페이지 (`/activities`)
- [x] 배출계수 관리 페이지 (`/emission-factors`)

**3단계 — 기능 개선**

- [x] DataTable 페이지네이션
- [x] 사이드바 메뉴 배열 기반 리팩토링
- [x] 활동·배출계수 데이터 최신순 정렬 및 캐시 갱신 방식 개선
- [x] `ActivityType` · `UNIT_MAP` 하드코딩 제거 → `unit` 필드 추가로 동적화

**4단계 — 품질 개선**

- [x] 차트 색상 파란 계열 통일 및 활동 유형별 바 차트 동적 색상 적용
- [x] 차트 tooltip 단위(kgCO₂e) 표시
- [x] `calculateEmissions` 매칭 조건에 `type` 추가
- [x] TanStack Query 변수명 정리 및 `staleTime: Infinity` 설정
- [x] Dialog 접근성 경고 해소 및 에러 메시지 한국어화

---

## 시스템 설계

### 데이터 모델

```
Activity
├── id: string
├── date: string          // "2025-01-01"
├── type: string          // "전기" | "원소재" | "운송" 등 (자유 입력)
├── description: string   // "한국전력", "플라스틱 1" 등
├── amount: number
├── unit: string          // "kWh", "kg", "ton-km"
└── productId: string     // 제품 식별자 (현재: "CT-045")

EmissionFactor
├── id: string
├── type: string
├── name: string
├── unit: string
├── factor: number        // kgCO₂e / 단위
├── scope: 1 | 2 | 3     // GHG Scope
├── effectiveDate: string // "2025-01-01"
└── isActive: boolean     // 런타임 계산 (저장 안 함)

EmissionResult (파생)
├── activity: Activity
├── factor: EmissionFactor
└── emissionKgCo2e: number  // activity.amount × factor.factor
```

### 배출계수 버전 관리

`isActive`는 사용자가 직접 설정하지 않고, `fetchEmissionFactors` 호출 시 `computeIsActive()`로 항상 재계산합니다.  
`type | name | scope` 조합별로 `effectiveDate`가 가장 최신인 계수를 `isActive: true`로 표시합니다.

```ts
// lib/api.ts
function computeIsActive(factors: EmissionFactor[]): EmissionFactor[] {
  const latestByKey = new Map<string, string>();
  for (const f of factors) {
    const key = `${f.type}|${f.name}|${f.scope}`;
    const current = latestByKey.get(key);
    if (!current || f.effectiveDate > current) {
      latestByKey.set(key, f.effectiveDate);
    }
  }
  return factors.map((f) => ({
    ...f,
    isActive:
      f.effectiveDate === latestByKey.get(`${f.type}|${f.name}|${f.scope}`),
  }));
}
```

### 배출량 계산

```ts
// lib/utils.ts
const factor = emissionFactors.find(
  (ef) =>
    ef.type === activity.type &&
    ef.name === activity.description &&
    ef.isActive,
);
emissionKgCo2e = activity.amount * factor.factor;
```

`type + name + isActive` 세 조건을 모두 만족하는 계수와 매칭합니다.

### 데이터 흐름

  <img src="public/data-flow.png" width="100%" alt="데이터 흐름">

### 폴더 구조

```
src/
├── app/                      # Next.js App Router 페이지
│   ├── activities/           # 활동 데이터 페이지
│   ├── emission-factors/     # 배출 계수 페이지
│   └── (layout, error, loading, not-found)
├── components/
│   ├── dashboard/            # 대시보드 차트·카드
│   ├── activities/           # 활동데이터 테이블·모달
│   ├── emission-factors/     # 배출계수 테이블·모달
│   ├── ui/                   # 공용 UI 컴포넌트 (shadcn 기반)
│   └── app-sidebar.tsx       # 사이드바 레이아웃
├── hooks/
│   ├── queries/              # TanStack Query 조회 훅
│   ├── mutations/            # TanStack Query 변경 훅
│   └── use-mobile.ts         # 모바일 감지 훅
├── lib/
│   ├── api.ts                # fake API (in-memory)
│   ├── seed.ts               # 초기 데이터
│   └── utils.ts              # calculateEmissions 등
├── provider/
│   └── providers.tsx         # TanStack Query 프로바이더
└── types.ts                  # 공용 타입 정의
```

---

## 설계 결정 및 Trade-off

### 1. `isActive`를 런타임 계산으로 처리

**결정**: `isActive`를 사용자가 직접 설정하지 않고 `fetchEmissionFactors` 호출 시마다 재계산.  
**이유**: 새 계수를 추가할 때 기존 레코드를 UPDATE하는 사이드 이펙트를 피하고, 버전 이력의 일관성을 유지.  
**Trade-off**: 계수 수가 많아지면 매 조회마다 O(n) 계산 비용 발생 → 실 서비스에서는 DB 인덱스 + 트리거로 관리하는 게 적합.

### 2. Scope를 Activity가 아닌 EmissionFactor에 보관

**결정**: `Activity`에는 Scope 필드 없이, 매칭된 `EmissionFactor.scope`를 사용.  
**이유**: Scope는 배출 활동의 고유 속성이 아니라 계수 기준에 따라 달라지는 값. 동일 활동이 시스템 경계에 따라 Scope가 바뀔 수 있음.  
**Trade-off**: 계수가 없는 활동은 Scope 분류 불가. 현재 데이터에서는 문제없으나, 향후 계수 없는 활동 추가 시 처리 필요.

### 3. ActivityType 하드코딩 제거

**결정**: 활동 유형을 고정 enum 대신 배출계수에서 동적으로 가져오는 자유 입력 방식 채택.  
**이유**: 새로운 유형의 배출계수를 추가하면 활동 입력 화면에서도 자동으로 선택 가능 — 코드 변경 없이 확장.  
**Trade-off**: 입력 오류로 인한 유형 불일치 가능성이 있어 UX 차원에서 `datalist` 자동완성으로 보완.

### 4. 라이브러리 버전 호환성 검증

**결정**: Next.js 14 + React 18 기준으로 전체 스택 호환성 사전 확인 후 채택  
**이유**: Next.js 14는 최신 버전이 아니라 Tailwind CSS v4, Recharts 3.x 등 비교적 최신 라이브러리와의 호환 이슈가 생길 수 있음  
**확인 결과**:

- Tailwind CSS v4 — `@tailwindcss/postcss` 플러그인 방식으로 Next.js 14와 정상 동작
- Recharts 3.x — React 18 이상 요구, 문제 없음
- TanStack Query v5 — React 18 이상 요구, 문제 없음

### 5. 알려진 이슈

- `calculateEmissions` 매칭이 `type + name`으로만 이루어져, 같은 type·name이지만 Scope가 다른 계수가 존재할 경우 첫 번째 매칭 계수가 사용됨.  
  → Activity에 `scope` 필드를 추가하면 해결되나, 현재 과제 데이터 범위에서는 발생하지 않는 케이스.
- 현재는 항상 최신 계수로 계산하여 적용 시점에 해당하는 데이터는 해당 과거 계수로 계산 필요 기능은 없음

---

## 향후 논의 사항

### 1. 배출량 결과를 별도로 저장해야 하는가?

**질문**: `amount × factor` 계산 결과를 Activity 테이블에 함께 저장할지, EmissionFactor와 조인해 매번 계산할지.

**현재 결정**: 매번 계산하는 방식 선택. 계수가 수정될 경우 저장된 결과값과 불일치가 생기는 위험을 피할 수 있음.

**추후 고려 사항**: 데이터 규모가 커지면 별도 테이블에 저장시켜야 할지 + 테이블에 저장하면 계수 변경 시 영향 범위에 대한 재계산 처리도 고려

### 2. 과거 활동에 어떤 계수를 적용해야 하는가?

**질문**: 2025-01 활동에는 당시 유효했던 계수를 써야 하는가, 항상 최신 계수를 쓰는가?

**현재 결정**: 항상 `isActive`(최신) 계수를 적용. 과제 데이터에는 계수 이력이 없어 실질적 차이가 없음.

**추후 고려 사항**: 활동 발생일 기준으로 유효한 계수(`effectiveDate ≤ activity.date`)를 찾아 적용하는 방식이 탄소 회계 기준에 더 정확하므로 추후 업데이트 고려

### 3. 단위가 다른 같은 이름의 계수가 있다면?

**질문**: type="전기", name="한국전력"인데 단위가 "kWh"와 "MWh"인 계수가 모두 존재하면?

**현재 결정**: 현재 매칭 조건(`type + name + isActive`)에 `unit`을 포함하지 않음. 과제 데이터 범위에서는 발생하지 않는 케이스.

**추후 고려 사항**: 매칭 조건에 `unit`도 포함하거나, 활동 입력 시 계수를 명시적으로 선택하는 방식 등 매칭 조건 보완 필요

### 4. 현재는 제품이 하나인데 추후 제품이 많아지게 된다면?

**질문**: 제품이 지금은 한 개 이지면 여러 개 제품별이 나온다면?

**현재 결정**: 제품이 추가된다고 가정하고 seed 활동 데이터에 productId 추가해둠

**추후 고려 사항**: productId 별로 어떻게 활동 데이터 화면에 보여줄지 UI 그려야 함

---

## 기술 스택

| 역할        | 라이브러리                     |
| ----------- | ------------------------------ |
| 프레임워크  | Next.js 14 (App Router)        |
| 언어        | TypeScript                     |
| 서버 상태   | TanStack Query v5              |
| 테이블      | TanStack Table v8              |
| 차트        | Recharts 3                     |
| UI 컴포넌트 | shadcn/ui (Base UI + Radix UI) |
| 스타일      | Tailwind CSS v4                |

---

## AI 활용 내역

**사용 도구**: Claude Code (claude-sonnet-4-6)

### 1. 요구사항 파일 분석 및 seed 데이터 정리

개발 시작 전

- **활용**: docx 요구사항 파일을 md로 변환·정리, excel의 활동 데이터·배출계수를 `lib/seed.ts`에서 사용할 TypeScript 데이터 구조로 변환
- **결정**: 원본 파일 내용을 그대로 유지하면서 코드에서 바로 참조 가능한 형태로 정리
- **이유**: 비정형 문서와 스프레드시트에서 구현에 필요한 데이터를 빠르게 코드로 옮기기 위해

### 2. 개발 환경 세팅 및 기술 스택 호환성 검증

`chore: 프로젝트 초기 개발 환경 세팅`

- **활용**: Next.js 14 + Tailwind CSS v4 + shadcn/ui 조합의 호환성 사전 확인
- **결정**: `@tailwindcss/postcss` 플러그인 방식 채택, Recharts 3.x·TanStack Query v5 호환 확인
- **이유**: Next.js 14가 최신 버전이 아니라 최신 라이브러리와의 충돌 가능성이 있었음

### 3. `computeIsActive` 로직 구현

`feat: 배출 계수 페이지 구현`

- **활용**: 최신 계수만 `isActive: true`로 표시한다는 설계 방향을 바탕으로, `computeIsActive()` 함수 구현 방법 논의 — `Map`으로 `type|name|scope` 키별 최신 `effectiveDate`를 추적하는 방식 제안
- **결정**: `isActive`를 저장하지 않고 `fetchEmissionFactors` 호출 시마다 재계산
- **이유**: 새 계수 추가 시 기존 레코드 UPDATE 사이드 이펙트 방지, 버전 이력 일관성 유지

### 4. 데이터 정렬 및 캐시 갱신 방식 개선

`feat: 활동·배출계수 데이터 최신순 정렬 및 캐시 갱신 방식 개선`

- **활용**: 최신순 정렬 로직을 서버(api.ts)와 프론트(hooks) 중 어디에 둘지 논의 및 mutation 성공 후 캐시 갱신 방식 검토
- **결정**: 정렬은 api.ts에서 처리, 캐시 갱신은 `invalidateQueries` 방식 유지
- **이유**: in-memory store 특성상 refetch 비용이 없어 단순한 방식이 더 적합, 정렬은 데이터 레이어에서 한 번만 처리

### 5. 차트 색상 동적 적용 및 tooltip 개선

`style: 차트 색상 파란 계열로 변경` / `feat: 차트 tooltip 단위 표시`

- **활용**: 활동 유형별 동적 색상 매핑 로직 및 커스텀 tooltip 구현
- **결정**: tooltip에 kgCO₂e 단위 표시, 유형 수에 따라 색상 팔레트를 순환 적용
- **이유**: 수치만으로는 배출량 맥락 전달이 불충분, 유형이 늘어나도 색상이 자동 할당되도록

### 6. `ActivityType` · `UNIT_MAP` 하드코딩 제거

`refactor: unit 필드 추가 및 ActivityType·UNIT_MAP 하드코딩 제거`

- **활용**: 고정 enum 대신 배출계수에서 동적으로 유형을 가져오는 방식으로 리팩토링
- **결정**: `Activity.unit` 필드 추가, 활동 입력 시 배출계수 목록에서 유형·단위 자동 완성
- **이유**: 새 배출계수 추가만으로 활동 입력 화면도 자동 확장 — 코드 수정 없이 확장 가능

### 7. TanStack Query `staleTime` 설정

`refactor: TanStack Query 변수명 수정 및 staleTime 설정`

- **활용**: QueryClient 전역 설정 검토 및 제안
- **결정**: `staleTime: Infinity` 전역 적용
- **이유**: in-memory store라 mutation 외 외부 데이터 변경이 없음 — 불필요한 background refetch 방지

### 8. 커밋 메시지 작성

전 구간

- **활용**: 변경 내역을 분석하여 Conventional Commits 형식의 커밋 메시지 작성
- **결정**: `feat` / `fix` / `refactor` / `style` / `chore` 타입 분류 및 한국어 요약
- **이유**: 변경 범위를 정확히 표현하는 메시지를 일관성 있게 작성하기 위해

### 9. README 작성

전 구간

- **활용**: 작성한 초안, 커밋 히스토리, 코드, 설계 문서 등 전반적인 내용을 토대로 README를 명확하게 정리
- **결정**: 시스템 설계, 데이터 흐름, 폴더 구조, trade-off, AI 내역을 모두 포함하는 구조
- **이유**: 흩어진 내용을 일관된 문서로 통합하고 의미 전달이 명확하도록 다듬기 위해

---

## 작업 소요 시간

| 작업                             | 시간          |
| -------------------------------- | ------------- |
| 도메인 이해 및 스펙 결정 및 설계 | 약 2시간      |
| 초기 구현 (페이지·컴포넌트·API)  | 약 8시간      |
| 기능 개선 및 리팩토링            | 약 8시간      |
| **합계**                         | **약 18시간** |

시간이 가장 많이 소요된 부분: 초기 구현 단계에서 컴포넌트 구조와 데이터 흐름 설계, 배출계수 버전 관리 방식 결정, 레이아웃 설계(사이드바 형태·동작 방식 고민 및 구현), 차트 라이브러리 선택 및 어떤 지표를 어떤 시각화로 보여줄지 결정.
