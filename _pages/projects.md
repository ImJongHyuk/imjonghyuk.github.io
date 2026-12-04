---
layout: page
title: Projects
permalink: /projects/
portfolio_heading: true
description: 문서 저장과 검색, 데이터 파이프라인, 데이터베이스 스토리지에서 맡았던 작업입니다.
nav: true
nav_order: 3
---

{% assign projects = site.projects | sort: 'featured_order' %}
{% include project_summaries.liquid projects=projects %}
