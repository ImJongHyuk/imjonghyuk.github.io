---
layout: page
permalink: /repositories/
title: Repositories
portfolio_heading: true
---

{% assign projects = site.projects | sort: 'featured_order' %}
{% include project_summaries.liquid projects=projects %}
