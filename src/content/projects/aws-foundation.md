---
title: aws-foundation
summary: The AWS Organization baseline every project builds on, covering accounts, guardrails, deployment roles, DNS, and budgets, defined in CDK.
kind: personal
status: live
areas: [cloud, security]
stack: [AWS CDK, TypeScript, AWS Organizations, IAM Identity Center, CloudTrail, Route 53, GitHub Actions]
repo: https://github.com/nathan-a-reed/aws-foundation
order: 4
featured: true
diagram:
  caption: Workloads read shared values from SSM parameters under /foundation/ and never reference foundation resources directly.
  rows:
    - nodes:
        - { title: Management account, detail: organization · trail · budgets }
    - nodes:
        - { title: Test account, detail: baseline stack, emphasis: primary }
        - { title: Prod account, detail: baseline stack, emphasis: primary }
      connector: /foundation/ parameters
    - nodes:
        - { title: Applications, detail: read zone and identity values from SSM }
---

## What it manages

- Service control policies and an organization CloudTrail trail
- Budgets and cost anomaly detection across every account
- GitHub OIDC deployment roles for each application repository
- Hosted zones for `nathanreed.dev` and `test.nathanreed.dev`
- SSM parameters under `/foundation/` that applications read at deploy time

## Key decisions

- **One OIDC role per repository and account.** Each role trusts only its repository's immutable OIDC subject and can only assume the CDK bootstrap roles, so no AWS keys are stored in GitHub.
- **Guardrails on the workloads organizational unit.** Service control policies deny leaving the organization, changing the trail, root user actions, and actions outside `us-east-1` other than global services.
- **A small contract for applications.** Applications depend on a handful of SSM parameters, not on another repository's stacks.
- **Decisions are recorded as ADRs** in the repository.
