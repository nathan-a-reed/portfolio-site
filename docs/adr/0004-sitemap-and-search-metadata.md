# 0004: Sitemap and search metadata

## Status

Accepted

## Context

Recruiters and hiring managers often find the site through search. Search engines need a sitemap, a canonical URL per page, and a `robots.txt` that keeps the test environment out of the index. Pages also need consistent titles, descriptions, Open Graph tags, and structured data that identifies the site's owner.

## Decision

- **`@astrojs/sitemap`** (runtime build dependency) generates `sitemap-index.xml` from the built routes. Its filter leaves out `/styleguide`.
- **`robots.txt` depends on `SITE_ENV`.** Prod allows crawling and lists the sitemap; every other environment disallows all crawling. The test environment also returns `X-Robots-Tag: noindex` at the CDN.
- **One `SeoHead` component** writes the title, description, canonical URL, Open Graph and Twitter tags, and a schema.org `Person` record for every page. Titles take the form `<Page> · Nathan Reed`; the home page is `Nathan Reed`.
- **The `Person` record is a JSON-LD data block.** It is not executable, so the CSP's ban on inline scripts does not apply to it. Its JSON is escaped so it cannot close the script element.

## Alternatives

- **Writing the sitemap ourselves:** an endpoint that lists routes is small, but it must be kept in step with every new route type, which the integration does from the build output. `@astrojs/sitemap` is maintained by the Astro team, MIT licensed, and depends on `sitemap` and `zod`.
- **A static `robots.txt` in `public/`:** simpler, but it would be the same in test and prod.

## Consequences

- New pages appear in the sitemap without configuration; development-only pages must be added to the filter.
- No Open Graph image is set yet, so shared links show text only.
