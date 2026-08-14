# Flex Architecture

물리 인프라부터 서비스와 데이터 계층까지 한 화면에서 탐색하는 반응형 아키텍처 시각화 MVP입니다. 줌 수준에 따라 내부 구성 요소가 나타나며, 레이어별 표시/포커스, 검색, 상세 정보, JSON 가져오기와 내보내기를 지원합니다.

## 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 엽니다. `npm run build`는 배포 가능한 정적 사이트를 `out/`에 생성합니다.

## GitHub Pages 배포

저장소에는 GitHub Actions 기반 Pages 배포 워크플로가 포함되어 있습니다. `main` 또는 `work` 브랜치에 push하면 정적 사이트를 빌드하고 GitHub Pages에 배포하며, Actions 화면에서 수동 실행도 가능합니다.

1. GitHub 저장소의 **Settings → Pages → Build and deployment**에서 Source를 **GitHub Actions**로 선택합니다.
2. 변경 사항을 `main` 또는 `work` 브랜치에 push합니다.
3. **Actions → Deploy to GitHub Pages** 실행이 끝나면 deployment의 공개 URL을 엽니다.

프로젝트 저장소라면 주소는 보통 `https://<계정>.github.io/<저장소>/`입니다. 워크플로가 GitHub Pages의 base path를 자동으로 전달하므로 사용자 사이트와 프로젝트 사이트 모두 같은 설정으로 동작합니다.

## 주요 기능

- React Flow 기반 줌, 패닝, 미니맵과 Fit view
- Overview(서비스/서버/DB/외부 시스템)와 Detail(내부 API/모듈)의 줌 기반 LOD
- 물리, 네트워크, 플랫폼, 소프트웨어, 데이터, 외부 레이어 토글과 단일 레이어 포커스
- API, Database, Message Queue, File 관계별 색상/선 스타일
- 이름, 타입, endpoint 통합 검색 및 검색 결과로 이동
- 노드 속성, 연결 관계, 관련 링크 상세 패널
- 화면에서 노드를 직접 생성·배치·삭제하고 핸들을 드래그해 연결하는 편집 기능
- 스키마 검증을 포함한 JSON import와 현재 모델 export
- 태블릿/모바일 대응 사이드바 및 오버레이 상세 패널

## 문서

- [아키텍처 및 데이터 구조](docs/architecture.md)
- [샘플 아키텍처 데이터](data/sample-architecture.json)

## 기술 구성

MVP는 Next.js 15, TypeScript, React 19, React Flow로 구현했습니다. 향후 NestJS API와 PostgreSQL 저장소는 문서의 목표 구조대로 독립 배포 가능한 서비스로 추가합니다. 화면에서 직접 변경한 모델은 현재 브라우저 메모리에 유지되며 JSON으로 내보낼 수 있습니다.
