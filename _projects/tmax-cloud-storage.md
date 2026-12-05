---
layout: project-case
title: Tmax Cloud Block Storage
description: Ceph 기반 클라우드 스토리지 개발에 참여해, 장애 뒤 가상 머신을 복제 디스크에 다시 연결하는 복구 경로를 설계·구현했습니다.
case_intro: Tmax Cloud의 가상 머신에 디스크를 제공하는 Ceph 기반 블록 스토리지를 6인 팀에서 새로 개발했습니다. 가상 머신의 디스크 연결과 복제 설정을 구현했고, 장애가 나면 복제본을 다시 사용할 수 있도록 재해 복구를 설계·구현했습니다. 이후 Dell PowerFlex 연동을 개발해 다른 스토리지도 가상 머신에 연결할 수 있게 했습니다.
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

장애 뒤 복제본이 남아 있어도 어느 가상 머신이 어느 디스크를 다시 써야 하는지 클라우드가 알아야 합니다. Ceph는 볼륨을 복제하지만, 가상 머신과 디스크의 연결 정보는 클라우드가 따로 관리했습니다. 복제 상태를 확인한 뒤 연결 정보를 함께 복구하도록 설계해, 가상 머신이 올바른 복제본을 다시 연결할 수 있게 했습니다.

## 여러 스토리지 백엔드 지원

Ceph와 Dell PowerFlex는 디스크를 만들고 연결하는 방식이 달랐습니다. PowerFlex 연동을 개발하면서 제품별 동작을 연동 계층에 두고, 클라우드에서는 기존의 디스크 생성·연결 흐름을 쓸 수 있게 했습니다.
