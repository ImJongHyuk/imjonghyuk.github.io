---
layout: page
permalink: /publications/
title: Publications
description: Research papers and patents.
portfolio_heading: true
nav: true
nav_order: 2
---

{% include bib_search.liquid %}

<p class="publication-total">{% bibliography_count %} publications and patents</p>

<div class="publications">

{% bibliography %}

</div>
