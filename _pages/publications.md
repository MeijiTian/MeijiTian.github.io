---
layout: page
permalink: /publications/
title: Publications
description: publications by categories in reversed chronological order. * denotes the co-first author.
years: [2027, 2026, 2025, 2024, 2023, 2022]
nav: true
nav_order: 1
---


<!-- _pages/publications.md -->
<div class="publications">
{% include pub_filter.html %}

{%- for y in page.years %}
  <h2 class="year">{{y}}</h2>
  {% bibliography -f papers -q @*[year={{y}}]* %}
{% endfor %}

<div class="pub-empty-state" hidden>No matching publications found. <button type="button" class="pub-reset-btn">Reset filters</button></div>
</div>
