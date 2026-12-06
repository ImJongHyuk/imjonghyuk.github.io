---
layout: project-case
title: Seahorse Cloud
description: 스토리지에 올린 파일을 RAG에 연결하는 문서 처리 엔진 vsync를 설계·개발하고, 업로드와 문서 처리를 따로 확장할 수 있게 했습니다.
case_intro: Seahorse Cloud는 오브젝트 스토리지에 올린 파일을 읽고 임베딩해 관리형 벡터 DB에 색인하는 RAG SaaS입니다. 본문·표·그림을 읽는 엔진 vsync를 설계·개발했고, 3인 팀에서 파일을 받는 게이트웨이와 문서 처리 경로를 개발했습니다. 2인 팀에서 배포 자동화를 이끌어 SaaS에서 검증한 버전을 고객망에도 설치할 수 있게 했습니다.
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

표를 읽을 때는 숫자가 어느 행과 열에 놓였는지가 의미를 결정합니다. 보고서 본문에서도 제목과 장·절이 빠지면 같은 문장을 다른 맥락으로 읽을 수 있습니다. vsync는 스캔 문서의 페이지 배치를 파악해 본문·표·그림을 읽고, CSV·JSON은 행과 필드를 직접 읽도록 설계했습니다. 읽는 방식은 나누되, 검색에 필요한 문맥을 함께 담아 같은 색인 단계로 보냈습니다.

가상의 수수료표로 예를 들면, 검색 결과에 ‘65,000원’만 나오는 경우와 ‘총톤수 50톤 미만 선박의 검사 수수료 65,000원’이 함께 나오는 경우의 차이입니다.
{: #vsync-example .project-note }

한국어 공시 문서 3종에 모의 질문을 20개씩 사용했습니다. 제목 계층으로 문맥을 보강한 뒤, 상위 5개 검색 결과 중 하나 이상에서 답의 근거를 찾은 질문의 비율은 문서 평균 73%에서 87%로 올랐습니다. 한 문서에서는 이 비율이 낮아졌습니다.

{% assign technical_note = site.posts | where: 'url', '/blog/2026/vsync-table-context/' | first %}
{% if technical_note %}
[문서별 결과와 표의 머리글을 남긴 방법]({{ technical_note.url | relative_url }})을 기술 노트에 정리했습니다.
{% endif %}

## 파일 수신과 문서 처리를 따로 확장하기

고객마다 쓰는 저장소가 달랐고, 파일이 몰리는 시점과 문서 처리에 연산이 많이 필요한 시점도 달랐습니다. S3 호환 게이트웨이에서 저장소별 연동을 분리하고, 임베딩 작업은 Kafka로 넘겨 파일 수신과 처리를 각각 확장할 수 있게 했습니다. 한 저장소의 대량 업로드가 다른 저장소의 처리를 밀어내지 않도록 작업 순서도 저장소별로 나눴습니다.

다시 처리할 범위도 줄였습니다. 56쪽짜리 PDF에서 한 쪽을 읽지 못하면 문서 전체가 검색에 나오지 않는 사례가 있었습니다. 읽은 페이지부터 색인하고, 실패한 페이지만 다른 방식으로 읽어 검색에 반영되도록 했습니다.

## 검색을 유지하면서 원본 보존 기한 지키기

원본은 보존 기한이 지나면 지우고, 이미 만든 색인은 검색에 쓸 수 있도록 정책을 구현했습니다. 파일을 지우기 전에 본문과 첨부가 모두 색인됐는지 확인하고, 같은 경로에 새 파일이 올라왔으면 업로드 버전을 대조해 보호했습니다. 이메일 처리 시험에서는 첨부 하나라도 색인에 실패하면 원본이 남는 것을 확인했습니다.

## 같은 버전을 SaaS와 고객망에 배포하기

고객망마다 스토리지와 인증 설정은 달랐습니다. 2인 팀에서 환경별 설정을 공통 배포 절차와 분리하고, Kubernetes 오퍼레이터와 서비스를 한 도구에서 배포하게 했습니다. 신규 클러스터 등록·배포를 분 단위로 단축했고, 수작업 명령 수를 90% 줄였습니다. 고객망에 설치하는 절차를 현장 담당자에게 인계했습니다.
