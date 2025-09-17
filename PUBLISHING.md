# 📦 trailbase-schema-cli 퍼블리싱 가이드

## 🚀 NPM 퍼블리시 방법

### 1. 로컬에서 퍼블리시

```bash
# 1. 버전 업데이트
bun version patch  # 또는 minor, major

# 2. 빌드
bun run build

# 3. 테스트
node dist/index.js --help

# 4. 퍼블리시 (NPM 로그인 필요)
npm login
npm publish --access public
```

### 2. GitHub Actions를 통한 자동 퍼블리시

```bash
# Git 태그로 퍼블리시 트리거
git tag v1.0.1
git push origin v1.0.1
```

또는 GitHub에서 수동으로 워크플로우 실행 가능.

## 🔧 사전 준비

### NPM 토큰 설정 (GitHub Actions용)

1. [npmjs.com](https://www.npmjs.com)에서 토큰 생성
   - Account settings → Access Tokens → Generate New Token
   - Type: **Automation** (recommended)

2. GitHub 레포지토리 Settings → Secrets and variables → Actions
   - `NPM_TOKEN` 시크릿 추가

### 패키지 소유권

`trailbase-schema-cli` 패키지명이 사용 가능한지 확인:

```bash
npm view trailbase-schema-cli
# "npm ERR! 404 Not found" → 사용 가능
```

## 📋 퍼블리시 체크리스트

- [ ] `package.json`에서 버전 업데이트
- [ ] `CHANGELOG.md` 또는 릴리스 노트 작성  
- [ ] `bun run build` 성공 확인
- [ ] `node dist/index.js --help` 테스트
- [ ] 필요한 파일들이 `dist/` 에 포함되었는지 확인
- [ ] `npm publish --dry-run`으로 사전 테스트
- [ ] 실제 퍼블리시 후 `npm install trailbase-schema-cli` 테스트

## 🔄 버전 관리

### Semantic Versioning

- **Major (1.0.0 → 2.0.0)**: Breaking changes
- **Minor (1.0.0 → 1.1.0)**: New features, backward compatible
- **Patch (1.0.0 → 1.0.1)**: Bug fixes

### 버전 업데이트 명령어

```bash
# 자동 버전 업데이트 + 커밋 + 태그
bun version patch   # 1.0.0 → 1.0.1
bun version minor   # 1.0.0 → 1.1.0  
bun version major   # 1.0.0 → 2.0.0

# 수동 버전 지정
bun version 1.2.3
```

## 📦 패키지 구조

퍼블리시되는 파일들:

```
dist/
├── index.js      # 메인 CLI 바이너리
├── index.d.ts    # 타입 정의
├── commands/     # 개별 명령어들
├── utils/        # 유틸리티들
└── types.d.ts    # 공통 타입들

+ README.md
+ LICENSE
+ package.json
```

## 🧪 퍼블리시 후 테스트

```bash
# 새로운 디렉토리에서 테스트
mkdir test-install && cd test-install
npm init -y
npm install trailbase-schema-cli

# CLI 테스트
npx trailbase-schema-cli --help
npx trailbase-schema-cli --version
```

## 🔍 트러블슈팅

### "Permission denied" 오류
```bash
chmod +x dist/index.js
```

### NPM 로그인 문제
```bash
npm logout
npm login
```

### 패키지명 충돌
`package.json`에서 패키지명 변경 후 재시도.

## 📈 퍼블리시 후 할 일

- [ ] GitHub 릴리스 생성
- [ ] README.md에 설치 방법 업데이트
- [ ] 다른 TrailBase 프로젝트에서 테스트
- [ ] 커뮤니티에 공지