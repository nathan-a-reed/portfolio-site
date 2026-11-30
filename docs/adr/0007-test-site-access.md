# 0007: Test site access

## Status

Accepted

## Context

`test.nathanreed.dev` serves every change before it reaches prod, including copy and projects not yet published. It is already `noindex`, but anyone with the URL can read it. Only the owner needs to see it, along with the post-deploy smoke tests and Lighthouse run from GitHub Actions. The test account's budget is $15 a month, and `docs/standards/engineering.md` prefers simple, proven options that cost nothing while idle.

## Decision

- **HTTP basic authentication in the existing viewer-request CloudFront Function, in test only** (`requireCredentials` in `infra/lib/config.ts`). A request without matching credentials gets a 401 with a `WWW-Authenticate` challenge, so browsers show their sign-in prompt.
- **The credential is a SHA-256 hash in a CloudFront KeyValueStore** created by the test web stack. The function hashes the base64 token from the `Authorization` header and compares it with the stored value. `scripts/set-test-credential.sh` generates the password, 256 random bits, and writes its hash to the store directly, so the credential never appears in source, CloudFormation templates, or the deploy role's permissions, and changing it needs no deploy.
- **The function fails closed.** A missing key or an unreadable store denies every request.
- **The stack prepends the store handle to the function code** only where credentials are required. Prod runs the same routing code with no store and no check.
- **The verify job of `Deploy test` runs in the `test` GitHub environment** and reads `SITE_USERNAME` and `SITE_PASSWORD` from its secrets. Playwright sends them through `httpCredentials`, limited to the site's origin. Lighthouse puts them in the page URLs: it fetches `robots.txt` and stylesheets without extra headers, and Chrome answers those challenges only from credentials in the URL.

## Alternatives

- **Cognito sign-in through Lambda@Edge:** a real identity with MFA, but it adds a user pool, a Lambda@Edge function with its replication and logs, and cookie handling, and CI would need a separate bypass. Too much for a single viewer.
- **AWS WAF IP allowlist:** no prompt, but a web ACL adds a fixed monthly charge against the test budget, home IP addresses change, and GitHub-hosted runners have no fixed addresses.
- **Hash in the function code from a deploy-time secret:** no KeyValueStore, but the hash would sit in CloudFormation templates and history, and changing it would need a deploy.
- **CloudFront signed cookies:** still needs a sign-in endpoint to issue the cookies.

## Consequences

- Test has one shared credential, not per-person accounts.
- The password is generated, never chosen by hand. CloudFront Functions offer only fast hashes such as SHA-256, and their compute limit rules out key stretching, so the stored hash is safe only because the secret is too random to guess offline. Static analysis that flags fast password hashing applies to human-chosen passwords.
- After the first deploy with this change, test denies every request until the owner runs `scripts/set-test-credential.sh`, and the verify job fails until the `test` environment has the `SITE_USERNAME` and `SITE_PASSWORD` secrets.
- Lighthouse reports from test contain the credentials in their URLs. They stay on the runner and must not be uploaded as artifacts.
- The verify job now records a `test` environment deployment in GitHub alongside the deploy job's.
- KeyValueStore reads are billed per million, which is negligible at this traffic.
