import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { loadConfig, type EnvironmentName } from '../lib/config.ts';
import { addPortfolioSite } from '../lib/portfolio-site-app.ts';
import { createTestApp, exampleVariables } from './fixtures.ts';

function webTemplate(environment: EnvironmentName): Template {
  const stage = addPortfolioSite(createTestApp(), loadConfig(exampleVariables))[environment];
  if (!stage) throw new Error(`No ${environment} stage`);
  return Template.fromStack(stage.web);
}

function headersConfig(template: Template) {
  const policies = Object.values(template.findResources('AWS::CloudFront::ResponseHeadersPolicy'));
  const [policy] = policies as { Properties: { ResponseHeadersPolicyConfig: HeadersConfig } }[];
  if (!policy) throw new Error('No response headers policy');
  return policy.Properties.ResponseHeadersPolicyConfig;
}

interface HeadersConfig {
  SecurityHeadersConfig: {
    ContentSecurityPolicy: { ContentSecurityPolicy: string };
    StrictTransportSecurity: { Preload: boolean; IncludeSubdomains: boolean };
  };
  CustomHeadersConfig: { Items: { Header: string; Value: string }[] };
}

describe('web stack', () => {
  const test = webTemplate('test');
  const prod = webTemplate('prod');

  it('blocks all public access to the site bucket', () => {
    test.hasResourceProperties('AWS::S3::Bucket', {
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        BlockPublicPolicy: true,
        IgnorePublicAcls: true,
        RestrictPublicBuckets: true,
      },
    });
  });

  it('denies requests to the bucket without TLS', () => {
    test.hasResourceProperties('AWS::S3::BucketPolicy', {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({
            Effect: 'Deny',
            Condition: { Bool: { 'aws:SecureTransport': 'false' } },
          }),
        ]),
      },
    });
  });

  it('reads the bucket through origin access control', () => {
    test.resourceCountIs('AWS::CloudFront::OriginAccessControl', 1);
    test.resourceCountIs('AWS::CloudFront::CloudFrontOriginAccessIdentity', 0);
  });

  it('requires TLS 1.2 and serves HTTP/2 and HTTP/3', () => {
    test.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: Match.objectLike({
        HttpVersion: 'http2and3',
        ViewerCertificate: Match.objectLike({ MinimumProtocolVersion: 'TLSv1.2_2021' }),
      }),
    });
  });

  it('sends a strict Content-Security-Policy with no inline code', () => {
    const csp =
      headersConfig(prod).SecurityHeadersConfig.ContentSecurityPolicy.ContentSecurityPolicy;
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain('unsafe-inline');
  });

  it('sends HSTS with preload and a Permissions-Policy', () => {
    const config = headersConfig(prod);
    expect(config.SecurityHeadersConfig.StrictTransportSecurity).toMatchObject({
      Preload: true,
      IncludeSubdomains: true,
    });
    expect(config.CustomHeadersConfig.Items.map((item) => item.Header)).toContain(
      'Permissions-Policy',
    );
  });

  it('allows the chat widget script, frame, and microphone in test only', () => {
    const widget = 'https://chat.test.nathanreed.dev';
    const csp = (template: Template) =>
      headersConfig(template).SecurityHeadersConfig.ContentSecurityPolicy.ContentSecurityPolicy;
    const permissions = (template: Template) =>
      headersConfig(template).CustomHeadersConfig.Items.find(
        (item) => item.Header === 'Permissions-Policy',
      )?.Value;

    expect(csp(test)).toContain(`script-src 'self' ${widget};`);
    expect(csp(test)).toContain(`frame-src 'self' ${widget};`);
    expect(permissions(test)).toContain(`microphone=(self "${widget}")`);

    expect(csp(prod)).toContain("script-src 'self';");
    expect(csp(prod)).not.toContain('frame-src');
    expect(csp(prod)).not.toContain(widget);
    expect(permissions(prod)).toContain('microphone=()');
  });

  it('marks test as noindex and leaves prod indexable', () => {
    const headerNames = (template: Template) =>
      headersConfig(template).CustomHeadersConfig.Items.map((item) => item.Header);
    expect(headerNames(test)).toContain('X-Robots-Tag');
    expect(headerNames(prod)).not.toContain('X-Robots-Tag');
  });

  it('requires credentials in test only, from a key value store', () => {
    const functionCode = (template: Template) =>
      JSON.stringify(
        Object.values(template.findResources('AWS::CloudFront::Function')).map(
          (resource) => (resource as { Properties: { FunctionCode: unknown } }).Properties,
        ),
      );

    test.resourceCountIs('AWS::CloudFront::KeyValueStore', 1);
    test.hasResourceProperties('AWS::CloudFront::Function', {
      FunctionConfig: Match.objectLike({
        Runtime: 'cloudfront-js-2.0',
        KeyValueStoreAssociations: [Match.objectLike({ KeyValueStoreARN: Match.anyValue() })],
      }),
    });
    expect(functionCode(test)).toContain('const credentialStore = cf.kvs(');

    prod.resourceCountIs('AWS::CloudFront::KeyValueStore', 0);
    expect(functionCode(prod)).not.toContain('credentialStore = cf.kvs(');
  });

  it('serves the custom not-found page with a 404 status', () => {
    test.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: Match.objectLike({
        CustomErrorResponses: Match.arrayWith([
          Match.objectLike({ ErrorCode: 403, ResponseCode: 404, ResponsePagePath: '/404.html' }),
          Match.objectLike({ ErrorCode: 404, ResponseCode: 404, ResponsePagePath: '/404.html' }),
        ]),
      }),
    });
  });

  it('serves www alongside the apex in prod only', () => {
    const aliases = (template: Template) =>
      Object.values(template.findResources('AWS::CloudFront::Distribution')).map(
        (resource) =>
          (resource as { Properties: { DistributionConfig: { Aliases: unknown[] } } }).Properties
            .DistributionConfig.Aliases.length,
      );
    expect(aliases(prod)).toEqual([2]);
    expect(aliases(test)).toEqual([1]);
  });

  it('retains the bucket in prod and removes it with the stack in test', () => {
    prod.hasResource('AWS::S3::Bucket', { DeletionPolicy: 'Retain' });
    test.hasResource('AWS::S3::Bucket', { DeletionPolicy: 'Delete' });
  });
});

describe('stacks', () => {
  it('are named PortfolioSite-<Stage>-Web', () => {
    const stages = addPortfolioSite(createTestApp(), loadConfig(exampleVariables));
    expect([stages.test?.web.stackName, stages.prod?.web.stackName]).toEqual([
      'PortfolioSite-Test-Web',
      'PortfolioSite-Prod-Web',
    ]);
  });
});
