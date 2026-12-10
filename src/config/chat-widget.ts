import type { SiteEnvironment } from '../lib/projects';

/** Attributes of the chat widget's loader script. */
export interface ChatWidgetEmbed {
  readonly src: string;
  readonly siteKey: string;
  readonly agent: string;
}

// Only test embeds the widget until it launches. Its origin must match the
// test CSP and Permissions-Policy in infra/lib/config.ts.
const embeds: Readonly<Partial<Record<SiteEnvironment, ChatWidgetEmbed>>> = {
  test: {
    src: 'https://chat.test.nathanreed.dev/v1/loader.js',
    siteKey: 'pk_test_portfolio',
    agent: 'portfolio-guide',
  },
};

/** The chat widget a deployment embeds, if any. */
export function chatWidgetEmbed(environment: SiteEnvironment): ChatWidgetEmbed | undefined {
  return embeds[environment];
}
