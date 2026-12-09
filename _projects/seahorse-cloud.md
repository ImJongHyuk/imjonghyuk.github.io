---
layout: project-case
title: Seahorse Cloud
description: 스토리지에 올린 파일을 RAG에 연결하는 문서 처리 엔진 vsync를 설계·개발하고, 업로드와 문서 처리를 따로 확장할 수 있게 했습니다.
case_intro: Seahorse Cloud는 오브젝트 스토리지에 올린 파일을 처리해 관리형 벡터 DB에 자동으로 색인하는 RAG SaaS입니다. 문서의 본문과 표, 그림을 읽는 엔진 vsync를 설계하고 개발했습니다. 3인 팀에서 파일을 받는 부분과 문서를 처리하는 부분을 분리해 필요한 쪽의 용량을 따로 늘릴 수 있게 했습니다. SaaS에서 검증한 버전을 고객망에도 설치할 수 있도록 2인 팀에서 배포 자동화를 이끌었습니다.
featured_order: 1
comparison:
  summary: 관리형 벡터 DB는 Pinecone Database, 파일 처리 자동화는 Pinecone Assistant와 유사합니다.
  context: 관리형 벡터 DB(VDBaaS)는 Pinecone Database, 업로드한 문서의 분할과 임베딩을 자동화하는 과정은 Pinecone Assistant와 비교할 수 있습니다.
sources:
  - label: Seahorse Platform의 문서 처리 흐름
    url: https://www.dnotitia.com/products/platform
  - label: CV의 프로젝트 기록
    url: /cv/#projects
  - label: Pinecone Database 공식 문서
    url: https://docs.pinecone.io/guides/get-started/overview
  - label: Pinecone Assistant 공식 문서
    url: https://docs.pinecone.io/guides/assistant/overview
---

## vsync에서 문서의 맥락을 보존하기

가상의 수수료표에서 ‘65,000원’만 찾으면 무슨 수수료인지 알 수 없습니다. ‘총톤수 50톤 미만 선박의 검사 수수료 65,000원’이라고 나오면 어느 선박에 적용되는 금액인지도 알 수 있습니다.
{: #vsync-example .project-note }

vsync에서는 표의 각 행을 색인할 때 원문의 열 머리글도 넣었습니다. 보고서 본문에는 어느 장과 절에서 나온 내용인지 남겼습니다. 스캔 문서는 페이지 배치부터 파악하고, CSV와 JSON은 행과 필드를 직접 읽도록 설계했습니다.

한국어 공시 문서 3종을 대상으로 문서마다 모의 질문 20개로 검색을 시험했습니다. 제목 계층을 활용했을 때 상위 5개 검색 결과에서 답의 근거를 하나라도 찾은 질문의 비율은 문서 평균 73%에서 87%로 올랐습니다. 한 문서에서는 90%에서 80%로 낮아졌습니다.

{% assign technical_note = site.posts | where: 'url', '/blog/2026/vsync-table-context/' | first %}
{% if technical_note %}
[문서별 결과와 표의 머리글을 남긴 방법]({{ technical_note.url | relative_url }})을 기술 노트에 정리했습니다.
{% endif %}

## 파일 수신과 문서 처리를 따로 확장하기

파일을 받는 일은 전송량에, 문서를 읽고 임베딩하는 일은 연산량에 영향을 받습니다. S3 호환 게이트웨이에서 저장소별 연동을 분리하고 임베딩 작업을 Kafka로 넘겨, 두 시스템의 용량을 따로 늘릴 수 있게 했습니다. 대량 업로드가 들어와도 다른 저장소의 파일이 계속 처리되도록 문서 작업을 저장소별로 배분했습니다.

한 쪽의 판독 실패 때문에 문서 전체가 검색에서 빠지는 경우에는 복구 범위를 페이지 단위로 줄였습니다. 읽은 부분은 먼저 색인하고, 실패한 페이지만 다시 읽어 결과에 합쳤습니다.

## 검색을 유지하면서 원본 보존 기한 지키기

검색용 색인을 계속 쓰면서 보존 기한이 지난 원본을 삭제할 수 있게 했습니다. 본문과 첨부의 색인이 끝났는지를 확인하고, 그사이 같은 경로에 올라온 새 파일은 버전을 대조해 보호했습니다. 이메일 처리 시험에서는 첨부가 색인되지 않으면 원본이 남는 것을 확인했습니다.

## 같은 버전을 SaaS와 고객망에 배포하기

고객망마다 스토리지와 인증 설정은 달랐습니다. 2인 팀에서 환경별 설정을 공통 배포 절차와 분리하고, Kubernetes 오퍼레이터와 서비스를 한 도구에서 배포하게 했습니다. 신규 클러스터 등록·배포를 분 단위로 단축했고, 수작업 명령 수를 90% 줄였습니다. 고객망에 설치하는 절차를 현장 담당자에게 인계했습니다.
