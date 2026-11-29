---
title: personal-mcp
summary: A remote MCP server that gives Claude Code exact, versioned memory, running serverless on AWS with Cognito sign-in.
kind: personal
status: in-progress
areas: [ai, cloud, security]
stack: [MCP, AWS Lambda (Python), API Gateway, Cognito, DynamoDB, S3, KMS, AWS CDK]
repo: https://github.com/nathan-a-reed/personal-mcp
featured: true
order: 2
diagram:
  caption: Each stage deploys four stacks in order. Auth and Data are stateful and retained in prod.
  rows:
    - nodes:
        - { title: Claude Code, detail: MCP client }
      connector: OAuth 2 sign-in
    - nodes:
        - { title: Domain, detail: certificate and API domain }
        - { title: Auth, detail: Cognito user pool }
    - nodes:
        - { title: Api, detail: HTTP API · MCP function · alarms, emphasis: primary }
    - nodes:
        - { title: Data, detail: KMS key · DynamoDB · S3 }
---

## What it does

personal-mcp is a remote Model Context Protocol server that gives Claude Code extra tools for coding work. It supports multiple users, who sign in through Cognito.

- **Memory bank (live).** Stores records in folders and returns them exactly as written, with version history, conditional updates, soft deletes and restores, and keyword search.
- **Confluence section editing (planned).** Reads and replaces one section of a page, so a small edit does not cost a full-page read.

## How it is built

- The MCP server is a Python Lambda function behind an API Gateway HTTP API.
- Records live in DynamoDB, with large bodies in S3, both encrypted with a customer managed KMS key.
- Infrastructure is AWS CDK in TypeScript, split into Domain, Auth, Data, and Api stacks. Stateful stacks are retained in prod and destroyed with the stage in test.

## Delivery

Every pull request runs format, lint, type checks, tests, and `cdk synth` for both the CDK app and the Python functions. A merge to `main` deploys to test and runs a smoke test; prod deploys are started manually. GitHub Actions authenticate to AWS through OIDC roles, so no AWS keys are stored in GitHub.
