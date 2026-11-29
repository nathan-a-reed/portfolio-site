/** Site-wide profile details. Pages read these instead of repeating them. */
export interface SiteProfile {
  name: string;
  /** Short role, used in titles and structured data. */
  jobTitle: string;
  /** One-line positioning statement for the home page. */
  headline: string;
  /** Short paragraph under the headline on the home page. */
  intro: string;
  /** Default meta description. */
  description: string;
  email: string;
  location: string;
  links: { github?: string; linkedin?: string };
  /** Short About teaser for the home page. */
  aboutTeaser: string;
  education: { degree: string; concentration: string; school: string; year: string };
  keyFigures: readonly { value: string; label: string }[];
  capabilities: readonly { title: string; items: readonly string[] }[];
}

export const site: SiteProfile = {
  name: 'Nathan Reed',
  jobTitle: 'Software Engineer',
  headline:
    'I build AI applications that answer from real documents, and the cloud systems that run them.',
  intro:
    'At Lotane & Associates I design and ship retrieval-augmented agents, serverless APIs, and the infrastructure, identity, and CI/CD behind them.',
  description:
    'Nathan Reed is a software engineer who builds retrieval-augmented AI applications, serverless APIs, and the AWS infrastructure behind them.',
  email: 'nathan@nathanreed.dev',
  location: 'Rockledge, FL',
  // GitHub and LinkedIn profile URLs are added when ready; links render only when set.
  links: {},
  aboutTeaser:
    'I work across the stack: agents and prompts, React front ends, Python services, and the AWS accounts, identity, and pipelines underneath. I studied business analytics and information systems with a concentration in cyber security at the University of South Florida.',
  education: {
    degree: 'B.S. in Business Analytics and Information Systems',
    concentration: 'Cyber Security',
    school: 'University of South Florida',
    year: '2023',
  },
  keyFigures: [
    { value: '15,000+', label: 'daily call-center contacts through a data integration I built' },
    { value: '50+', label: 'API endpoints secured with Cognito OAuth 2' },
    { value: '5+', label: 'AWS accounts run with least-privilege IAM and KMS' },
  ],
  capabilities: [
    {
      title: 'AI and retrieval',
      items: [
        'Amazon Bedrock Agents',
        'Bedrock Knowledge Bases',
        'Prompt and agent tool design',
        'Side-by-side model testing',
        'Token and cost auditing',
      ],
    },
    {
      title: 'Cloud and infrastructure',
      items: [
        'AWS CDK (TypeScript)',
        'Lambda (Python)',
        'API Gateway',
        'AppSync',
        'DynamoDB and S3',
        'GitHub Actions',
      ],
    },
    {
      title: 'Identity and security',
      items: [
        'Cognito and Entra ID OAuth 2',
        'Least-privilege IAM',
        'KMS',
        'Logging, retention, and redaction policies',
        'HIPAA security guidelines',
      ],
    },
    {
      title: 'Application and data',
      items: [
        'React',
        'TypeScript',
        'Python',
        'C#',
        'SQL',
        'REST and WebSocket APIs',
        'Power BI, Grafana, SSRS',
      ],
    },
  ],
};
