import { resolve } from 'node:path';

export type EnvironmentName = 'test' | 'prod';

/** Settings that differ between environments. */
export interface EnvironmentConfig {
  /** Keep the site bucket if its stack is deleted. Its content is rebuilt from source either way. */
  readonly retainBucket: boolean;
  /** Send `X-Robots-Tag: noindex` on every response. */
  readonly noindex: boolean;
  /** Serve `www.<zone>` as well and redirect it to the apex. */
  readonly redirectWww: boolean;
  /**
   * Answer 401 to requests without HTTP basic credentials matching the hash in
   * the stack's credential store. The hash is set outside CDK, so it never
   * appears in source or templates.
   */
  readonly requireCredentials: boolean;
  /**
   * Origin of the chat widget the site embeds. The CSP allows its loader script
   * and frame, and the Permissions-Policy delegates the microphone to it.
   */
  readonly chatWidgetOrigin?: string;
}

/** Foundation SSM parameters that describe the account's hosted zone. */
export interface HostedZoneParameters {
  readonly zoneId: string;
  readonly zoneName: string;
}

export interface PortfolioSiteConfig {
  /** Value of the `Project` tag. */
  readonly project: string;
  /** Value of the `Repository` tag. */
  readonly repository: string;
  readonly region: string;
  /**
   * Account IDs for the environments to synthesize. An environment without an
   * account ID is left out of the app, so a deployment can never target an
   * account it was not given.
   */
  readonly accounts: Readonly<Partial<Record<EnvironmentName, string>>>;
  readonly environments: Readonly<Record<EnvironmentName, EnvironmentConfig>>;
  readonly zoneParameters: HostedZoneParameters;
  /** The built site (`dist/`), uploaded to the bucket on deploy. */
  readonly siteDirectory: string;
}

export const accountIdVariables: Readonly<Record<EnvironmentName, string>> = {
  test: 'TEST_ACCOUNT_ID',
  prod: 'PROD_ACCOUNT_ID',
};

const environmentNames = Object.keys(accountIdVariables) as EnvironmentName[];

const stageNames: Readonly<Record<EnvironmentName, string>> = {
  test: 'Test',
  prod: 'Prod',
};

type Variables = Readonly<Record<string, string | undefined>>;

function readAccountId(variables: Variables, name: string): string | undefined {
  const value = variables[name]?.trim();
  if (!value) {
    return undefined;
  }
  if (!/^\d{12}$/.test(value)) {
    throw new Error(`${name} must be a 12-digit AWS account ID.`);
  }
  return value;
}

/**
 * Reads account IDs from environment variables, which keep them out of source;
 * CI provides them from GitHub environment variables. `SITE_DIRECTORY` overrides
 * the built site's location, which defaults to the repository's `dist/`.
 */
export function loadConfig(variables: Variables): PortfolioSiteConfig {
  const accounts: Partial<Record<EnvironmentName, string>> = {};
  for (const name of environmentNames) {
    const accountId = readAccountId(variables, accountIdVariables[name]);
    if (accountId) {
      accounts[name] = accountId;
    }
  }

  const configuredSiteDirectory = variables.SITE_DIRECTORY?.trim();
  let siteDirectory = resolve(new URL('.', import.meta.url).pathname, '../../dist');
  if (configuredSiteDirectory) {
    siteDirectory = configuredSiteDirectory;
  }

  return {
    project: 'portfolio-site',
    repository: 'nathan-a-reed/portfolio-site',
    region: 'us-east-1',
    accounts,
    environments: {
      test: {
        retainBucket: false,
        noindex: true,
        redirectWww: false,
        requireCredentials: true,
        chatWidgetOrigin: 'https://chat.test.nathanreed.dev',
      },
      prod: { retainBucket: true, noindex: false, redirectWww: true, requireCredentials: false },
    },
    zoneParameters: {
      zoneId: '/foundation/dns/zone-id',
      zoneName: '/foundation/dns/zone-name',
    },
    siteDirectory,
  };
}

/** Construct ID of the environment's stage, which is also its stack name segment. */
export function stageName(environment: EnvironmentName): string {
  return stageNames[environment];
}

/** Stack name in the `<Project>-<Stage>-<Purpose>` form, for example `PortfolioSite-Test-Web`. */
export function stackName(environment: EnvironmentName, purpose: string): string {
  return `PortfolioSite-${stageName(environment)}-${purpose}`;
}

/**
 * Tags for every stack. CloudFormation propagates stack tags to the stack's
 * resources, which makes them usable as cost allocation tags.
 */
export function stackTags(
  config: PortfolioSiteConfig,
  environment: EnvironmentName,
): Record<string, string> {
  return {
    Project: config.project,
    Environment: environment,
    Repository: config.repository,
  };
}
