import { describe, expect, it } from 'vitest';
import { chatWidgetEmbed } from './chat-widget';

describe('chatWidgetEmbed', () => {
  it('embeds the test widget with the test site key in test', () => {
    expect(chatWidgetEmbed('test')).toEqual({
      src: 'https://chat.test.nathanreed.dev/v1/loader.js',
      siteKey: 'pk_test_portfolio',
      agent: 'portfolio-guide',
    });
  });

  it('embeds nothing in prod or development', () => {
    expect(chatWidgetEmbed('prod')).toBeUndefined();
    expect(chatWidgetEmbed('development')).toBeUndefined();
  });
});
