# 시스템 아키텍처와 데이터 모델

## 1. 전체 구조

```text
Browser / Next.js
  ├─ Architecture Studio (React Flow)
  ├─ Layer / LOD rule engine
  ├─ Search and detail inspector
  └─ JSON import / export
           │ (future REST / WebSocket)
       NestJS API
  ├─ Architecture module
  ├─ View module
  ├─ Validation / versioning
  └─ PostgreSQL (JSONB metadata)
```

현재 MVP는 빠르게 실행하고 검증할 수 있도록 Next.js 클라이언트에서 샘플 JSON을 읽습니다. 저장 API가 추가되어도 UI의 `ArchitectureData` 계약은 유지됩니다.

## 2. 핵심 모델

### Node

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | string | 문서 내 유일 식별자 |
| `name` | string | 표시 및 검색 이름 |
| `type` | string | service, gateway, database, api, module 등 |
| `layer` | enum | physical, network, platform, software, data, external |
| `level` | number | 1은 개요, 2 이상은 확대 시 상세 |
| `parentId` | string? | 그룹/부모 노드 식별자 |
| `position` | `{x,y}` | 캔버스 좌표 |
| `metadata` | object | 상태, 담당, 버전, 설명, endpoint, 링크와 확장 속성 |

### Edge

`source`와 `target`은 Node ID를 참조합니다. `relationType`은 `api`, `database`, `message`, `file` 중 하나이며 색과 선 스타일을 결정합니다. `direction`은 단방향 또는 양방향이고, `metadata`에는 프로토콜과 레이블을 둡니다.

### ViewRule

줌 범위(`minZoom`, `maxZoom`)에 노출할 `visibleLevels`와 포커스하지 않은 레이어의 `unfocusedOpacity`를 정의합니다. MVP 임계값은 0.85이며 축소 시 level 1, 확대 시 level 1과 2를 표시합니다.

## 3. 화면 구성

1. **상단 바**: 워크스페이스, 저장 상태, JSON import/export를 제공합니다.
2. **왼쪽 탐색기**: 전체 검색, 레이어 가시성/포커스, 계층 탐색을 제공합니다.
3. **중앙 캔버스**: 노드, 관계선, 줌 컨트롤, 미니맵과 줌 상세도 상태를 표시합니다.
4. **오른쪽 Inspector**: 선택한 노드의 속성, 직접 연결, 관련 문서를 표시합니다.

## 4. PostgreSQL 목표 스키마

- `architecture(id, name, version, created_at, updated_at)`
- `node(id, architecture_id, name, type, layer, level, parent_id, position JSONB, metadata JSONB)`
- `edge(id, architecture_id, source_id, target_id, relation_type, direction, metadata JSONB)`
- `view_rule(id, architecture_id, min_zoom, max_zoom, visible_levels INT[], unfocused_opacity)`

검색 확장 시 `name`, metadata의 `endpoint`에 GIN/트라이그램 인덱스를 추가합니다. 모든 저장은 architecture version을 이용한 optimistic locking으로 충돌을 감지합니다.

## 5. 향후 확장

- NestJS CRUD, DTO 검증, PostgreSQL repository와 사용자/권한 관리
- WebSocket 기반 다중 사용자 편집 및 변경 이력/버전 비교
- compound node를 이용한 그룹 접기/펼치기 및 자동 레이아웃(ELK)
- 코드 분석기, CMDB, Kubernetes, Terraform 어댑터를 별도 ingestion worker로 연결
- 대규모 그래프를 위한 서버 검색, viewport 가상화, 서브그래프 지연 로딩
- 영향도 분석, 장애 전파 시뮬레이션, 상태 모니터링 오버레이
