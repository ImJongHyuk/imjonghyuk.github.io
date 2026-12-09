---
layout: project-case
title: Tmax Cloud Block Storage
description: Ceph 기반 블록 스토리지를 개발하고, 장애 뒤 가상 머신이 올바른 복제 디스크를 다시 쓸 수 있도록 재해 복구를 설계·구현했습니다.
case_intro: 6인 팀에서 Tmax Cloud의 가상 머신에 디스크를 제공하는 Ceph 기반 블록 스토리지를 새로 개발했습니다. 디스크 연결과 복제 설정을 맡았고, 장애가 나면 가상 머신이 올바른 복제 디스크를 다시 쓰도록 복구 기능을 설계하고 구현했습니다. 이후 Dell PowerFlex를 기존 디스크 관리 흐름에 연결했습니다.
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

장애 뒤에는 디스크 복제본이 있어도 어느 가상 머신에 연결해야 할지 알아야 합니다. Ceph는 데이터를 복제하고 클라우드는 디스크 연결 정보를 관리합니다. 복제 상태를 확인하고 클라우드의 연결 정보까지 복구해, 가상 머신이 올바른 복제본을 쓰도록 했습니다.

## 여러 스토리지 백엔드 지원

Ceph와 Dell PowerFlex는 디스크를 만들고 연결하는 방식이 달랐습니다. PowerFlex 연동을 개발하면서 제품별 동작을 연동 계층에 두고, 클라우드에서는 기존의 디스크 생성·연결 흐름을 쓸 수 있게 했습니다.
