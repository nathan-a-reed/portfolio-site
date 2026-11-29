import { Stage, type StageProps } from 'aws-cdk-lib';
import type { Construct } from 'constructs';
import { stackName, stackTags, type EnvironmentName, type PortfolioSiteConfig } from '../config.ts';
import { WebStack } from '../stacks/web-stack.ts';

export interface PortfolioSiteStageProps extends StageProps {
  readonly environment: EnvironmentName;
  readonly config: PortfolioSiteConfig;
}

/** The site's stacks for one environment. */
export class PortfolioSiteStage extends Stage {
  public readonly web: WebStack;

  constructor(scope: Construct, id: string, props: PortfolioSiteStageProps) {
    super(scope, id, props);
    const { environment, config } = props;
    const environmentConfig = config.environments[environment];

    this.web = new WebStack(this, 'Web', {
      stackName: stackName(environment, 'Web'),
      tags: stackTags(config, environment),
      terminationProtection: environmentConfig.retainBucket,
      environmentConfig,
      zoneParameters: config.zoneParameters,
      siteDirectory: config.siteDirectory,
    });
  }
}
