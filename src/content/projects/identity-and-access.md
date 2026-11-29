---
title: Multi-account identity and access on AWS
summary: Least-privilege access across a law firm's AWS accounts, with Cognito and Microsoft Entra ID OAuth 2 in front of its APIs and centralized logging for redaction and retention.
kind: work
employer: Lotane & Associates
role: Set up and maintain access, identity, and logging
areas: [security, cloud]
stack: [AWS IAM, AWS KMS, Amazon Cognito, Microsoft Entra ID, API Gateway, OAuth 2]
order: 7
---

## Access across accounts

- The firm's workloads run across 5+ AWS accounts. I manage user and service permissions, including cross-account access, with least-privilege IAM policies.
- KMS keys encrypt the data.
- The accounts are locked down, with centralized logging layers that redact sensitive values and apply retention and deletion policies.

## Identity for applications and APIs

- **Microsoft Entra ID** handles sign-in for more than four applications, with front-end sign-in and back-end authorization through API Gateway HTTP APIs.
- **Amazon Cognito** secures 50+ API endpoints. Machine-to-machine app clients use the OAuth 2 client credentials flow so services can call each other.
- REST APIs use TLS throughout.

## Policy and compliance

I drafted the firm's cybersecurity policies and maintain its HIPAA security guidelines. I am also working with a vendor toward SOC 2 compliance, which is in progress.

## About this write-up

This page describes the approach at a high level. It leaves out account details, policies, resource names, and anything else that would describe the firm's security configuration.
