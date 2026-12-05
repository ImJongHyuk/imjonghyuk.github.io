---
layout: project-case
title: Tibero Active Storage
description: Tibero와 ZetaData에서 DB를 멈추지 않고 백업하는 경로를 설계하고, 블록 데이터 검증을 기존 방식보다 약 53배 빠르게 했습니다.
case_intro: Tibero Active Storage(TAS)는 Tibero와 ZetaData에서 데이터베이스가 쓰는 디스크를 관리합니다. 5인 팀에서 운영 중인 DB를 멈추지 않고 백업하는 경로를 설계·구현했고, 저장된 블록 데이터가 서로 일치하는지 확인하는 방식도 개선했습니다.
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

백업을 위해 고객의 데이터베이스를 멈출 수는 없었습니다. 스토리지의 볼륨 복제 기능을 활용해 DB는 운영 볼륨을 계속 쓰고, 백업은 별도 복제 볼륨을 읽도록 경로를 설계·구현했습니다.

## 블록 정합성 검증

데이터가 같은지 확인할 때 모든 블록을 하나씩 대조하면 시간이 길어집니다. 블록별 해시를 머클 트리로 묶어 큰 구간부터 비교하고, 값이 다른 구간만 내려가며 확인하도록 설계했습니다. 검증에 맞는 경량 해시를 적용해, 기존 방식과 비교한 시험에서 검증 속도가 약 53배 빨라졌습니다.
