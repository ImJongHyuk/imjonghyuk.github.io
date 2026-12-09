---
layout: project-case
title: AKB
description: 원본 자료가 바뀌면 관련 문서를 갱신하는 AKB Flow를 만들었습니다. 검토한 수정안을 문서에 반영하는 AKB Works의 실행 구조도 설계했습니다.
case_intro: AKB는 여러 AI 에이전트가 팀 문서를 함께 읽고 쓰는 지식베이스입니다. 원본 자료의 변경을 확인해 관련 문서를 갱신하는 AKB Flow를 처음부터 설계하고 구현했습니다. AKB Works의 초기 설계를 맡았고, 수정안을 검토하고 권한을 확인한 뒤 문서에 반영하도록 실행 구조를 만들었습니다. 공개 AKB에서는 신규 설치의 기본 저장소를 PostgreSQL로 바꿔 릴리스하고, 기존 문서 이력과 권한을 옮기는 절차를 개발했습니다.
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

원본 하나가 바뀌어도 갱신할 문서는 여럿일 수 있습니다. 출처에서 자료를 모으는 일과 문서를 갱신하는 일은 플러그인으로 나눴습니다. 작업을 언제 실행할지, 중단되면 어디서부터 이어갈지는 공통 엔진이 맡습니다. 새 출처를 추가해도 같은 실행 규칙을 쓸 수 있습니다.

실행 한도에 걸려 시작하지 못한 작업은 저장해 뒀다가 이어갑니다. 엔진을 다시 켜도 이미 실행을 기록한 작업은 중복 등록하지 않도록 했습니다. 두 개발 워크스페이스에서 같은 플러그인을 실행해 각 환경의 인증 정보와 정책이 따로 적용되는 것을 확인했습니다.

## 문서 수정안 검토와 반영

에이전트가 제안한 변경은 검토한 문서의 특정 버전에만 유효합니다. 수정안을 만드는 역할과 문서를 쓰는 역할을 나누고, 반영 직전에 승인과 문서 버전을 다시 확인하도록 구현했습니다. 검토를 기다리다 실행 환경이 바뀌어도 저장된 진행 상태에서 이어갈 수 있습니다.

운영 매뉴얼 복제본 시험에서 별도의 자동 검토를 거쳐 현행 링크만 바뀌고 과거 장애 기록은 그대로 남았습니다. 기준 문서에 편집자 메모만 추가한 경우에는 검토 결과를 기록하고 매뉴얼의 본문과 버전을 유지했습니다.

## 문서 버전과 변경 이력

공용 Git 작업 공간에서는 여러 에이전트가 서로 다른 문서를 써도 차례를 기다렸습니다. PostgreSQL에서는 같은 문서나 경로에 쓰는 요청만 충돌을 조정하고, 현재 버전과 변경 이력을 한 트랜잭션에 기록하도록 설계했습니다. 신규 설치에는 기본 저장소로 릴리스했고, 기존 설치에는 문서 버전과 접근 권한을 검증한 뒤 전환하는 절차를 개발했습니다.

## 색인을 정리하는 동안에도 검색할 수 있게

문서를 대량 삭제한 뒤 키워드 색인(BM25)을 정리하는 동안 검색 요청까지 대기했습니다. 정리를 색인 페이지 단위로 쪼개 페이지 사이에 잠금을 풀도록 바꿨습니다. 그 사이 새 문서가 추가돼도 검색 통계가 틀어지지 않도록, 재집계로 확인한 증감분만 반영하게 했습니다.

문서 100만 건 중 80만 건을 삭제한 뒤 색인을 정리하는 재현 시험에서, 정리 도중 시작한 검색에 걸린 시간은 **2.86초에서 1밀리초**로 줄었습니다. [측정 조건과 회귀 테스트를 담은 PR](https://github.com/dnotitia/akb/pull/690#measured)
{: #akb-vacuum-result .project-note }
