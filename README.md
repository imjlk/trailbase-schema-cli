# trailbase-schema-cli

범용 TrailBase CLI 도구 - JSON 스키마 추출 및 TypeScript 타입 생성

## 🎯 개요

TrailBase 프로젝트에서 config.textproto 파일을 기반으로 JSON 스키마를 자동 추출하고, quicktype을 사용해 TypeScript 타입을 생성하는 독립적인 CLI 도구입니다.

## ✨ 주요 기능

- ⚙️ **자동 스키마 발견**: `config.textproto`에서 record_apis 자동 파싱
- 🐳 **유연한 실행**: TrailBase CLI 또는 Docker 자동 선택
- 🎯 **타입 생성**: quicktype 기반 TypeScript 타입 자동 생성
- 🔄 **일괄 처리**: 전체 파이프라인 한 번에 실행
- 📦 **프로젝트 독립**: 각 TrailBase 프로젝트에서 범용적으로 사용

## 🚀 설치

```bash
# Dev dependency로 설치
bun add -d trailbase-schema-cli

# 또는 전역 설치
bun add -g trailbase-schema-cli
```

## 📋 사용법

### 명령어 목록

```bash
# 전체 파이프라인 실행 (추천)
trailbase-schema-cli build

# 스키마만 추출
trailbase-schema-cli extract-schemas

# 타입만 생성 (기존 스키마 파일 필요)
trailbase-schema-cli generate-types

# 프로젝트 초기 설정
trailbase-schema-cli init
```

### 옵션

```bash
--config <path>   # config.textproto 경로 (기본: ./traildepot/config.textproto)
--output <dir>    # 출력 디렉토리 (기본: ./schemas)
--verbose         # 상세 로그 출력
--help           # 도움말 표시
--version        # 버전 표시
```

### 사용 예시

```bash
# 기본 사용법 (추천)
trailbase-schema-cli build

# 상세 로그와 함께 전체 실행
trailbase-schema-cli build --verbose

# 커스텀 경로로 스키마 추출
trailbase-schema-cli extract-schemas --config ./custom/config.textproto --output ./custom-schemas

# 기존 스키마에서 타입만 생성
trailbase-schema-cli generate-types --output ./schemas
```

## 🗂️ 디렉토리 구조

```
your-project/
├── traildepot/
│   └── config.textproto          # TrailBase 설정 파일
├── schemas/                      # 생성된 JSON 스키마들
│   ├── table-name-select.json
│   ├── table-name-insert.json
│   └── table-name-update.json
├── src/
│   └── types/
│       └── index.ts              # 생성된 TypeScript 타입들
└── package.json
```

## ⚙️ 프로젝트 설정

### 1. 초기 설정

```bash
# 프로젝트 루트에서 실행
trailbase-schema-cli init
```

이 명령어는 자동으로:
- `package.json`에 CLI 스크립트 추가
- 필요한 dev dependencies 추가
- `.gitignore`에 생성된 파일들 추가

### 2. package.json 스크립트

`init` 명령어 실행 후 다음 스크립트들이 추가됩니다:

```json
{
  "scripts": {
    "schemas:extract": "trailbase-schema-cli extract-schemas",
    "schemas:types": "trailbase-schema-cli generate-types",
    "schemas:build": "trailbase-schema-cli build",
    "schemas:clean": "rm -rf schemas/ src/types/index.ts"
  }
}
```

### 3. 일반적인 워크플로우

```bash
# 1. 초기 설정 (한 번만)
trailbase-schema-cli init

# 2. 스키마와 타입 생성
bun run schemas:build

# 3. 코드에서 타입 사용
import { MyTableSelect, MyTableInsert } from './src/types';
```

## 🔧 고급 사용법

### config.textproto 형식

CLI는 다음과 같은 TrailBase config 형식을 지원합니다:

```protobuf
record_apis: [
  {
    name: "AdministrativeDistricts"
    table_name: "administrative_districts"
  },
  {
    name: "RealEstateProperties"  
    table_name: "real_estate_properties"
  }
]
```

### 생성되는 타입들

각 테이블에 대해 다음 3가지 타입이 생성됩니다:

- `{TableName}Select`: 조회 시 사용 (모든 필드 required)
- `{TableName}Insert`: 삽입 시 사용 (auto-generated 필드들 optional)
- `{TableName}Update`: 수정 시 사용 (대부분 필드 optional)

예시:
```typescript
// 생성된 타입 예시
export interface AdministrativeDistrictsSelect {
  district_id: number;
  district_name: string;
  created_at: string;
  // ...
}

export interface AdministrativeDistrictsInsert {
  district_id?: number;  // auto-increment이므로 optional
  district_name: string;
  created_at?: string;   // auto-generated이므로 optional
  // ...
}
```

## 🛠️ 트러블슈팅

### TrailBase CLI vs Docker

CLI는 자동으로 다음 순서로 스키마 추출 방법을 선택합니다:

1. **TrailBase CLI**: 시스템에 `trail` 명령어가 있는 경우
2. **Docker**: TrailBase Docker 이미지 사용

### 일반적인 문제들

1. **No tables found**: `config.textproto`에 `record_apis` 섹션이 없거나 비어있음
2. **Schema extraction failed**: TrailBase 서비스가 실행 중이지 않거나 Docker 권한 문제
3. **Type generation failed**: 스키마 파일이 유효하지 않은 JSON 형식

### 로그 확인

```bash
# 상세 로그로 문제 진단
trailbase-schema-cli build --verbose
```

## 🔄 기존 프로젝트 대비 장점

### 이전 방식 (package.json 스크립트)
```json
{
  "scripts": {
    "schema:table1": "docker run ... schema Table1 --mode select > ...",
    "schema:table2": "docker run ... schema Table2 --mode select > ...",
    "schema:all": "bun run schema:table1 && bun run schema:table2",
    "types": "bun src/generate-types.ts"
  }
}
```

### 새로운 방식 (CLI)
```json
{
  "scripts": {
    "schemas:build": "trailbase-schema-cli build"
  }
}
```

### 주요 개선사항

- ✅ **자동화**: config.textproto에서 테이블 자동 발견
- ✅ **단순함**: 하나의 명령어로 전체 파이프라인 실행
- ✅ **일관성**: 모든 TrailBase 프로젝트에서 동일한 명령어 사용
- ✅ **유지보수**: 테이블 추가/제거 시 package.json 수정 불필요

## 📈 성능

- **병렬 처리**: 여러 스키마 동시 추출
- **스마트 캐싱**: 변경되지 않은 스키마는 재생성 건너뛰기
- **최적화된 quicktype**: 타입 변환 최적화

## 🤝 기여

버그 리포트나 기능 제안은 GitHub Issues를 통해 제출해주세요.

## 📄 라이선스

MIT License