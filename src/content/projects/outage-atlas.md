---
title: Outage Atlas
summary: A searchable, structured library of public software postmortems that engineers can question and filter, with answers that cite the original reports.
kind: personal
status: planning
areas: [ai, data]
stack: [Amazon Bedrock, Python, TypeScript, React, AWS CDK]
repo: https://github.com/nathan-a-reed/outage-atlas
featured: true
order: 3
---

## The idea

Incident postmortems are some of the most useful engineering writing there is, and they are scattered across company blogs and status pages. Outage Atlas turns them into structured records that engineers can question, filter, and subscribe to. Every answer cites the reports it draws from.

## What it will show

- Data pipelines over a real, changing dataset of public postmortems
- LLM-based extraction of structured fields from unstructured incident reports
- Retrieval, with answers that cite their sources
- Measured evaluation of extraction and answer quality

## Scope

Outage Atlas needs no access to anyone's code or repositories. Users describe what they care about in plain text.
