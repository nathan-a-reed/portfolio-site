import { App } from 'aws-cdk-lib';
import { loadConfig } from '../lib/config.ts';
import { addPortfolioSite } from '../lib/portfolio-site-app.ts';

const app = new App();
addPortfolioSite(app, loadConfig(process.env));
