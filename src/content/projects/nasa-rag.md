---
title: NASA RAG
summary: Reviews C code against NASA's coding rules and returns findings that cite the rule they come from.
kind: personal
status: planning
areas: [ai]
stack: [Amazon Bedrock, Python, TypeScript, React, AWS CDK]
repo: https://github.com/nathan-a-reed/nasa-rag
featured: true
order: 4
---

## The idea

NASA publishes coding rules for safety-critical C. NASA RAG retrieves the relevant rules for a piece of code and reports findings that cite the rule each one comes from, so a reviewer can check the reasoning against the source.

## Approach

- Retrieval over public NASA documentation with Amazon Bedrock
- Findings grounded in cited rules rather than the model's general knowledge
