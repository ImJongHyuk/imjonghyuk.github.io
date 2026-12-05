---
layout: project-case
title: AKB
description: 원본 변경을 따라 지식을 갱신하는 AKB Flow를 처음부터 설계·구현하고, 공개 AKB의 문서 이력을 PostgreSQL로 옮겼습니다.
case_intro: AKB는 여러 AI 에이전트가 팀의 문서와 파일을 공유하는 지식베이스입니다. 원본 변경을 따라 지식을 갱신하는 AKB Flow를 처음부터 설계·구현했고, 에이전트가 제안한 변경을 검토한 뒤 반영하는 AKB Works의 초기 설계와 실행 구조를 맡았습니다. 공개 AKB에서는 문서 이력 저장소를 PostgreSQL로 전환하고 색인 정리 중에도 검색이 가능하도록 개선했습니다.
featured_order: 2
comparison:
  summary: GBrain처럼 여러 에이전트가 한곳에 지식을 쌓고 함께 씁니다.
  context: GBrain과는 여러 에이전트가 지식을 공유하고 다시 찾아 쓰는 용도가 비슷합니다. AKB의 지식 묶음은 Markdown 기반 공개 규격인 Open Knowledge Format(OKF)으로 내보낼 수 있습니다.
sources:
  - label: AKB GitHub 저장소
    url: https://github.com/dnotitia/akb
  - label: PostgreSQL 이력 저장소 구현 PR
    url: https://github.com/dnotitia/akb/pull/321
  - label: 기본 저장소 전환 릴리스
    url: https://github.com/dnotitia/akb/releases/tag/backend-v0.15.0
  - label: 기존 설치의 PostgreSQL 전환 PR
    url: https://github.com/dnotitia/akb/pull/450
  - label: 하이브리드 검색 부분 응답 PR
    url: https://github.com/dnotitia/akb/pull/694
  - label: BM25 인덱스 개선 릴리스
    url: https://github.com/dnotitia/akb/releases/tag/backend-v0.16.0
  - label: GBrain GitHub 저장소
    url: https://github.com/garrytan/gbrain
  - label: AKB의 OKF 내보내기 가이드
    url: https://github.com/dnotitia/akb/blob/main/docs/guides/exporting-a-vault-to-open-knowledge-format.md
---

## 원본 변경을 따라가는 AKB Flow

원본 하나가 바뀌면 그 문서를 근거로 정리한 여러 글도 다시 살펴야 합니다. 출처마다 자료를 읽는 방식은 달랐지만, 작업을 언제 실행하고 실패 뒤 어떻게 이어갈지는 공통으로 처리할 수 있었습니다. 수집과 갱신을 플러그인으로 나누고, 예약과 재처리는 한 엔진에서 관리하도록 설계했습니다.

실행 한도 때문에 일부 갱신을 시작하지 못하면 남은 작업을 저장하고, 엔진을 재시작해도 이미 기록한 실행은 중복해서 만들지 않게 했습니다. 두 개발 워크스페이스에서 같은 플러그인을 써도 각 팀의 인증 정보와 정책이 적용되는 것을 검증했습니다.

## 문서 수정안 검토와 반영

지금 쓰는 안내의 주소는 바뀌어야 하지만, 과거 장애 기록에 있는 주소는 그날의 상황을 설명합니다. AKB Works에서 에이전트가 근거와 함께 수정안을 제안하고, 승인 권한을 가진 사람이 검토한 뒤 문서에 반영하도록 만들었습니다. 검토 중에 실행 환경이 바뀌어도 진행 상태를 저장해 이어갈 수 있게 했습니다. 운영 매뉴얼 복제본으로 시험했을 때 현행 링크는 갱신하고 과거 기록은 보존했습니다.

## 문서 버전과 변경 이력

여러 에이전트가 서로 다른 문서를 쓰더라도 공용 Git 작업 공간에서는 차례를 기다렸습니다. PostgreSQL에서는 같은 문서나 경로의 변경만 순서를 맞추고, 현재 버전과 이력을 한 번에 기록하도록 설계했습니다. 문서 이름이나 경로가 바뀌어도 ID는 유지됩니다. 신규 설치의 기본 저장소로 릴리스했고, 기존 설치에는 문서 버전과 접근 권한을 검증한 뒤 전환하는 절차를 개발했습니다.

## 색인을 정리하는 동안에도 검색할 수 있게

문서를 대량 삭제한 뒤 키워드 색인(BM25)을 정리하는 동안 검색 요청까지 대기했습니다. 정리를 색인 페이지 단위로 쪼개 페이지 사이에 잠금을 풀도록 바꿨습니다. 그 사이 새 문서가 추가돼도 검색 통계가 틀어지지 않도록, 재집계로 확인한 증감분만 반영하게 했습니다.

문서 100만 건 중 80만 건을 삭제한 뒤 색인을 정리하는 재현 시험에서, 정리 도중 시작한 검색에 걸린 시간은 **2.86초에서 1밀리초**로 줄었습니다. [측정 조건과 회귀 테스트를 담은 PR](https://github.com/dnotitia/akb/pull/690#measured)
{: #akb-vacuum-result .project-note }
