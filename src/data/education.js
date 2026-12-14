// Education, certifications and awards shown on the Education page.

export const schools = [
  {
    name: 'Anna University',
    icon: '/icons/anna-200.webp',
    degree: 'Bachelor of Engineering in Electrical and Electronics Engineering (B.E. EEE)',
    details: [
      "St. Joseph's College of Engineering",
      'Head of the Robotics, Mathematics, English and Quiz clubs; merit scholarship winner',
      'Class topper (rank 1) and department topper (rank 4)'
    ],
    years: '2009 - 2013',
    score: '8.49/10 GPA',
    place: 'Chennai'
  },
  {
    name: "St. John's English School and Junior College",
    icon: '/icons/stjohns-200.webp',
    degree: 'Junior College & High School (Science Stream)',
    details: [
      'Science Club Secretary, Class Pupil Leader, Best Quizzer, Computer Science Topper',
      '[96% Computer Science, 96% Math, 96% Physics]',
      'School topper (rank 3), Full Attendance Award, Best Quizzer Award, Computer Science Topper Award'
    ],
    years: '1995 - 2009',
    score: '93.4%',
    place: 'Chennai'
  }
]

const udemy = '/icons/udemy-200.webp'
const linkedin = '/icons/linkedin-200.webp'
const cutshort = '/icons/cutshort-200.webp'

// Synced with the public LinkedIn "Licenses & certifications" list (Dec 2026).
// desc = credential ID; url = where the credential can be verified.
export const certifications = [
  { name: 'Complete Product Management Course', authority: 'Udemy', icon: udemy, desc: 'UC-3f5b9cfc-c888-4013-b1a0-d4067e1de014', url: 'https://www.udemy.com/certificate/UC-3f5b9cfc-c888-4013-b1a0-d4067e1de014/', issued: 'Apr 2020' },
  { name: 'Cognitive Machine Reading (CMR Fearless)', authority: 'AntWorks', icon: '/icons/ant-200.webp', desc: 'CMR-FEARLESS-15717695', issued: 'Mar 2020' },
  { name: 'CutShort Certified HTML/CSS', authority: 'CutShort', icon: cutshort, desc: '4234', url: 'https://cutshort.io/certificate/4234', issued: 'Feb 2020' },
  { name: 'CutShort Certified Vue.js - Advanced', authority: 'CutShort', icon: cutshort, desc: '4171', url: 'https://cutshort.io/certificate/4171', issued: 'Feb 2020' },
  { name: 'CutShort Certified Javascript - Advanced', authority: 'CutShort', icon: cutshort, desc: '4173', url: 'https://cutshort.io/certificate/4173', issued: 'Feb 2020' },
  { name: 'CutShort Certified NodeJS (Node.js)', authority: 'CutShort', icon: cutshort, desc: '4177', url: 'https://cutshort.io/certificate/4177', issued: 'Feb 2020' },
  { name: 'CutShort Certified Angular (2+)', authority: 'CutShort', icon: cutshort, desc: '4559', url: 'https://cutshort.io/certificate/4559', issued: 'Feb 2020' },
  { name: 'Business English from Cambridge', authority: 'Cambridge English Language Assessment', icon: '/icons/cambridge-200.webp', issued: 'Dec 2012' },
  { name: 'Blockchain Basics', issued: 'Sep 2021', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Beyond the Basics', issued: 'Sep 2021', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Ethereum: Building Blockchain Decentralized Apps (DApps)', issued: 'Sep 2021', icon: linkedin, authority: 'LinkedIn' },
  { name: 'React: Components, Context, and Accessibility', issued: 'Sep 2021', icon: linkedin, authority: 'LinkedIn' },
  { name: 'React: Software Architecture', issued: 'Aug 2021', icon: linkedin, authority: 'LinkedIn' },
  { name: 'React: State Management', issued: 'Aug 2021', icon: linkedin, authority: 'LinkedIn' },
  { name: 'GraphQL with React: The Complete Developers Guide', issued: 'Oct 2020', icon: udemy, authority: 'Udemy', desc: 'UC-f2657c8b-0071-4169-85dc-08abea04c7fd', url: 'https://www.udemy.com/certificate/UC-f2657c8b-0071-4169-85dc-08abea04c7fd/' },
  { name: 'Software Architecture Case Studies', issued: 'Oct 2020', icon: udemy, authority: 'Udemy', desc: 'UC-5baafe16-dfea-4938-8829-cd0d20cb0eef', url: 'https://www.udemy.com/certificate/UC-5baafe16-dfea-4938-8829-cd0d20cb0eef/' },
  { name: 'The Complete React Developer Course with Hooks and Redux', issued: 'Oct 2020', icon: udemy, authority: 'Udemy', desc: 'UC-ccf711aa-4fb1-4689-82e7-ecb4bf8cbe3b', url: 'https://www.udemy.com/certificate/UC-ccf711aa-4fb1-4689-82e7-ecb4bf8cbe3b/' },
  { name: 'Communicating with Confidence', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Enterprise Architecture Foundations', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Fundamentals of Dynamic Programming', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Influencing Others', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Learning GraphQL', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Learning RxJS', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Learning webpack 4', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Microservices: Design Patterns', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Node.js: Securing RESTful APIs', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Product Management: Building a Product Roadmap', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'React Hooks', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'React Native: Building Mobile Apps', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Strategic Thinking', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'React: Ecosystems', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Rules for Rising Leaders', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'SSL Certificates for Web Developers', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Software Architecture: Patterns for Developers', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Web Security: OAuth and OpenID Connect', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Professional Networking', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Software Design: Code and Design Smells', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Collaboration Principles and Process', issued: 'Dec 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Advanced npm', issued: 'Nov 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'JavaScript: Best Practices for Data', issued: 'Nov 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Advanced Node.js', issued: 'Jun 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Advanced Node.js: Scaling Applications', issued: 'Jun 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Microservices Foundations', issued: 'Jun 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Cloud Architecture: Advanced Concepts', issued: 'May 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Migrating from REST to GraphQL', issued: 'May 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Performing Complex State Management with Redux', issued: 'May 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'React: Creating and Hosting a Full-Stack Site', issued: 'May 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'AWS Certified Solutions Architect - Associate: 1 Cloud Services Overview (course)', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Kafka Essential Training', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Learning MongoDB', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Learning React.js', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Learning Redis', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Node.js: Design Patterns', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'React: Building Large Apps', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'React: Managing Complex Interactions', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Software Architecture Foundations', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' },
  { name: 'Software Architecture: Domain-Driven Design', issued: 'Apr 2020', icon: linkedin, authority: 'LinkedIn' }
]

export const awards = [
  { name: 'High Impact Award', authority: 'Coinbase', year: '' }, // new
  { name: '2nd place, company-wide Cybersecurity CTF', authority: 'Coinbase', year: '2024' }, // new
  { name: '3× Security Hall of Fame', authority: 'Coinbase', year: '' }, // new
  { name: 'Star award 2022', authority: 'Coinbase', year: '2022' },
  { name: "APAC People's Choice Award - Smart Contract Hackathon - 2022", authority: 'Coinbase', year: '2022' },
  { name: 'Spot Award 2021', authority: 'PayPal', year: '2021' },
  { name: 'Heroes of 2020', authority: 'PayPal', year: '2020' },
  { name: 'Capture the Flag (Security & Hacking Competition)', authority: 'PayPal', year: '2020' },
  { name: 'Merit Scholarship', authority: "St. Joseph's College of Engineering", year: '2010' },
  { name: 'Best Quizzer Award', authority: "St. John's English School and Junior College", year: '2009' },
  { name: 'Computer Science Topper Award', authority: "St. John's English School and Junior College", year: '2009' }
]
