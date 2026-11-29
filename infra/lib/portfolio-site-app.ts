import { Validations, type App } from 'aws-cdk-lib';
import { AwsSolutionsChecks } from 'cdk-nag';
import { stageName, type EnvironmentName, type PortfolioSiteConfig } from './config.ts';
import { PortfolioSiteStage } from './stages/portfolio-site-stage.ts';

export type PortfolioSiteApp = Partial<Record<EnvironmentName, PortfolioSiteStage>>;

/** Adds a stage for each environment that has an account ID. */
export function addPortfolioSite(app: App, config: PortfolioSiteConfig): PortfolioSiteApp {
  Validations.of(app).addPlugins(new AwsSolutionsChecks(app, { verbose: true }));

  const stages: PortfolioSiteApp = {};
  for (const [environment, account] of Object.entries(config.accounts) as [
    EnvironmentName,
    string,
  ][]) {
    stages[environment] = new PortfolioSiteStage(app, stageName(environment), {
      env: { account, region: config.region },
      environment,
      config,
    });
  }
  return stages;
}
