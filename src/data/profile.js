// Shared profile copy used by the drawer, the home page, the About page and the
// Experience page. Keep the wording plain and keyword-rich: recruiters' applicant
// tracking systems (ATS) match on standard titles and skill names.

export const roles = [
  'Staff Software Engineer',
  'Frontend Architect',
  'Full-Stack Engineer',
  'Software Engineer',
  'Software Consultant',
  'Software Architect',
  'Javascript Ninja',
  'Engineering Leader',
  'Technical Product Manager',
  'Perpetual Philomath'
]

// Current role (the only place that names the current employer in the hero)
export const headline = 'Staff Software Engineer at Coinbase'

// Career started June 2013
export const yearsOfExperience = '13+'

// Short, employer-neutral one-liner for the home page (shown after the headline)
export const tagline =
  `${yearsOfExperience} years building high-scale fintech products (onboarding, trading and payments) ` +
  'across Web, React Native and cloud infrastructure.'

// Professional summary for the Experience and About pages
export const summary =
  `Staff Software Engineer with ${yearsOfExperience} years across Coinbase, PayPal, Chargebee, Brimma Tech and Zoho, ` +
  'designing, building and leading high-scale web and mobile products: onboarding and growth funnels, trading, ' +
  'payments, fraud and disputes. Hands-on in frontend and full-stack engineering (React, React Native, TypeScript, ' +
  'Node.js, GraphQL, Go, Java) and in system design, technical leadership, mentoring and hiring, with results measured ' +
  'in revenue, conversion, performance, reliability and cost. Currently a Staff Software Engineer at Coinbase.'

// Keyword list for ATS scanners and quick human skims (mirrors common wording in
// staff-level frontend / full-stack job postings)
export const coreCompetencies = [
  'Frontend Architecture',
  'System Design',
  'React',
  'React Native',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'GraphQL',
  'REST APIs',
  'Go',
  'Java',
  'Microservices',
  'AWS',
  'CI/CD',
  'Web Performance',
  'Accessibility (a11y)',
  'Design Systems',
  'A/B Testing & Experimentation',
  'Observability',
  'OAuth 2.0 / OIDC',
  'Jest & Playwright',
  'Technical Leadership',
  'Mentoring & Hiring',
  'Cross-functional Collaboration',
  'Agile / Scrum',
  'Fintech & Payments'
]

// Career-wide highlights (About page "Right now" card)
export const careerHighlights = [
  { icon: 'trending_up', text: '$14M+/yr in directly attributed revenue at Coinbase' },
  { icon: 'insights', text: '63+ growth experiments shipped, ~85% stat-sig positive' },
  { icon: 'savings', text: '~$1M/yr in CI & cloud savings realized, $2M+ more identified' },
  { icon: 'speed', text: '−33% P95 load time and −84% UI render latency' },
  { icon: 'rocket_launch', text: 'End-to-end Web & Mobile lead for Deribit Dated Futures' },
  { icon: 'public', text: '12+ international market & regulatory launches' },
  { icon: 'verified', text: 'Led the core build of an LLM-driven Playwright QA testing platform' },
  { icon: 'supervisor_account', text: 'Led teams of up to 9 engineers' },
  { icon: 'groups', text: 'Mentored ~50 engineers; Frontend Hiring DRI' }
]
