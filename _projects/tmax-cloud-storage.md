---
layout: project-case
title: Tmax Cloud Block Storage
description: Ceph 기반 블록 스토리지 백엔드를 새로 개발하고, 복제 데이터와 볼륨 연결 정보가 어긋나지 않도록 재해 복구 로직을 설계했습니다.
case_intro: Tmax Cloud의 IaaS에서 가상 머신에 디스크를 연결할 수 있도록 Ceph 기반 블록 스토리지 백엔드를 새로 개발했습니다. 6인 팀에서 볼륨 연결·미러링 API와 재해 복구 로직을 맡았습니다.
featured_order: 3
comparison:
  summary: Amazon EBS처럼 가상 머신에 연결하는 블록 스토리지입니다.
  context: 가상 머신에 블록 볼륨을 연결해 디스크로 쓰는 점은 Amazon EBS와 같습니다.
sources:
  - label: CV의 프로젝트 기록
    url: /cv/#projects
  - label: Ceph RBD 미러링 문서
    url: https://docs.ceph.com/en/latest/rbd/rbd-mirroring/
  - label: Amazon EBS 볼륨 공식 문서
    url: https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes.html
---

## 복제와 재해 복구

장애가 났을 때 복제본이 살아 있어도 가상 머신이 그 볼륨에 다시 연결할 수 있어야 복구가 끝납니다. 그래서 Ceph의 복제 상태와 클라우드가 관리하는 볼륨 연결 정보를 함께 맞추는 복구 로직을 설계·구현했습니다. 정상 운영 때 사용하는 볼륨 연결 API와 Ceph 미러링 설정 API도 개발했습니다.

## 여러 스토리지 백엔드 지원

기존 클라우드에서 Dell PowerFlex도 선택할 수 있도록 연동 컨트롤러를 개발했습니다. 클라우드의 볼륨 관리 흐름을 PowerFlex의 블록 디바이스·VM 연결 API에 맞추고, 여러 요청이 겹쳐도 토큰 만료를 처리할 수 있도록 인증 토큰 갱신 방식을 설계했습니다.

## 빌드와 배포 개선

운영 환경에서 지원하는 스토리지 종류가 달라 바이너리 배포 방식도 손봤습니다. Gradle 의존성을 정리한 뒤 기존 빌드와 비교했을 때 전체 빌드 속도는 3.2배로 높아졌고, 배포 바이너리 크기는 41.4% 줄었습니다. VM 이미지 검증 경로도 개선했습니다.

별도 프로젝트에서는 백엔드 서비스마다 데이터 접근 코드와 API 문서 생성 코드를 반복해 작성하는 문제를 다뤘습니다. 두 기능을 공통 라이브러리로 옮겨 서비스별 코드가 줄고 같은 문서 생성 방식을 쓰도록 개발을 이끌었습니다.
