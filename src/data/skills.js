// Self-evaluated skill ratings (out of 100; capped at 99 on purpose, there is
// always more to learn). Entries marked "new" come from recent Coinbase work.

export const skillSegments = [
  {
    name: 'Leadership and Management Skills',
    skills: [
      { name: 'Team Management', value: 99 },
      { name: 'Technical Leadership', value: 95 }, // new
      { name: 'Cross-functional Collaboration', value: 95 }, // new
      { name: 'Engineering Management / Pod Leadership', value: 90 }, // new
      { name: 'Mentorship & Career Growth', value: 99 }, // new
      { name: 'Hiring Process Management', value: 99 },
      { name: 'Frontend Hiring Standards (L5 / L6)', value: 95 }, // new
      { name: 'Client Interaction / Requirement Gathering', value: 99 },
      { name: 'Software Architecture', value: 99 },
      { name: 'Technical Design Docs / Architecture Specs', value: 99 }, // new
      { name: 'Product Management', value: 85 },
      { name: 'Code Reviews', value: 99 },
      { name: 'Continuous Feedback / Team Motivation', value: 99 },
      { name: 'Budget Management', value: 70 },
      { name: 'Project Proposals', value: 99 },
      { name: 'Documentation / Content Writing', value: 85 },
      { name: 'Process Improvement', value: 99 },
      { name: 'SCRUM Process Management', value: 70 },
      { name: 'Problem Solving / Debugging', value: 99 },
      { name: 'Interpersonal Skills', value: 99 }
    ]
  },
  {
    name: 'AI',
    skills: [
      { name: 'Prompt Engineering', value: 99 },
      { name: 'AI Agent Development', value: 90 },
      { name: 'LLM-driven Browser Test Automation (Playwright)', value: 80 }, // new
      { name: 'AI-assisted Development Workflows', value: 85 }, // new
      { name: 'Claude / Gemini / GPT / Grok', value: 99 },
      { name: 'Cursor', value: 99 },
      { name: 'MCP', value: 85 },
      { name: 'MCP Gateways & Tooling', value: 75 }, // new
      { name: 'LLM', value: 85 }
    ]
  },
  {
    name: 'Programming Languages',
    skills: [
      { name: 'Javascript', value: 99 },
      { name: 'Node.js (JS runtime… duh!)', value: 99 },
      { name: 'HTML 5 (markup language)', value: 99 },
      { name: 'CSS (style sheet language)', value: 99 },
      { name: 'Java', value: 85 },
      { name: 'Python', value: 75 },
      { name: 'Go', value: 50 },
      { name: 'Ruby on Rails', value: 50 }, // new
      { name: 'Kotlin', value: 50 }, // new
      { name: 'C#', value: 20 }
    ]
  },
  {
    name: 'System Architectures',
    skills: [
      { name: 'System Design (large-scale web & mobile)', value: 95 }, // new
      { name: 'Distributed Systems', value: 85 }, // new
      { name: 'Scalability & Reliability', value: 90 }, // new
      { name: 'Microservices', value: 99 },
      { name: 'Service Oriented Architecture (SOA)', value: 99 },
      { name: 'REST API Design', value: 95 }, // new
      { name: 'Monolithic Architecture', value: 99 },
      { name: '3-Tier Architecture', value: 99 },
      { name: 'N-Tier Architecture', value: 99 },
      { name: 'Service Orchestration / Choreography', value: 85 },
      { name: 'Micro Frontends / Shared Web-for-Mobile', value: 90 }, // new
      { name: 'Cloud Architectures', value: 70 },
      { name: 'Amazon Web Services (AWS)', value: 85 },
      { name: 'Google Cloud Services (GCP)', value: 50 }
    ]
  },
  {
    name: 'Product, Growth & Fintech',
    skills: [
      { name: 'A/B Experimentation & Funnel Optimization', value: 95 }, // new
      { name: 'Onboarding, KYC & Identity Verification', value: 95 }, // new
      { name: 'Regulatory Launches (FCA, MiCA, Travel Rule)', value: 90 }, // new
      { name: 'Trading & Derivatives UIs', value: 90 }, // new
      { name: 'Feature Flags / Client Config Frameworks', value: 90 } // new
    ]
  },
  {
    name: 'Frontend Frameworks',
    skills: [
      { name: 'Vue', value: 99 },
      { name: 'Angular >=2+', value: 99 },
      { name: 'React', value: 99 },
      { name: 'React Native', value: 95 }, // new
      { name: 'iOS & Android (via React Native)', value: 80 }, // new
      { name: 'Jetpack Compose (Android)', value: 50 }, // new
      { name: 'jQuery', value: 99 },
      { name: 'Ember', value: 40 }
    ]
  },
  {
    name: 'Frontend UI/Component Frameworks',
    skills: [
      { name: 'Quasar', value: 99 },
      { name: 'Ionic 2', value: 99 },
      { name: 'Ionic 3', value: 99 },
      { name: 'Design Systems / Design Tokens', value: 90 } // new
    ]
  },
  {
    name: 'Frontend Bundlers',
    skills: [
      { name: 'Webpack', value: 99 },
      { name: 'Gulp', value: 60 },
      { name: 'Grunt', value: 40 }
    ]
  },
  {
    name: 'Frontend CSS Preprocessors',
    skills: [
      { name: 'SCSS', value: 99 },
      { name: 'LESS', value: 99 },
      { name: 'Stylus', value: 99 }
    ]
  },
  {
    name: 'Frontend Testing Frameworks',
    skills: [
      { name: 'Cypress', value: 99 },
      { name: 'Jest', value: 99 },
      { name: 'React Testing Framework', value: 99 },
      { name: 'Puppeteer', value: 99 },
      { name: 'Playwright', value: 95 }, // new
      { name: 'Visual Regression / Pixel Diffing', value: 85 }, // new
      { name: 'Mocha', value: 85 },
      { name: 'Jasmine', value: 60 }
    ]
  },
  {
    name: 'Other Frontend Technologies',
    skills: [
      { name: 'Typescript', value: 99 },
      { name: 'Web Performance (Core Web Vitals, virtualization, P95, CPU profiling)', value: 95 }, // new
      { name: 'Accessibility (a11y)', value: 85 }, // new
      { name: 'WebSockets (full duplex)', value: 90 }, // new
      { name: 'D3', value: 50 },
      { name: 'Cordova', value: 60 },
      { name: 'ES Lint', value: 75 },
      { name: 'ES6', value: 99 },
      { name: 'npm', value: 99 },
      { name: 'Yarn', value: 99 },
      { name: 'Bootstrap', value: 99 },
      { name: 'CORS', value: 99 },
      { name: 'CSRF', value: 99 },
      { name: 'CSP', value: 99 },
      { name: 'Progressive Web Apps (PWA)', value: 99 },
      { name: 'Single Page Apps (SPA)', value: 99 },
      { name: 'Server Side Rendering (SSR)', value: 99 },
      { name: 'Flux', value: 85 },
      { name: 'Redux', value: 85 },
      { name: 'Vuex', value: 85 },
      { name: 'Search Engine Optimization (SEO)', value: 99 },
      { name: 'Chrome Extensions', value: 99 },
      { name: 'Content Delivery Networks (CDNs)', value: 99 },
      { name: 'Babel', value: 99 },
      { name: 'GraphQL', value: 99 }
    ]
  },
  {
    name: 'Blockchain Technologies',
    skills: [
      { name: 'Blockchain Fundamentals', value: 99 },
      { name: 'Ethereum blockchain', value: 60 },
      { name: 'Solidity', value: 20 },
      { name: 'dApp', value: 70 },
      { name: 'dDb', value: 40 },
      { name: 'IPFS', value: 70 },
      { name: 'IPNS', value: 70 },
      { name: 'DeFi / Smart Contracts / DAO', value: 50 },
      { name: 'Web 3.0', value: 50 }
    ]
  },
  {
    name: 'Node Frameworks',
    skills: [
      { name: 'Express', value: 85 },
      { name: 'Fastify', value: 99 },
      { name: 'Helmet', value: 70 },
      { name: 'Sequelize', value: 85 }
    ]
  },
  {
    name: 'Relational Databases',
    skills: [
      { name: 'Postgres (PgSQL)', value: 99 },
      { name: 'MySQL', value: 85 }
    ]
  },
  {
    name: 'Non-Relational Databases',
    skills: [
      { name: 'MongoDB', value: 99 },
      { name: 'Dgraph', value: 99 },
      { name: 'Firebase', value: 85 },
      { name: 'DynamoDB', value: 85 },
      { name: 'Neo4j', value: 60 }
    ]
  },
  {
    name: 'Development Tools / DevOps Tools / OS',
    skills: [
      { name: 'VS Code', value: 99 },
      { name: 'Atom', value: 70 },
      { name: 'Sublime', value: 99 },
      { name: 'Git', value: 99 },
      { name: 'SVN', value: 99 },
      { name: 'Docker', value: 99 },
      { name: 'Kubernetes', value: 60 },
      { name: 'Open Shift', value: 40 },
      { name: 'CI/CD Cost Optimization (caching, shallow clones)', value: 90 }, // new
      { name: 'Observability (Datadog RUM, Bugsnag)', value: 85 }, // new
      { name: 'Windows OS', value: 99 },
      { name: 'Mac OS', value: 99 },
      { name: 'Linux', value: 99 }
    ]
  },
  {
    name: 'Other Technical Skills',
    skills: [
      { name: 'Chatbots ( Dialogflow / Twilio )', value: 70 },
      { name: 'VertX', value: 60 },
      { name: 'OAuth', value: 99 },
      { name: 'OIDC (Google / Apple sign-in)', value: 95 }, // new
      { name: 'Redis', value: 99 },
      { name: 'Kafka', value: 75 },
      { name: 'AWS SQS', value: 85 },
      { name: 'AWS SNS', value: 85 },
      { name: 'AWS Gateways', value: 85 },
      { name: 'AWS Lambda', value: 85 },
      { name: 'AWS S3', value: 85 },
      { name: 'AWS Cloudwatch', value: 85 },
      { name: 'AWS Xray', value: 85 },
      { name: 'J2EE', value: 75 },
      { name: 'Spring boot', value: 75 },
      { name: 'Spring Reactive', value: 75 },
      { name: 'Django', value: 50 },
      { name: 'UX / UI', value: 99 },
      { name: 'Algorithms', value: 99 },
      { name: 'Datastructures', value: 99 },
      { name: 'Design Patterns', value: 99 },
      { name: 'Security (CTF, Security Hall of Fame)', value: 90 }, // new
      { name: 'Data Science / Data Analytics', value: 40 },
      { name: 'Machine Learning', value: 50 },
      { name: 'Microsoft Office (Excel, PPT, Word)', value: 99 },
      { name: 'Arduino / Raspberry Pi', value: 99 }
    ]
  },
  {
    name: 'Non Technical Skills',
    skills: [
      { name: 'Cooking / Baking', value: 99 },
      { name: 'Painting / Sketching', value: 99 },
      { name: 'Oratory', value: 99 },
      { name: 'Quizzing', value: 90 },
      { name: 'Badminton', value: 85 },
      { name: 'Singing (Choir Singer)', value: 70 }
    ]
  }
]
