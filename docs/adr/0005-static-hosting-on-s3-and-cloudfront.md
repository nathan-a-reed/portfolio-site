# 0005: Static hosting on S3 and CloudFront

## Status

Accepted

## Context

The site is static HTML, CSS, fonts, and a little JavaScript. `docs/standards/aws.md` sets S3 behind CloudFront as the default for static hosting, with origin access control, TLS 1.2 or later, and HTTP/2 and HTTP/3. `docs/standards/security.md` requires a response headers policy with HSTS, a CSP without inline scripts, and related headers. The domains come from the hosted zones that `aws-foundation` publishes through SSM: `nathanreed.dev` in prod and `test.nathanreed.dev` in test.

## Decision

- **One stack per environment, `PortfolioSite-<Stage>-Web`,** in `infra/`, a CDK app separate from the site's npm project. It holds the bucket, distribution, certificate, DNS records, and content deployment.
- **Private bucket, read through origin access control.** Block Public Access, S3-managed encryption, a TLS-only bucket policy, and bucket-owner-enforced object ownership. The bucket is retained in prod and deleted with the stack in test, since its content is rebuilt from source on every deploy.
- **Clean URLs in a CloudFront Function.** The site builds `/about.html`; a viewer-request function maps `/about` to it, redirects trailing slashes to the clean URL, and redirects `www.nathanreed.dev` to the apex. A missing object (403 from S3, which has no list permission) returns `/404.html` with status 404.
- **Two content deployments.** Fingerprinted files in `/_astro/` are uploaded with `Cache-Control: public, max-age=31536000, immutable` and never pruned, so pages cached before a deploy still find their assets. Everything else gets a five-minute `max-age`, is pruned, and triggers an invalidation of the distribution.
- **Response headers policy:** CSP `default-src 'self'` with every directive limited to `'self'`, no inline code, and `frame-ancestors 'none'`; HSTS for two years with `includeSubDomains` and `preload`; `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and a `Permissions-Policy` that turns off device APIs. Test adds `X-Robots-Tag: noindex`.
- **Price class 100** (North America and Europe edge locations), which covers the expected audience at the lowest price.
- **cdk-nag findings are acknowledged with reasons:** no access logs, WAF, or geo restriction for public static content, and the CDK-managed bucket deployment function's role, wildcards, and runtime.

## Alternatives

- **Website hosting on S3 directly:** handles clean URLs and 404s without a function, but requires a public bucket and cannot use origin access control.
- **Lambda@Edge for headers and routing:** more capable, but slower, costlier, and replicated across regions; a response headers policy and a CloudFront Function cover the need.
- **Syncing content from GitHub Actions with `aws s3 sync`:** fewer moving parts in CDK, but the deployment roles can only assume the CDK bootstrap roles, so the copy must happen inside CloudFormation.
- **AWS WAF with a rate-based rule:** protects endpoints with per-request cost; static content on CloudFront has none, and WAF costs at least several dollars a month.

## Consequences

- Expected cost is a few cents to a few dollars a month: CloudFront requests and transfer, S3 storage, Route 53 queries, and the bucket deployment function's invocations. The certificate is free.
- HSTS `preload` with `includeSubDomains` commits every subdomain of `nathanreed.dev` to HTTPS once the domain is submitted to the preload list, which is a separate, manual step.
- Adding a third-party script, such as analytics, requires adding its host to the CSP in `infra/lib/stacks/web-stack.ts`.
- Synthesis packages `dist/`, so the site must be built (with the matching `SITE_ENV`) before `cdk synth` or `cdk deploy`.
