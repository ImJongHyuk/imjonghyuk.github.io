---
layout: page
permalink: /blog/
title: Re:Notes
published: false
nav_title: Writing
nav: true
nav_order: 4
portfolio_heading: true
description: 시스템을 만들며 내린 결정, 일하고 살아가며 생각이 바뀐 순간을 씁니다.
pagination:
  enabled: true
  collection: posts
  permalink: /page/:num/
  per_page: 10
  sort_field: date
  sort_reverse: true
  trail:
    before: 1
    after: 3
---

{% assign posts = paginator.posts | default: site.posts %}
<ul class="writing-list">
  {% for post in posts %}
    <li>
      <time datetime="{{ post.date | date: '%Y-%m-%d' }}">{{ post.date | date: '%Y.%m.%d' }}</time>
      <div>
        <a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a>
        {% if post.description %}<p>{{ post.description | escape }}</p>{% endif %}
      </div>
    </li>
  {% endfor %}
</ul>

{% include pagination.liquid %}

{% capture archive_links %}
  {% for category in site.display_categories %}
    {% if site.categories[category] %}
      <li><a href="{{ category | slugify | prepend: '/blog/category/' | append: '/' | relative_url }}">{% if category == 'talks' %}일과 삶{% else %}{{ category }}{% endif %}</a></li>
    {% endif %}
  {% endfor %}
  {% for tag in site.display_tags %}
    {% if site.tags[tag] %}
      <li><a href="{{ tag | slugify | prepend: '/blog/tag/' | append: '/' | relative_url }}">{{ tag }}</a></li>
    {% endif %}
  {% endfor %}
{% endcapture %}
{% assign archive_links = archive_links | strip %}
{% if archive_links != blank %}
  <nav class="writing-archive-links" aria-label="Post archives">
    <ul>{{ archive_links }}</ul>
  </nav>
{% endif %}
