---
title: Serverless applications and delivery pipeline
summary: Full-stack serverless applications, vendor APIs, and scheduled jobs for a law firm, defined in AWS CDK and released through GitHub Actions with automatic test deploys and manual prod deploys.
kind: work
employer: Lotane & Associates
role: Designed, built, and deployed the applications and their pipeline
areas: [cloud]
stack: [AWS CDK (TypeScript), AWS Lambda (Python), API Gateway, DynamoDB, S3, GitHub Actions]
order: 1
featured: true
diagram:
  caption: Every change goes through review and tests; test deploys automatically and prod needs a manual action.
  rows:
    - nodes:
        - { title: Pull request, detail: code review · unit tests }
    - nodes:
        - { title: GitHub Actions, detail: CI and deploy workflows, emphasis: primary }
    - nodes:
        - { title: Test, detail: deployed on merge }
        - { title: Prod, detail: manual deploy, emphasis: human }
---

## What I built

- **Full-stack serverless applications** for the firm's internal systems.
- **APIs for vendors**, including APIs that third-party AI agents call, and integrations that keep data consistent across systems.
- **Scheduled jobs** that run the firm's recurring processing.
- **Infrastructure as code** for all of it in AWS CDK with TypeScript. Lambda functions are written in Python, chosen for its first-class AWS SDK, boto3.

## Delivery

- A GitHub Actions pipeline runs code review checks and unit tests on every change.
- Merges deploy automatically to a test environment. Prod deploys require a manual action.
- The pipeline's permissions are configured in AWS and GitHub Actions.

## Scale

The firm's AWS environment spans 5+ accounts, 20+ DynamoDB tables, and 15+ S3 buckets.

## About this write-up

The code belongs to my employer. This page describes the design at a high level and leaves out firm data, resource names, and account details.
