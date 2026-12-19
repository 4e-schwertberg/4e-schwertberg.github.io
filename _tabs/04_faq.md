---
layout: page
title: FAQ
order: 4
permalink: /faq/
icon: "fas fa-question-circle"
---

{% if site.data.faq %}
{% for question in site.data.faq %}
<details class="card mb-3 faq-item">
  <summary class="card-body"><h5 class="card-title"><b>{{ question.q }}</b></h5></summary>
  <div class="card-body pt-0">{{ question.a | markdownify }}</div>
</details>
{% endfor %}
{% endif %}
