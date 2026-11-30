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
  jobTitle: 'Data Analyst and Systems Support',
  headline: 'I build cloud software on AWS, from the infrastructure up.',
  intro:
    'At Lotane & Associates I design and ship serverless applications, APIs, and integrations on AWS, along with the identity, CI/CD, and AI assistants built on them.',
  description:
    'Nathan Reed builds serverless applications, APIs, and integrations on AWS, along with the identity, CI/CD, and AI assistants built on them.',
  email: 'nathan@nathanreed.dev',
  location: 'Rockledge, FL',
  // The GitHub profile URL is added when ready; links render only when set.
  links: { linkedin: 'https://www.linkedin.com/in/nathan-a-reed/' },
  aboutTeaser:
    'I work across the stack: the AWS accounts, identity, and pipelines underneath, Python services and React front ends, and the agents and prompts on top. I studied business analytics and information systems with a concentration in cyber security at the University of South Florida.',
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
      title: 'Identity and security',
      items: [
        'Cognito and Entra ID OAuth 2',
        'Least-privilege IAM',
        'KMS',
        'Logging, retention, and redaction policies',
        'HIPAA security guidelines',
      ],
    },
  ],
};
