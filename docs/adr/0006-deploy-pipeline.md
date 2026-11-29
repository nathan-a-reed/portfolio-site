# 0006: Deploy pipeline

## Status

Accepted

## Context

`CONTRIBUTING.md` makes a merge to `main` deploy to test and limits prod to a manual deploy from `main`. `docs/standards/security.md` requires OIDC instead of stored AWS keys and prod deploys through a GitHub environment restricted to `main`. The site's performance target is a Lighthouse score of 95 or higher in every category on mobile, and smoke tests must run after each deploy.

## Decision

- **Two workflows, matching `aws-foundation` and `personal-mcp`:** `Deploy test` on every push to `main`, and `Deploy prod`, started manually and run only when the ref is `main`.
- **Each workflow has a deploy job and a verify job.** The deploy job builds the site with the environment's `SITE_ENV`, assumes the repository's deployment role through OIDC, and runs `cdk deploy`, which uploads the build and invalidates cached HTML. The verify job holds no AWS credentials. It runs the Playwright smoke tests (`--grep @smoke`) and Lighthouse CI against the deployed URL.
- **Lighthouse CI (`@lhci/cli`, development dependency)** audits every page three times on mobile and fails if the median score of any category is below 95. In test, the `is-crawlable` audit is skipped because test is deliberately `noindex`.
- **Account IDs and role ARNs are GitHub environment variables** (`AWS_ACCOUNT_ID`, `AWS_DEPLOY_ROLE_ARN`) in the `test` and `prod` environments. Only that environment's account ID is set, so the CDK app contains only the stage being deployed.

## Alternatives

- **Gate the deploy on Lighthouse run against a local preview:** catches regressions before deploy, but measures a local server rather than CloudFront compression, caching, and headers.
- **PageSpeed Insights API:** no browser to install, but needs an API key and a public URL, and its lab results vary more between runs.
- **CodePipeline:** keeps deploys inside AWS, but adds a pipeline per environment and a second place to read results; GitHub Actions already runs CI.

## Consequences

- A failing smoke test or Lighthouse score marks the run as failed after the deploy has happened; test is fixed forward. Prod should be deployed only from a `main` commit whose test run passed.
- `@lhci/cli` is Apache-2.0 licensed, maintained by the Chrome team, and used only in CI. It uses the Chrome preinstalled on GitHub's Ubuntu runners.
- The `test` and `prod` GitHub environments need `AWS_ACCOUNT_ID` and `AWS_DEPLOY_ROLE_ARN`, and the `prod` environment must allow deployments only from `main`.
