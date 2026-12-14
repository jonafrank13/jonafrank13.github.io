// Work history shown on the Experience page.
//
// Each job has:
//  - role / level / period / duration / location: plain, ATS-friendly fields
//  - highlights: the key wins, shown up front as chips (icon + short text)
//  - sections: the full detail, shown in an expandable panel
// Items are plain strings; an item written as { html } may contain links or emphasis.
// Internal project / metric names are deliberately kept out (described generically).

// Point of reference for every number and claim on the Experience page
export const figuresAsOf = 'Dec 2026'

export const impactStats = [
  { value: 14, prefix: '$', suffix: 'M+/yr', label: 'revenue directly attributed', scope: 'Coinbase', icon: 'trending_up' },
  { value: 1, prefix: '~$', suffix: 'M/yr', label: 'CI & cloud savings realized', scope: 'Coinbase', icon: 'savings' },
  { value: 63, suffix: '+', label: 'growth experiments shipped (~85% stat-sig positive)', scope: 'Coinbase', icon: 'insights' },
  { value: 1880, suffix: '+', label: 'merged pull requests across 22 repos', scope: 'Coinbase', icon: 'code' },
  { value: 6600, suffix: '+', label: 'peer code reviews across 73 repos', scope: 'Coinbase', icon: 'rate_review' },
  { value: 50, prefix: '~', label: 'engineers mentored', scope: 'Career-wide', icon: 'groups' },
  { value: 9, label: 'engineers in the largest team I have led', scope: 'Career-wide', icon: 'supervisor_account' },
  { value: 13, suffix: '+', label: 'years building software professionally', scope: 'Career-wide', icon: 'timeline' }
]

export const jobs = [
  {
    company: 'Coinbase',
    logo: '/icons/coinbase-200.webp',
    role: 'Staff Software Engineer',
    level: 'IC6 · Product Engineering & Design (International)',
    period: 'Jan 2025 – Present',
    badge: 'Promoted Q1 2025',
    summary: 'Promoted from Senior (IC5) to Staff (IC6) in Q1 2025 on the strength of demonstrated full-stack expertise and consistently top ratings (Manager Star Award, High Impact Award). As a Staff engineer and technical leader in the international Product Engineering & Design (PED) org, I build high-scale consumer and trading products across Web, React Native and cloud infrastructure for the world\'s second-largest cryptocurrency exchange.',
    highlights: [
      { icon: 'trending_up', text: '+$6.88M/yr from an in-app purchase prompt' },
      { icon: 'trending_up', text: '+$2.6M/yr from time-limited user incentives' },
      { icon: 'savings', text: '~$1M/yr CI & cloud savings realized across 950 repos' },
      { icon: 'speed', text: '−33% P95 load time, −90% formatting CPU on a trading web app' },
      { icon: 'rocket_launch', text: 'End-to-end Web & Mobile lead for a derivatives trading launch (329 PRs)' },
      { icon: 'tune', text: 'Client configuration framework adopted by 15 teams (80+ configs)' },
      { icon: 'verified', text: 'Core build of the AI QA Agent (11+ PRs)' },
      { icon: 'phone_android', text: 'Now: AI-assisted rewrite of the React Native app into native code' },
      { icon: 'groups', text: 'Ran a 5-engineer pod; managed interns; Frontend Hiring DRI' }
    ],
    sections: [
      {
        title: 'Revenue & growth',
        icon: 'trending_up',
        items: [
          'Drove product enhancements that account for $14M+ a year (~$13.9M) in directly attributed revenue (2023–2025), through strategic feature launches, process optimizations, performance improvements and critical bug fixes.',
          'An in-app purchase prompt (2025): +$6.88M/yr in incremental revenue, +1.40% first-time traders and +8.5K quarterly active traders.',
          'Time-limited user incentives (2025): +$2.6M/yr revenue uplift, +4.18% first-time buyers and +3.71% first-time traders.'
        ]
      },
      {
        title: 'Product launches & platforms',
        icon: 'rocket_launch',
        items: [
          'Web & Mobile end-to-end lead for a derivatives (futures) trading launch (2026): 329 PRs across the trading lifecycle, order entry, positions, migrations and order routing.',
          'Web lead for a new-user homepage and activation redesign (2026): first phase shipped in 4 days, 85+ PRs.',
          'Shipped international derivatives in Australia, the UK and the EU, plus digital-ID onboarding in India (2026); closed 214 tracked issues (98.2%) and merged 580+ bug-fix PRs.',
          'Currently working on an AI-assisted rewrite of the Coinbase React Native app into native code (Kotlin / Jetpack Compose).',
          'Built a client configuration framework adopted by 15 teams (80+ configs), took a unified trading-portfolio view and a margin-calculation upgrade to 100% rollout, shipped EU regulatory disclosures in 2 days and delivered digital-ID onboarding in India (2025).'
        ]
      },
      {
        title: 'Cloud, CI & client performance',
        icon: 'savings',
        items: [
          'Audited $2.98M/yr of CI/CD NAT Gateway spend across 950 repositories (2026, with AI-assisted analysis), then merged 5 cross-repo fixes that realize ~$1M a year (~$888K–$968K).',
          'Those fixes include ~$760K/yr from React Native S3 archive caching (NAT data transfer −87%, from 68 to 9 GB per run; CI runtime −37%, from 27 to 17 minutes), $110K–$190K/yr from removing redundant re-clones across 74 workflows, and a −91% GraphQL CI job runtime (80s → 7s).',
          'Identified a further ~$578K–$733K/yr in open, CI-tested PRs and $0.5M–$1.4M/yr in Datadog RUM observability proposals.',
          'Cut P95 load time on a trading web app by 33% (−2.1s, 6.3s → 4.2s) and formatting CPU by 90% (2026).'
        ]
      },
      {
        title: 'AI tooling & developer productivity',
        icon: 'smart_toy',
        items: [
          'Led the core technical implementation (11+ merged PRs) of the AI QA Agent, a 24/7 testing platform that drives a browser with Playwright and an LLM reasoning loop, integrated with BrowserStack, aiming to replace 75% of manual testing across international markets and cut manual QA effort.',
          'Built its remote server mode and full-duplex WebSocket layer, which streams real-time step reasoning, before/after screenshots and on-demand test reports, plus country-pool account restrictions and the web UI integration (dark mode included). Guided two interns on the platform and drove cross-org demos and international dogfooding.',
          'Wrote an architecture proposal for an MCP server (2026) to give AI coding agents visual feedback through four capabilities: headless component rendering, pixel-level visual regression diffing, design-system token compliance checks and design-spec comparison.',
          'Used AI-assisted workflows to sustain multi-stack delivery across Web, React Native, Go and CI, peaking at 315 PRs in a month with a 96.7% merge rate (2026).',
          'Fixed agent-compatibility issues in the main web repository (AGENTS.md), wrote reusable MCP-driven operational prompts and runbooks (one dev → prod replication workflow was adopted by teammates as a reusable skill) and used AI assistance for incident root-cause analyses.',
          'Cut my AI token usage by 70% by routing through an MCP gateway, and shared the setup with the team.',
          'Gave frontend architecture guidance for an AI assistant framework integration (2025), took part in AI-first offsites and "prompt-to-PR" speedruns, and contributed to Staff-level discussions on AI code-review governance (automation balanced with human-in-the-loop security reviews).'
        ]
      },
      {
        title: 'Leadership, mentorship & hiring',
        icon: 'groups',
        items: [
          'Led a full-stack engineering team of 4, and ran sprints for a 5-engineer cross-functional pod (new-user experience, 2025), championing technical excellence, agile methodologies and collaborative problem-solving.',
          'Completed Intern Manager Training and directly managed and guided interns (the AI QA Agent and a guided onboarding experience); served as technical lead / DRI across multi-engineer launches.',
          'Split my time roughly 50% hands-on coding, 30% high-level architecture and 20% people management.',
          'Mentored ~50 engineers, supporting 2 IC4 → IC5 promotions and backend → full-stack transitions, and cut frontend ramp-up to under a week with a knowledge-transfer library.',
          'Frontend Hiring DRI: authored the L5/L6 frontend hiring standards and run coding and system-design interviews. Also APAC ERG Lead and founder of the India Frontend Fellowship.'
        ]
      },
      {
        title: 'Engineering output (Nov 2021 – Dec 2026)',
        icon: 'code',
        items: [
          '1,966 PRs raised and 1,882 merged (95.7% merge rate) across 22 repositories.',
          '9,235 code reviews in total, including 6,673 peer reviews across 4,460 distinct peer PRs, spanning 73 repositories.',
          'Wrote 100+ technical design docs (TDDs), problem/proposal statements and architecture specs.'
        ]
      },
      {
        title: 'How I work',
        icon: 'build',
        items: [
          'Lead the architecture, design and development of scalable, high-performance products for the world\'s second-largest cryptocurrency exchange, keeping them robust, secure and efficient in a high-volume financial ecosystem.',
          'Work with the international Product Engineering and Design (PED) team as a Staff Software Engineer (L6), driving cross-functional initiatives in a fast-paced, innovative environment.',
          'Joined as a Senior Frontend Software Engineer and quickly expanded into middleware (GraphQL) and backend (Go, Ruby on Rails), which led to the promotion to Staff.',
          'Design and build intuitive, high-performance interfaces for secure, reliable, user-centric experiences: React, React Native, TypeScript, React Navigation, Jest and Webpack on the frontend; GraphQL as middleware; Ruby on Rails and Go for backend services; and Amazon Web Services (AWS) for cloud infrastructure.',
          'Mentor and train teammates on advanced design patterns, coding standards and software engineering best practices, to grow their skills and keep code quality high.',
          'Spot opportunities to improve product features and developer productivity, and drive continuous-improvement initiatives.',
          'Set, achieve and refine team Objectives and Key Results (OKRs) aligned with the organization\'s strategic goals and metrics.',
          'Turn ambiguous requirements into clear, actionable problem statements and break them down into manageable tasks.',
          'Define the team\'s long-term engineering vision, aligned with business objectives and technological advances.',
          'Facilitate sprint planning, execution, demos and retrospectives with Agile and Scrum to optimize team performance and delivery.',
          'Identify growth opportunities for developers and support their career progression with targeted development plans.',
          'Partner with cross-functional stakeholders and teams to deliver features, clear impediments and integrate smoothly across departments.',
          'Act as the primary point of contact for designers, engineers, engineering managers and product managers to coordinate and ship features.',
          'Architect high-level solutions for product features with a focus on scalability, maintainability and integration in complex systems.',
          'Set the long-term technical direction for maintaining and scaling web and mobile platforms in a high-availability environment.',
          'Turn the company vision into quarterly roadmaps with engineers, product managers and senior leadership, prioritizing for maximum impact.',
          'Bring positive energy to meetings and keep interactions inclusive and collaborative, building a supportive team culture.',
          'Bring emerging trends and best practices in frontend and backend architecture into the codebase, with an emphasis on performance, security and usability.',
          'Write high-quality, thoroughly tested code that meets customer needs, following software development lifecycle (SDLC) principles to keep it reliable.'
        ]
      }
    ]
  },
  {
    company: 'Coinbase',
    logo: '/icons/coinbase-200.webp',
    role: 'Senior Software Engineer',
    level: 'IC5 · Frontend → Full-Stack',
    period: 'Nov 2021 – Dec 2024',
    duration: '3 yrs 1 mo',
    highlights: [
      { icon: 'trending_up', text: '+$4.4M/yr and onboarding conversion 33.75% → 51.14% (global onboarding redesign)' },
      { icon: 'insights', text: '63+ experiments, ~85% stat-sig positive (up to +38% trade eligibility)' },
      { icon: 'devices', text: '>50% lower maintenance cost with shared web-for-mobile onboarding' },
      { icon: 'speed', text: '−84% UI render latency (8s → 550ms) via list virtualization' },
      { icon: 'public', text: '12+ regional market & regulatory launches (UK, DE, SG, JP, TR, AU…)' },
      { icon: 'star', text: 'Helped lift the Play Store rating to 4.6★ (CEO shoutout)' },
      { icon: 'security', text: '3× Security Hall of Fame · Hack Day 2022 winner · 2nd in CTF 2024' },
      { icon: 'emoji_events', text: 'Star Award 2022' }
    ],
    sections: [
      {
        title: 'Highlights',
        icon: 'emoji_events',
        items: [
          'Global onboarding redesign (2023–2024): led a 3-quarter, multi-country redesign that delivered a +$4.4M/yr revenue uplift and raised global verified-to-trade-ready conversion from 33.75% to 51.14% (+17.4 pp).',
          'Experimentation velocity (2022–2025): shipped 63+ experiments, about 10% of the International org\'s volume, ~85% of them stat-sig positive. Wins include +38% trade-ready users (Google sign-up on web), +21.59% trade-ready users (rewards eligibility), +13.05% first-time traders and +8.3% trade-ready users (clearer document-error guidance), +6.07% revenue per user (removing a legacy payment flow), +5.85% sign-ups (a unified sign-up redirect) and a +90% onboarding success-rate fix in one market.',
          'Shared web-for-mobile architecture (2023–2024): onboarding code shared between web and mobile that cut maintenance and rollout costs by more than 50% and shrank mobile release cycles to under 30 minutes.',
          'Client speed & reliability: −84% UI render latency (8s → 550ms) through list virtualization (2024), −10% mobile binary size through identity-verification SDK optimization (2023–2024), and ~100K+ production error logs a week eliminated with Bugsnag monitoring and graceful degradation.',
          'Reusable platforms (2023–2024): a shared user-guidance npm package (5 core flows); app-wide UK financial-promotion compliance banners (6 components, 7 teams, shipped in 3 days against a 7-week estimate); promotions and VIP-tier features (2–3 weeks against a 4-week to 3-month estimate); a unified sign-up flow, Google / Apple sign-in (OIDC) and an account-closure decomposition.',
          'Helped lift the Play Store rating to 4.6★, which earned a CEO shoutout.',
          '12+ regional market and regulatory launches (2021–2022) across the UK, Germany, Singapore, the EU and the Netherlands, Japan, Turkey (in 1–3 days against a 2–3 week estimate), Australia, France and Kenya, including national digital-ID verification, travel-rule compliance and local-script support; plus wallet dApp-browser improvements.',
          'Recognition: 3× Security Hall of Fame, Hack Day 2022 winner and 2nd place in the company-wide Cybersecurity CTF 2024.'
        ]
      },
      {
        title: 'What I did',
        icon: 'build',
        items: [
          'Built the future of finance, working towards economic freedom for everyone.',
          'Led, architected and built scalable products for Coinbase.',
          'Set a long-term technical direction and vision for maintaining and scaling the web and mobile platforms.',
          'Created trustworthy user experiences with interfaces that are simple, easy to understand, performant and reliable, using React, React Native, TypeScript, React Navigation, Jest and Webpack.',
          'Turned the company vision into a concrete roadmap every quarter, together with engineers, product managers and senior leadership.',
          'Mentored and trained teammates on design techniques and coding standards.',
          'Brought positive energy to every meeting and made coworkers feel included in every interaction.',
          'Applied current trends and best practices in frontend and backend architecture, including performance, security and usability.',
          'Wrote high-quality, well-tested code to meet our customers\' needs.'
        ]
      }
    ]
  },
  {
    company: 'PayPal',
    logo: '/icons/paypal-200.webp',
    role: 'Senior Technologist (Software Development Engineer 3)',
    level: 'Software Engineering & Architecture · Global Fraud, Risk & Disputes',
    period: 'Aug 2020 – Nov 2021',
    duration: '1 yr 3 mos',
    location: 'Chennai, India',
    highlights: [
      { icon: 'security', text: 'Won PayPal\'s Capture the Flag (CTF 2020) security competition' },
      { icon: 'emoji_events', text: 'Nominated for "Heroes of 2020" (best employee) within 5 months' },
      { icon: 'military_tech', text: 'Spot Award 2021' },
      { icon: 'code', text: '2nd-highest all-time contributor to a core disputes application' },
      { icon: 'hub', text: 'Services handling millions of transactions & billions of requests a day' },
      { icon: 'account_tree', text: 'Drove the org\'s APIs towards level 3 API maturity' }
    ],
    sections: [
      {
        items: [
          'Architected, led and built highly distributed, scalable full-stack applications and services that handle millions of transactions and billions of requests a day.',
          'Maintained and developed applications for the global fraud, risk and disputes platform.',
          'Hands-on coding with Node, React, TypeScript, GraphQL and Java (APIs).',
          'Second-highest code contributor (by both commits and code) to the core disputes-resolution application since its inception in 2013, before I joined.',
          'Drove every API in the org towards level 3 of the API maturity model.',
          'Worked with site reliability engineers (SREs) towards four-nines (99.99%) availability for every service the team owned.',
          'Guided and supported the team: better coding practices, code efficiency and code reviews, adopting bleeding-edge methodologies, technologies and stacks, unblocking critical tasks and boosting team morale.',
          'Designed new workflow requirements at both the high (system) level and the low (API, class) level.',
          'Made sure applications met the org\'s requirements for security, efficiency, accessibility and other SLAs.',
          'Took part in recruiting by interviewing prospective candidates at all levels.',
          'Core contributor to a service orchestrator that asynchronously invokes and updates multiple workflows.',
          'Worked on continuous integration, delivery and monitoring of code and services at PayPal.'
        ]
      }
    ]
  },
  {
    company: 'Chargebee',
    logo: '/icons/chargebee-200.webp',
    role: 'Principal Software Engineer',
    level: 'Checkout Services · Subscription billing SaaS',
    period: 'May 2020 – Aug 2020',
    duration: '4 mos',
    location: 'Chennai, India',
    highlights: [
      { icon: 'star', text: 'Recognized as a fast learner and valuable contributor within a month' },
      { icon: 'groups', text: 'Led the frontend efforts of the entire company' },
      { icon: 'design_services', text: 'Built the product\'s Design Language System from reusable web components' },
      { icon: 'bolt', text: 'Shipped to production from day one' }
    ],
    sections: [
      {
        items: [
          'Worked at a leading subscription software (SaaS) provider.',
          'Principal developer / architect in the checkout services team.',
          'Shaped product architecture across middleware and frontend.',
          'Created a Design Language System for the product by building reusable web components.',
          'Pushed code to production from day one, fixing bugs and shipping new features with minimal turnaround time.',
          'Led the frontend efforts of the entire company across multiple internal team dependencies.',
          'Worked with reactive programming systems using Vert.x (Java flavour).',
          'Built frontend code and components with TypeScript and Vue.',
          'Took part in recruiting, interviewing and screening potential candidates.'
        ]
      }
    ]
  },
  {
    company: 'Brimma Tech Inc.',
    logo: '/icons/brimma-200.webp',
    role: 'Engineering Partner (Technical Lead, Technical Software Architect and Product Manager)',
    level: 'US-based fintech startup · Mortgage software',
    period: 'Jan 2017 – Apr 2020',
    duration: '3 yrs 4 mos',
    location: 'Chennai, India',
    highlights: [
      { icon: 'star', text: '3rd employee; recognized as the most efficient and top contributor' },
      { icon: 'supervisor_account', text: 'Led multiple teams; reported directly to the CEO' },
      { icon: 'rocket_launch', text: 'Architected and shipped multiple end-to-end products from scratch' },
      { icon: 'cloud', text: 'Formalized the company\'s CI/CD pipelines' },
      { icon: 'phone_android', text: 'Released hybrid apps on the Play Store and App Store' },
      { icon: 'handshake', text: 'Streamlined hiring with local hackathons' }
    ],
    sections: [
      {
        items: [
          'A partner to the company in the engineering domain, covering every aspect of product design, development, shipping and maintenance end to end, from scratch.',
          'Mainly the Technical Lead at a US-based fintech startup building mortgage software products, also wearing the Technical Software Architect and Product Management hats.',
          'Joined as the 3rd employee, was recognized as the most efficient and top contributor, and led multiple teams to create products.',
          'The subject-matter expert for frontend, web development, CSS, jank-free 60fps rendering and JavaScript.',
          'Architected and delivered multiple end-to-end products that are highly resilient and fault tolerant.',
          'Shipped multiple applications built on Domain-Driven Design, running design-thinking workshops and event-storming sessions, and implemented service-orchestration and service-choreography architectures.',
          'Designed and developed REST and SOAP APIs for product backends; built and deployed multiple microservices in Node (Fastify and Express) and Java (Spring Boot), with service communication and sync over messaging services such as SQS and RabbitMQ.',
          'Hands-on built applications that solve complex problems, such as financial calculation services, reporting tools, CRM, appointment management systems and orchestrated task scheduling and execution.',
          { html: 'Worked directly with clients on requirement gathering and sprint demos, and <b>reported directly to the CEO</b> for most products.' },
          'Used multiple backend cloud and native technologies (AWS EC2, Lambda, SQS, load balancers, VPC, Spring Boot, Spring Reactive, Jenkins, Docker) and languages (Node, Java and C#) across products.',
          'Designed database schemas in both non-relational (MongoDB, Firebase) and relational (Postgres) databases.',
          'Wrote extensive frontend code: multiple fully responsive, adaptive web apps, Progressive Web Apps (PWAs) and Single Page Apps (SPAs), applying Server-Side Rendering (SSR), Search Engine Optimization (SEO), tree shaking, gzip compression, Content Delivery Networks (CDNs), TDD, ES6, npm, Webpack, CSS preprocessors (SASS & LESS), Angular (2, 4, 6), Vue (3.0), Ionic and Quasar.',
          'Released a couple of hybrid apps built with Apache Cordova on the Google Play Store and Apple App Store.',
          'Built React proofs of concept to benchmark and evaluate frameworks.',
          'Developed the company\'s official website.',
          'Took part in, and led, all R&D work evaluating the best and most cutting-edge technologies available.',
          'Owned application security on the frontend (OWASP, CORS, CSRF, OAuth 2.0, XSS prevention, eval code blocking, CSP, package audits) and the backend (VPC, SQL injection, multi-factor authentication, JWT, etc.).',
          'Since the company was a startup, also did product management: requirement gathering, solution and flow architecture, scaffolding, project structure, toolchain and Git process setup, feature sets, KPIs, UX improvements and UI refinements.',
          'Introduced agile and XP-based development processes to increase team velocity and throughput.',
          'Formalized and implemented the company\'s CI/CD pipelines.',
          'Coached, guided and motivated junior teammates through best code practices, design patterns, frequent code reviews and performance feedback.',
          'Streamlined hiring for the startup with creative candidate-evaluation strategies and local hackathons.'
        ]
      }
    ]
  },
  {
    company: 'Zoho Corp',
    logo: '/icons/zoho-200.webp',
    role: 'Member Technical Staff (Senior Software Developer & Module Architect)',
    level: 'ServiceDesk Plus · ManageEngine (enterprise SaaS)',
    period: 'Jun 2013 – Dec 2016',
    duration: '3 yrs 7 mos',
    location: 'Chennai, India',
    highlights: [
      { icon: 'trending_up', text: 'Fast-tracked to higher responsibilities within a short time' },
      { icon: 'school', text: 'One of only 4 campus hires from my college, and the only non-CS graduate' },
      { icon: 'dns', text: 'Designed the product\'s hot-standby failover model for high availability' },
      { icon: 'bug_report', text: 'Built the product\'s Selenium test-automation framework' }
    ],
    sections: [
      {
        items: [
          'Part of ServiceDesk Plus (ManageEngine), one of the most widely used enterprise help desk products in the world.',
          'Rewarded for performance with rapidly growing responsibilities in the team; joined as one of only 4 campus hires from my college, and the only one from a non-CS department.',
          'Owned the complete, full-stack SDLC of specific product modules, from DB modelling to UI and UX.',
          'Revamped existing code and built new modules from scratch.',
          'Coordinated with the team on the complete code revamp and the development of specific modules.',
          'Supported multiple database back ends: PostgreSQL, MSSQL and MySQL.',
          'Wrote Python scripts for customers who needed custom integrations with other products.',
          'Created REST APIs for specific modules.',
          'Built module frontends with Handlebars, Angular and Vue.js, chosen through benchmarking tests.',
          'Set up Node.js benchmarking servers for performance monitoring.',
          'Used SASS to keep CSS maintainable.',
          'Developed a complete test-automation and reporting framework for the product with Selenium WebDriver.',
          'Built custom Chrome add-ons on the product\'s REST APIs to suit clients\' needs.',
          'Designed and developed a complete hot-standby failover model for the product, cutting downtime and providing high availability.',
          'Helped hire the right candidates for the team by screening them.',
          'Worked directly with clients to set up and troubleshoot the application in complex environments.'
        ]
      }
    ]
  }
]

export const gigs = [
  {
    company: 'Hoote',
    logo: '/icons/hoote-200.webp',
    role: 'Principal Architect (consultant)',
    period: 'Present',
    highlights: [
      { icon: 'bolt', text: '16M writes/hour (5,000 RPS) at ~100ms peak latency' },
      { icon: 'rocket_launch', text: 'v1.0 APIs shipped in 5 months from scratch' },
      { icon: 'supervisor_account', text: 'Led a team of 5' }
    ],
    sections: [
      {
        items: [
          'Designed and built the entire platform architecture for the application from scratch (initial version).',
          'Hands-on coded several modules and microservices.',
          'Led a team of 5 that built the entire product backend (initial version).',
          'Wrote frontend code for the associated, complementary content-management and admin applications (production version).',
          'Used cutting-edge technologies such as Dgraph (a graph database), Node.js, Fastify.js, AWS Lambda, Redis caches, AWS SQS, AWS SNS, gateways, CloudWatch and S3.',
          'Scaled the architecture with the team to support up to 16 million writes an hour (5,000 RPS) at exceptionally low latency (~100ms at peak) with high availability, while staying cost-conscious.',
          'Took care of baseline security for every API exposed to the frontends (iOS, Android and web apps).',
          'Spearheaded testing (performance: load, spike, soak and stress; vulnerability; penetration; unit and integration) with tools like k6, Postman, Newman and Wireshark.',
          'Worked with the product managers and frontend teams to release the v1.0 APIs in just 5 months from scratch.',
          'Worked with super-talented folks and learned a lot.',
          { html: 'Check it out at <a target="_blank" rel="noopener" class="text-accent" href="https://hoote.com/">https://hoote.com/</a>' }
        ]
      }
    ]
  },
  {
    company: 'Newton School',
    logo: '/icons/newton-200.webp',
    role: 'Technical full-stack interviewer (freelance)',
    period: 'Dec 2020 – Present',
    sections: [
      {
        items: [
          'Run mock interviews for students.',
          'Interview across the full stack, covering niche and general topics such as React, Redux, Node, JavaScript, data structures, algorithms, design patterns, OOP, web development, Java and databases.',
          'Cover every level, from beginners to experts.',
          { html: 'Check it out at <a target="_blank" rel="noopener" class="text-accent" href="https://www.newtonschool.co/">https://www.newtonschool.co/</a>' }
        ]
      }
    ]
  },
  {
    company: 'Securra',
    logo: '/icons/securra-200.webp',
    role: 'Technical Consultant',
    period: 'Mar 2021',
    sections: [
      {
        items: [
          'Technical consultant for the Securra health care application.',
          'Helped resolve complex technical issues and designed solutions for new requirements.',
          'Built proofs of concept connecting native Android and iOS apps to USB, NFC, Bluetooth and Wi-Fi medical devices.',
          { html: 'Check it out at <a target="_blank" rel="noopener" class="text-accent" href="https://securra.com/">https://securra.com/</a>' }
        ]
      }
    ]
  },
  {
    company: 'Scintell',
    logo: '/icons/work-200.webp',
    role: 'Technical Manager (freelance)',
    period: 'Jan 2014 – Sep 2015',
    sections: [
      {
        items: [
          { html: '<a class="text-warning" target="_blank" rel="noopener" href="http://sms.scintell.com">http://sms.scintell.com</a>' },
          'Freelance full-stack developer, with the title of Technical Manager, for a Malaysian e-commerce store.',
          'Ran the entire online product for more than a year.',
          'Built features and fixed existing bugs in the product.',
          'Deployed and managed the hosted build with minimal downtime.',
          { html: 'OS: Windows<br />Web servers: PHP (Zend)<br />Database: MySQL<br />Languages: PHP, JavaScript<br />Other technologies: HTML5, CSS3, jQuery' }
        ]
      }
    ]
  },
  {
    company: 'Al Consultancy Asia',
    logo: '/icons/work-200.webp',
    role: 'Technical Consultant (freelance)',
    period: 'Sep 2013 – Dec 2013',
    sections: [
      {
        items: [
          'Technical consultant building customised Windows applications.',
          'Built multiple applications and tools for custom functions that made workflows more efficient.',
          'Developed in Visual Studio.',
          { html: 'OS: Windows<br />Languages: VB.NET, C#<br />Tools: Visual Studio' }
        ]
      }
    ]
  },
  {
    company: 'Instapic',
    logo: '/icons/work-200.webp',
    role: 'Intern',
    period: 'Jan 2013 – Jun 2013',
    sections: [
      {
        items: [
          'Built Python modules for image processing and computer vision.'
        ]
      }
    ]
  }
]
