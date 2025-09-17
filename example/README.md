# TrailBase 자동 타입 생성 시스템

TrailBase에 **Record API**로 등록된 모델을 기반으로 JSON Schema를 추출하고, QuickType을 활용하여 TypeScript 타입을 자동 생성하는 완전 자동화된 시스템의 데모입니다.

## 📋 시스템 개요

이 시스템은 다음 순서로 작동합니다:

1. **TrailBase Model → Record API 등록** (`config.textproto`)
2. **Record API → JSON Schema 추출** (TrailBase CLI)
3. **JSON Schema → TypeScript Types** (QuickType)
4. **동적 스크립트 생성** (config 기반 자동화)

```
graph LR
    A[TrailBase Models] --> B[config.textproto]
    B --> C[Record APIs]
    C --> D[JSON Schema]
    D --> E[TypeScript Types]
    
    B -.-> F[Dynamic Scripts]
    F --> D
```

## 🚀 빠른 시작

### 1. TrailBase CLI 설치

```
# TrailBase CLI 직접 설치 (권장)
curl -sSL https://trailbase.io/install.sh | bash

# 또는 Docker를 통한 alias 설정
alias trail='docker run --network host --mount type=bind,source="$PWD"/traildepot,target=/app/traildepot trailbase/trailbase:latest /app/trail'
```

### 2. 의존성 설치

```
bun install
```

### 3. 동적 스크립트 생성 (선택사항)

```
# config.textproto 기반으로 스키마 스크립트 자동 생성/업데이트
bun run scripts:update
```

### 4. 스키마 생성 및 타입 생성

```
# 전체 워크플로우 실행 (스키마 생성 → 타입 생성)
bun run build

# 또는 단계별 실행
bun run schema:all  # JSON 스키마 생성
bun run types       # TypeScript 타입 생성
```

### 5. 생성된 타입 사용

```
import { 
  AdministrativeDistrictsSelect,
  RealEstatePropertiesInsert,
  RealEstateTransactionsSelect 
} from './src/types';

// API 응답 타입으로 사용
const districts: AdministrativeDistrictsSelect[] = await api.getDistricts();

// 입력 데이터 타입으로 사용  
const newProperty: RealEstatePropertiesInsert = {
  csv_type: "AT",
  property_type: "apartment",
  // ... 기타 필드
};
```

## ⚙️ TrailBase Record API 설정

### 1. 모델 등록 (`traildepot/config.textproto`)

TypeScript 타입을 생성하려면 먼저 TrailBase 모델을 Record API로 등록해야 합니다:

```
record_apis: [{
  name: "AdministrativeDistricts"
  table_name: "AdministrativeDistricts"
  acl_world: [CREATE, READ, UPDATE, DELETE]
}, {
  name: "RealEstateProperties" 
  table_name: "RealEstateProperties"
  acl_world: [CREATE, READ, UPDATE, DELETE]
}, {
  name: "RealEstateTransactions"
  table_name: "RealEstateTransactions"
  acl_world: [CREATE, READ, UPDATE, DELETE]
}]
```

### 2. 동적 스크립트 업데이트

새로운 모델을 추가한 후 스크립트를 자동으로 업데이트:

```
bun run scripts:update
```

이 명령어는:

- `config.textproto`에서 등록된 Record API를 읽음
- **TrailBase CLI 설치 여부를 자동 감지**하여 적절한 명령어 생성
  - CLI가 설치된 경우: `trail schema ...` 명령어를 사용합니다.
  - CLI가 설치되지 않은 경우: `docker run ...` 명령어를 사용합니다.
- 각 모델에 대한 스키마 생성 스크립트를 자동 생성
- `package.json`의 scripts 섹션을 업데이트

### 📏 모델 명명 규칙 권장사항

**PascalCase 사용을 권장합니다:**

✅ **권장** (PascalCase):

```
record_apis: [{
  name: "CsvImportMappings"          # ✅ PascalCase
  table_name: "CsvImportMappings"
  acl_world: [CREATE, READ, UPDATE, DELETE]
}]
```

❌ **비권장** (약어 대문자):

```
record_apis: [{
  name: "CSVImportMappings"          # ❌ 약어 모두 대문자
  table_name: "CSVImportMappings"
  acl_world: [CREATE, READ, UPDATE, DELETE]
}]
```

**이유**:

- PascalCase는 kebab-case로 변환 시 깔끔합니다: `CsvImportMappings` → `csv-import-mappings`
- 약어를 모두 대문자로 사용하면 변환 시 문제가 발생할 수 있습니다: `CSVImportMappings` → `c-s-v-import-mappings`

**중요**:

- **스크립트명과 파일명**: API `name` 기준으로 생성 (kebab-case 변환)
- **TrailBase 명령어**: API `name` 사용
- 이를 통해 일관된 API 이름 기준으로 통합 관리

## 📋 사용 가능한 스크립트

### 시스템 관리

- `bun run scripts:update` - config.textproto 기반으로 스키마 스크립트 자동 생성/업데이트

### 스키마 생성 (동적 생성됨)

- `bun run schema:all` - 모든 등록된 모델의 스키마 생성
- `bun run schema:administrative-districts` - AdministrativeDistricts 모델 스키마 생성
- `bun run schema:real-estate-properties` - RealEstateProperties 모델 스키마 생성
- `bun run schema:real-estate-transactions` - RealEstateTransactions 모델 스키마 생성
- `bun run schema:csv-import-mappings` - CsvImportMappings 모델 스키마 생성

### 타입 생성

- `bun run types` - TypeScript 타입 생성
- `bun run types:watch` - 파일 변경 감지하여 자동 재생성

### 전체 워크플로우

- `bun run build` - 스키마 생성 → 타입 생성 (전체 워크플로우)
- `bun run clean` - 생성된 파일들 정리

## 🗂️ 프로젝트 구조

```
├── src/
│   ├── generate-types.ts     # 타입 생성 스크립트
│   ├── types/
│   │   └── index.ts # 🔄 자동 생성된 타입 정의
│   └── index.ts
├── scripts/
│   └── generate-schema-scripts.ts # 🔄 동적 스크립트 생성기
├── schemas/                  # 🔄 JSON 스키마 파일들 (TrailBase CLI로 생성)
│   ├── administrative-districts-select.json
│   ├── administrative-districts-insert.json
│   ├── administrative-districts-update.json
│   ├── real-estate-properties-select.json
│   ├── real-estate-properties-insert.json
│   ├── real-estate-properties-update.json
│   ├── real-estate-transactions-select.json
│   ├── real-estate-transactions-insert.json
│   ├── real-estate-transactions-update.json
│   ├── csv-import-mappings-select.json
│   ├── csv-import-mappings-insert.json
│   └── csv-import-mappings-update.json
├── traildepot/               # TrailBase 데이터 디렉토리
│   ├── config.textproto     # ✋ Record API 설정 (수동 편집 필요)
│   ├── data/                # SQLite 데이터베이스 파일들
│   └── migrations/          # 데이터베이스 마이그레이션
├── package.json             # 🔄 동적으로 업데이트되는 스크립트
└── README.md
```

## 🎯 주요 특징

- **자동화된 워크플로우**: TrailBase CLI + QuickType을 활용한 완전 자동 타입 생성
- **Bun API 활용**: 최신 Bun API를 적극 활용하여 성능 최적화
- **다양한 모드 지원**: Select, Insert, Update 모드별 타입 생성
- **실시간 감시**: 파일 변경 감지를 통한 자동 재생성
- **유연한 구조**: 개별 테이블별 스키마 생성 지원
- **중복 제거**: 자동화된 중복 인터페이스 제거로 깔끔한 타입 생성
- **정렬된 출력**: 논리적인 순서로 정렬된 타입 목록 제공
- **관계형 타입**: 외래키 관계를 포함한 중첩 객체 타입 자동 생성

## 🔧 기술 스택

- **TrailBase**: SQLite 기반 백엔드 프레임워크
- **QuickType**: JSON 스키마에서 타입 생성
- **Bun**: JavaScript/TypeScript 런타임 및 패키지 매니저
- **TrailBase CLI**: 네이티브 바이너리 또는 Docker 컨테이너

## 📊 지원 테이블

- `AdministrativeDistricts` - 행정구역 정보
- `RealEstateProperties` - 부동산 속성 정보  
- `RealEstateTransactions` - 부동산 거래 정보
- `CSVImportMappings` - CSV 임포트 매핑 정보

## 📖 상세 가이드라인

### TrailBase 설정

1. **API 등록**: 타입 생성을 위해서는 먼저 테이블을 API로 등록해야 합니다.

   `traildepot/config.textproto` 파일을 수정하여 API를 등록하세요:

   ```textproto
   record_apis: [
     {
       name: "AdministrativeDistricts"
       table_name: "AdministrativeDistricts"
       acl_world: [CREATE, READ, UPDATE, DELETE]
     }
   ]
   ```

2. **설정 적용**: config 변경 후 TrailBase를 한번 실행하여 설정을 적용하세요:

   ```shell
   # TrailBase CLI가 설치되어 있는 경우
   trail run &
   sleep 5
   pkill -f trail
   
   # Docker를 사용하는 경우
   docker run --network host --mount type=bind,source="$PWD"/traildepot,target=/app/traildepot trailbase/trailbase:latest /app/trail run &
   sleep 5
   pkill -f trailbase
   ```

### 스키마 생성 과정

1. **개별 테이블 스키마 생성**:

   ```shell
   # 행정구역 테이블
   bun run schema:districts
   
   # 부동산 속성 테이블  
   bun run schema:properties
   
   # 거래 테이블
   bun run schema:transactions
   
   # CSV 매핑 테이블
   bun run schema:mappings
   ```

2. **모든 스키마 한번에 생성**:

   ```shell
   bun run schema:all
   ```

3. **수동 스키마 생성** (필요시):

   ```shell
   # TrailBase CLI가 설치되어 있는 경우
   trail schema AdministrativeDistricts --mode select > schemas/administrative-districts-select.json
   trail schema AdministrativeDistricts --mode insert > schemas/administrative-districts-insert.json
   trail schema AdministrativeDistricts --mode update > schemas/administrative-districts-update.json
   
   # Docker를 사용하는 경우  
   docker run --network host --mount type=bind,source="$PWD"/traildepot,target=/app/traildepot trailbase/trailbase:latest /app/trail schema AdministrativeDistricts --mode select > schemas/administrative-districts-select.json
   docker run --network host --mount type=bind,source="$PWD"/traildepot,target=/app/traildepot trailbase/trailbase:latest /app/trail schema AdministrativeDistricts --mode insert > schemas/administrative-districts-insert.json
   docker run --network host --mount type=bind,source="$PWD"/traildepot,target=/app/traildepot trailbase/trailbase:latest /app/trail schema AdministrativeDistricts --mode update > schemas/administrative-districts-update.json
   ```

### 타입 생성 및 사용

1. **타입 생성**:

   ```shell
   bun run types
   ```

2. **생성된 타입 사용 예제**:

   ```typescript
   import { 
     AdministrativeDistrictsSelect,
     AdministrativeDistrictsInsert,
     AdministrativeDistrictsUpdate,
     RealEstatePropertiesSelect,
     RealEstatePropertiesInsert,
     RealEstatePropertiesUpdate,
     RealEstateTransactionsSelect,
     RealEstateTransactionsInsert,
     RealEstateTransactionsUpdate,
     // 관계형 타입 (중첩 객체 포함)
     RealEstatePropertiesSelectWithRelations,
     RealEstateTransactionsSelectWithRelations
   } from './src/types';

   // API 응답 타입 (SELECT 모드)
   const districts: AdministrativeDistrictsSelect[] = await fetch('/api/AdministrativeDistricts')
     .then(res => res.json());

   // 새 데이터 생성 (INSERT 모드)
   const newDistrict: AdministrativeDistrictsInsert = {
     district_code: "11010",
     district_level: 3,
     district_name_ko: "종로구",
     // created_at, district_id, updated_at는 자동 생성되므로 생략 가능
   };

   // 데이터 업데이트 (UPDATE 모드)
   const updateDistrict: AdministrativeDistrictsUpdate = {
     district_id: 123, // 필수 - 업데이트할 레코드 식별
     district_name_ko: "종로구(수정됨)", // 수정할 필드만 포함
     // 다른 필드들은 선택적
   };

   // 관계형 데이터 조회 (중첩 객체 포함)
   const propertiesWithDistricts: RealEstatePropertiesSelectWithRelations[] = 
     await fetch('/api/RealEstateProperties?include=district').then(res => res.json());
   
   // 중첩 객체 활용
   propertiesWithDistricts.forEach(property => {
     console.log(`부동산: ${property.property_name_ko}`);
     if (property.district) {
       console.log(`위치: ${property.district.district_name_ko}`);
     }
   });

   // 부동산 거래 데이터 조회
   const transactions: RealEstateTransactionsSelect[] = await fetch('/api/RealEstateTransactions')
     .then(res => res.json());

   // 타입 안전성 보장
   transactions.forEach(transaction => {
     console.log(`거래 ID: ${transaction.transaction_id}`); // ✅ 타입 안전
     console.log(`금액: ${transaction.transaction_amount_manwon}만원`);
     // console.log(transaction.nonexistent_field); // ❌ 컴파일 에러
   });
   ```

### 개발 워크플로우

1. **초기 설정**:

   ```shell
   # 1. 의존성 설치
   bun install
   
   # 2. 전체 빌드 (스키마 + 타입 생성)
   bun run build
   ```

2. **개발 중 타입 업데이트**:

   ```shell
   # DB 스키마 변경 후
   bun run schema:all  # 스키마 재생성
   bun run types       # 타입 재생성
   
   # 또는 한번에
   bun run build
   ```

3. **실시간 개발**:

   ```shell
   # 스키마 파일 변경 감지하여 자동 타입 재생성
   bun run types:watch
   ```

### 타입 생성 개선사항

**🆕 최신 개선사항:**

- **자동 정렬**: 타입이 테이블명 → 모드별로 논리적 순서로 정렬됨
- **중복 제거**: 동일한 인터페이스의 중복 선언 자동 제거
- **표준 파일명 지원**: `-standard` 접미사가 있는 파일도 자동 인식
- **관계형 타입**: 외래키 관계를 포함한 `WithRelations` 타입 자동 생성

**생성되는 타입 종류:**

1. **기본 타입**: `TableNameInsert`, `TableNameSelect`, `TableNameUpdate`
2. **관계형 타입**: `TableNameSelectWithRelations`, `TableNameInsertWithRelations`

### 트러블슈팅

1. **"Could not find api" 에러**:
   - `traildepot/config.textproto`에 API가 등록되었는지 확인
   - TrailBase를 한번 실행하여 설정 적용 확인

2. **스키마 파일이 비어 있을 경우**:
   - 테이블이 실제로 존재하는지 확인
   - 테이블에 데이터가 있는지 확인 (스키마 추론을 위해 필요할 수 있음)

3. **타입이 생성되지 않는 경우**:
   - `schemas/` 디렉토리에 JSON 파일들이 있는지 확인
   - JSON 파일이 유효한 형식인지 확인
   - QuickType 설치 확인: `bunx quicktype --version`

4. **파일명 형식**:
   - 스키마 파일명은 `table-name-mode.json` 또는 `table-name-mode-standard.json` 형식
   - 예: `administrative-districts-select.json`, `real-estate-properties-select-standard.json`

5. **TypeScript 오류가 발생하는 경우**:
   - `bun run types`를 다시 실행하여 중복 인터페이스 제거
   - 생성된 파일을 직접 편집하지 말고 스키마를 수정 후 재생성

### 파일 구조 이해

```
├── src/
│   ├── generate-types.ts     # 메인 타입 생성 스크립트
│   ├── types/
│   │   └── index.ts # 🔄 자동 생성된 타입 정의 (수정 금지)
│   └── index.ts             # 메인 애플리케이션 파일
├── schemas/                  # 🔄 JSON 스키마 파일들 (자동 생성)
├── traildepot/
│   ├── config.textproto     # ✋ TrailBase 설정 (수동 편집 필요)
│   ├── data/                # SQLite 데이터베이스 파일들
│   └── migrations/          # 데이터베이스 마이그레이션
└── package.json             # Bun 스크립트 정의
```

**범례**:

- 🔄 자동 생성 파일 (직접 편집하지 마세요)
- ✋ 수동 설정 필요

## 🔄 전체 워크플로우 이해

### 1. 모델 기반 접근

```
graph TD
    A[TrailBase Models<br/>DB Tables] --> B[Record APIs<br/>config.textproto]
    B --> C[JSON Schema<br/>TrailBase CLI]
    C --> D[TypeScript Types<br/>QuickType]
    
    E[Dynamic Scripts<br/>generate-schema-scripts.ts] --> B
    E --> F[package.json<br/>Updated Scripts]
    F --> C
```

### 2. 자동화 레벨

- **Level 1**: 수동 스크립트 실행
- **Level 2**: 동적 스크립트 생성 (`bun run scripts:update`)
- **Level 3**: 완전 자동 빌드 (`bun run build`)

### 3. 확장성 - 새로운 모델 추가

새로운 모델 추가 시:

1. **TrailBase에서 모델/테이블 생성**
2. **`config.textproto`에 Record API 등록**

   ```textproto
   record_apis: [{
     name: "NewModel"
     table_name: "NewModel"
     acl_world: [CREATE, READ, UPDATE, DELETE]
   }]
   ```

3. **동적 스크립트 업데이트**: `bun run scripts:update`
4. **타입 생성**: `bun run build`

→ **새 모델의 TypeScript 타입 자동 생성!**

### 4. 범용성

이 시스템은 TrailBase에 국한되지 않습니다:

- **JSON Schema 기반**: 어떤 시스템에서 생성된 JSON Schema도 처리 가능
- **파일명 규칙**: `table-name-{insert|select|update}.json` 형식만 준수하면 됨
- **QuickType 활용**: 업계 표준 도구 사용으로 높은 호환성

## 🤝 기여 방법

1. Fork 후 브랜치 생성
2. 변경사항 구현
3. `bun run build`로 타입 생성 테스트
4. Pull Request 제출
