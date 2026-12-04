---
layout: project-case
title: Tibero Active Storage
description: Tibero·ZetaData의 분산 스토리지 백엔드를 개발하며 무중단 백업을 설계하고, 블록 정합성 검증을 기존보다 약 53배 빠르게 했습니다.
case_intro: Tibero Active Storage(TAS)는 Tibero와 ZetaData의 DB 스토리지를 관리하는 분산 스토리지 백엔드입니다. 5인 팀에서 DB 운영 중 백업할 수 있도록 기능을 개발하고, 블록 정합성 검증 방식을 개선했습니다.
featured_order: 4
comparison:
  summary: TAS의 DB 스토리지 관리는 Oracle ASM, ZetaData의 DB·스토리지 통합 구성은 Oracle Exadata와 비슷합니다.
  context: TAS는 Oracle ASM처럼 데이터베이스가 사용하는 저장 공간을 관리합니다. TAS가 쓰이는 ZetaData는 Oracle Exadata처럼 DB 서버와 스토리지 서버를 묶어 제공하는 제품입니다.
sources:
  - label: Tibero ZetaData 제품 문서
    url: https://docs.tibero.com/zetadata.en/introduction
  - label: CV의 프로젝트 기록
    url: /cv/#projects
  - label: Oracle ASM 공식 문서
    url: https://docs.oracle.com/en/database/oracle/oracle-database/26/ostmg/asm-intro.html
  - label: Oracle Exadata 제품 소개
    url: https://www.oracle.com/engineered-systems/exadata/
---

## 복제 볼륨을 이용한 무중단 백업

운영 중인 데이터베이스를 백업 때문에 멈출 수는 없었습니다. DB는 운영 볼륨을 계속 쓰고 백업은 복제 볼륨을 읽도록, 스토리지에 이미 있던 볼륨 복제 기능을 활용해 무중단 백업 경로를 설계·구현했습니다.

## 블록 정합성 검증

블록 데이터가 서로 일치하는지 확인하는 데 걸리는 시간을 줄여야 했습니다. 블록별 해시를 트리로 묶어 상위 해시부터 비교하고, 값이 다른 구간을 내려가며 확인할 수 있게 했습니다. 이 검증 경로에 경량 머클 트리와 비암호학적 해시를 적용해 기존 방식 대비 검증 속도를 약 53배 높였습니다.

## 고객 환경 대응

고객마다 설치된 바이너리와 운영 환경이 달라 장애를 조사할 때는 실제 배포된 조합부터 확인해야 했습니다. 각 환경에서 발생한 스토리지 문제를 분석하고 개선 패치를 만들어 배포했습니다.

## DBMS 패치 관리와 배포 자동화

DBMS 버전이 여러 갈래로 나뉘면 각 패치가 어떤 버전에 적용됐고 다른 패치와 어떻게 합쳐졌는지 추적하기 어려워집니다. 별도의 7인 TF에서 개발을 이끌며 패치 생성·병합 규칙과 관계를 저장하는 구조를 설계했습니다. 새 규칙으로 기존 패치 정보 3만 8천 건을 이관했습니다.
