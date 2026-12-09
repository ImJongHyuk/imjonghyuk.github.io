---
layout: page
title: Projects
permalink: /projects/
portfolio_heading: true
description: 기업 문서가 AI에 전달되고 갱신되는 과정부터, 운영 중인 데이터를 백업하고 복구하는 스토리지까지 맡아 개발했습니다.
nav: true
nav_order: 3
---

{% assign projects = site.projects | sort: 'featured_order' %}
{% include project_summaries.liquid projects=projects %}
