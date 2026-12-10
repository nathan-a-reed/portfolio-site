import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CfnOutput,
  Duration,
  RemovalPolicy,
  Stack,
  Validations,
  type StackProps,
} from 'aws-cdk-lib';
import { Certificate, CertificateValidation } from 'aws-cdk-lib/aws-certificatemanager';
import {
  AllowedMethods,
  CachePolicy,
  Distribution,
  FunctionCode,
  FunctionEventType,
  FunctionRuntime,
  Function as CloudFrontFunction,
  HeadersFrameOption,
  HeadersReferrerPolicy,
  HttpVersion,
  KeyValueStore,
  PriceClass,
  ResponseHeadersPolicy,
  SecurityPolicyProtocol,
  ViewerProtocolPolicy,
  type BehaviorOptions,
} from 'aws-cdk-lib/aws-cloudfront';
import { S3BucketOrigin } from 'aws-cdk-lib/aws-cloudfront-origins';
import { AaaaRecord, ARecord, RecordTarget } from 'aws-cdk-lib/aws-route53';
import { CloudFrontTarget } from 'aws-cdk-lib/aws-route53-targets';
import {
  BlockPublicAccess,
  Bucket,
  BucketEncryption,
  ObjectOwnership,
  type CfnBucket,
} from 'aws-cdk-lib/aws-s3';
import { BucketDeployment, CacheControl, Source } from 'aws-cdk-lib/aws-s3-deployment';
import type { Construct } from 'constructs';
import type { EnvironmentConfig, HostedZoneParameters } from '../config.ts';
import { accountHostedZone } from '../constructs/account-hosted-zone.ts';

export interface WebStackProps extends StackProps {
  readonly environmentConfig: EnvironmentConfig;
  readonly zoneParameters: HostedZoneParameters;
  readonly siteDirectory: string;
}

/**
 * Content-Security-Policy for the static site. The build emits every script and
 * style as a file, so nothing inline is allowed. JSON-LD data blocks are not
 * executed and are unaffected. An embedded chat widget adds its origin as a
 * script and frame source.
 */
export function contentSecurityPolicy(chatWidgetOrigin?: string): string {
  const widget = chatWidgetOrigin ? ` ${chatWidgetOrigin}` : '';
  return [
    "default-src 'self'",
    `script-src 'self'${widget}`,
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    ...(chatWidgetOrigin ? [`frame-src 'self' ${chatWidgetOrigin}`] : []),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

/**
 * Permissions-Policy for the site. Voice input in a chat widget's frame needs the microphone.
 * A browser delegates a feature to a frame only if the embedding page has it too, so `self`
 * is listed alongside the widget's origin.
 */
export function permissionsPolicy(chatWidgetOrigin?: string): string {
  const microphone = chatWidgetOrigin ? `microphone=(self "${chatWidgetOrigin}")` : 'microphone=()';
  return `camera=(), ${microphone}, geolocation=(), payment=(), usb=(), interest-cohort=()`;
}

/** The site bucket, its CloudFront distribution, certificate, DNS records, and content. */
export class WebStack extends Stack {
  public readonly distribution: Distribution;
  public readonly bucket: Bucket;

  constructor(scope: Construct, id: string, props: WebStackProps) {
    super(scope, id, props);
    const { environmentConfig, zoneParameters, siteDirectory } = props;

    const zone = accountHostedZone(this, 'Zone', zoneParameters);
    const apexName = zone.zoneName;
    const domainNames = environmentConfig.redirectWww ? [apexName, `www.${apexName}`] : [apexName];

    const certificate = new Certificate(this, 'Certificate', {
      domainName: apexName,
      subjectAlternativeNames: domainNames.slice(1),
      validation: CertificateValidation.fromDns(zone),
    });

    // The content is rebuilt from source on every deploy, so test drops it with the stack.
    this.bucket = new Bucket(this, 'SiteBucket', {
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      encryption: BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      objectOwnership: ObjectOwnership.BUCKET_OWNER_ENFORCED,
      removalPolicy: environmentConfig.retainBucket ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
      autoDeleteObjects: !environmentConfig.retainBucket,
    });

    const headers = new ResponseHeadersPolicy(this, 'SecurityHeaders', {
      comment: 'Security headers for the portfolio site',
      securityHeadersBehavior: {
        contentSecurityPolicy: {
          contentSecurityPolicy: contentSecurityPolicy(environmentConfig.chatWidgetOrigin),
          override: true,
        },
        strictTransportSecurity: {
          accessControlMaxAge: Duration.days(730),
          includeSubdomains: true,
          preload: true,
          override: true,
        },
        contentTypeOptions: { override: true },
        frameOptions: { frameOption: HeadersFrameOption.DENY, override: true },
        referrerPolicy: {
          referrerPolicy: HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
          override: true,
        },
      },
      customHeadersBehavior: {
        customHeaders: [
          {
            header: 'Permissions-Policy',
            value: permissionsPolicy(environmentConfig.chatWidgetOrigin),
            override: true,
          },
          ...(environmentConfig.noindex
            ? [{ header: 'X-Robots-Tag', value: 'noindex', override: true }]
            : []),
        ],
      },
    });

    // HTML is cached briefly at the edge and invalidated on every deploy.
    const pageCache = new CachePolicy(this, 'PageCache', {
      comment: 'Short-lived caching for HTML pages',
      defaultTtl: Duration.minutes(5),
      minTtl: Duration.seconds(0),
      maxTtl: Duration.hours(1),
      enableAcceptEncodingGzip: true,
      enableAcceptEncodingBrotli: true,
    });

    const viewerRequestSource = readFileSync(
      join(new URL('.', import.meta.url).pathname, '../functions/viewer-request.js'),
      'utf8',
    );
    let viewerRequestCode = FunctionCode.fromInline(viewerRequestSource);
    let credentialStore: KeyValueStore | undefined;
    if (environmentConfig.requireCredentials) {
      // Holds only the credential hash, which the owner sets with scripts/set-test-credential.sh.
      credentialStore = new KeyValueStore(this, 'CredentialStore', {
        comment: 'Credential hash for HTTP basic authentication',
      });
      // The function checks credentials only when these are defined.
      const prelude = [
        "import crypto from 'crypto';",
        "import cf from 'cloudfront';",
        `const credentialStore = cf.kvs('${credentialStore.keyValueStoreId}');`,
      ].join('\n');
      viewerRequestCode = FunctionCode.fromInline(`${prelude}\n${viewerRequestSource}`);
      new CfnOutput(this, 'CredentialStoreArn', { value: credentialStore.keyValueStoreArn });
    }

    const viewerRequest = new CloudFrontFunction(this, 'ViewerRequest', {
      comment: 'Basic authentication where required, redirects, and clean URLs',
      runtime: FunctionRuntime.JS_2_0,
      code: viewerRequestCode,
      ...(credentialStore ? { keyValueStore: credentialStore } : {}),
    });

    const origin = S3BucketOrigin.withOriginAccessControl(this.bucket);
    const sharedBehavior: Omit<BehaviorOptions, 'cachePolicy'> = {
      origin,
      viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      allowedMethods: AllowedMethods.ALLOW_GET_HEAD,
      compress: true,
      responseHeadersPolicy: headers,
    };

    const notFound = {
      responseHttpStatus: 404,
      responsePagePath: '/404.html',
      ttl: Duration.minutes(5),
    };

    this.distribution = new Distribution(this, 'Distribution', {
      comment: `Portfolio site (${apexName})`,
      domainNames,
      certificate,
      minimumProtocolVersion: SecurityPolicyProtocol.TLS_V1_2_2021,
      httpVersion: HttpVersion.HTTP2_AND_3,
      priceClass: PriceClass.PRICE_CLASS_100,
      defaultRootObject: 'index.html',
      defaultBehavior: {
        ...sharedBehavior,
        cachePolicy: pageCache,
        functionAssociations: [
          { function: viewerRequest, eventType: FunctionEventType.VIEWER_REQUEST },
        ],
      },
      additionalBehaviors: {
        // Fingerprinted build assets never change at a given path.
        '/_astro/*': { ...sharedBehavior, cachePolicy: CachePolicy.CACHING_OPTIMIZED },
      },
      // Without list permission, S3 answers a missing object with 403.
      errorResponses: [
        { httpStatus: 403, ...notFound },
        { httpStatus: 404, ...notFound },
      ],
    });

    const target = RecordTarget.fromAlias(new CloudFrontTarget(this.distribution));
    new ARecord(this, 'ApexRecord', { zone, target });
    new AaaaRecord(this, 'ApexIpv6Record', { zone, target });
    if (environmentConfig.redirectWww) {
      new ARecord(this, 'WwwRecord', { zone, recordName: 'www', target });
      new AaaaRecord(this, 'WwwIpv6Record', { zone, recordName: 'www', target });
    }

    // Fingerprinted assets are uploaded first and never pruned, so pages cached
    // before a deploy can still load the assets they reference.
    const assets = new BucketDeployment(this, 'DeployAssets', {
      sources: [Source.asset(join(siteDirectory, '_astro'))],
      destinationBucket: this.bucket,
      destinationKeyPrefix: '_astro/',
      prune: false,
      cacheControl: [
        CacheControl.setPublic(),
        CacheControl.maxAge(Duration.days(365)),
        CacheControl.immutable(),
      ],
      memoryLimit: 512,
    });

    const pages = new BucketDeployment(this, 'DeployPages', {
      sources: [Source.asset(siteDirectory, { exclude: ['_astro/**'] })],
      destinationBucket: this.bucket,
      exclude: ['_astro/*'],
      cacheControl: [CacheControl.setPublic(), CacheControl.maxAge(Duration.minutes(5))],
      distribution: this.distribution,
      distributionPaths: ['/*'],
      memoryLimit: 512,
    });
    pages.node.addDependency(assets);

    new CfnOutput(this, 'SiteUrl', { value: `https://${apexName}` });
    new CfnOutput(this, 'DistributionId', { value: this.distribution.distributionId });

    this.acknowledgeFindings();
  }

  private acknowledgeFindings(): void {
    Validations.of(this.bucket).acknowledge({
      id: 'AwsSolutions::AwsSolutions-S1',
      reason:
        'The bucket holds only the public static build and is read solely through CloudFront.',
    });

    const distribution = Validations.of(this.distribution);
    distribution.acknowledge({
      id: 'AwsSolutions::AwsSolutions-CFR1',
      reason: 'A public portfolio site is meant to be reachable from every country.',
    });
    distribution.acknowledge({
      id: 'AwsSolutions::AwsSolutions-CFR2',
      reason:
        'Static content with no per-request cost beyond CloudFront; WAF would add a fixed monthly cost for no protected resource.',
    });
    distribution.acknowledge({
      id: 'CloudFormation-Validate::E3013',
      reason:
        'The aliases are built from the foundation zone-name SSM parameter, which resolves at deploy time; the validator checks the parameter path instead.',
    });
    distribution.acknowledge({
      id: 'AwsSolutions::AwsSolutions-CFR3',
      reason:
        'Public static content with no user data or sign-in; access logs would add storage to manage without an operational use.',
    });

    // BucketDeployment runs as a CDK-provided Lambda function whose role, policy, and runtime
    // the CDK defines. It copies the build into the site bucket and invalidates the distribution.
    const bucketLogicalId = this.resolve(
      this.getLogicalId(this.bucket.node.defaultChild as CfnBucket),
    ) as string;
    const deploymentWildcards = [
      'Action::s3:Abort*',
      'Action::s3:DeleteObject*',
      'Action::s3:GetBucket*',
      'Action::s3:GetObject*',
      'Action::s3:List*',
      'Resource::*',
      `Resource::<${bucketLogicalId}.Arn>/*`,
      `Resource::arn:aws:s3:::cdk-hnb659fds-assets-${this.account}-${this.region}/*`,
    ];
    const deploymentFunctions = this.node.children.filter((child) =>
      child.node.id.startsWith('Custom::CDKBucketDeployment'),
    );
    for (const deploymentFunction of deploymentFunctions) {
      const findings = Validations.of(deploymentFunction);
      findings.acknowledge({
        id: 'AwsSolutions::AwsSolutions-IAM4[Policy::arn:<AWS::Partition>:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole]',
        reason: 'The basic execution role only lets the deployment function write its own logs.',
      });
      for (const wildcard of deploymentWildcards) {
        findings.acknowledge({
          id: `AwsSolutions::AwsSolutions-IAM5[${wildcard}]`,
          reason:
            'The CDK grants its deployment function object actions on the site bucket and the CDK asset bucket, and CloudFront invalidation, which it scopes with wildcards.',
        });
      }
      findings.acknowledge({
        id: 'AwsSolutions::AwsSolutions-L1',
        reason: 'The CDK sets the runtime of its bucket deployment function.',
      });
    }
  }
}
