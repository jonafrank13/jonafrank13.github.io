// Side projects shown on the Projects page. `img` is the basename of the
// 300w / 600w WebP screenshots in /public. `featured` ones get the wide cards;
// `imgPos` (optional) sets which part of the screenshot stays visible when
// the card crops it. `isNew` ones are highlighted in their own section at the top.
// `aiBuilt` ones were built with AI (Claude); the rest are pre-AI builds.

export const projects = [
  {
    name: 'Party Games',
    date: 'January 2027',
    desc: 'Thirteen games for a group in one room, each player on their own phone: housie, mafia, a quiz, a crossword, draw and guess and more. The host shares a QR code to join, with nothing to install.',
    link: 'https://jonafrank.in/party-games/',
    img: 'partygames',
    imgPos: 'left center',
    featured: true,
    isNew: true,
    aiBuilt: true
  },
  {
    name: 'Tokigami',
    date: 'December 2026',
    desc: 'A Japanese woodblock watch face for Wear OS. Its paper layers shift as you tilt your wrist. It has 16 colour themes, 5 scenes, ornate hands and 8 complications, and an always-on mode.',
    link: 'https://jonafrank13.github.io/tokigami/',
    img: 'tokigami',
    imgPos: 'left center',
    featured: true,
    isNew: true,
    aiBuilt: true
  },
  {
    name: 'Tiny Flyers',
    date: 'December 2026',
    desc: 'Nine offline toddler games for travel: picture cards, shadow match, memory pairs, counting, colouring and more. It installs as an app on phones, iPads and computers, with no ads and no tracking.',
    link: 'https://jonafrank.in/toddler-games/',
    img: 'tinyflyers',
    imgPos: 'left center',
    featured: true,
    isNew: true,
    aiBuilt: true
  },
  {
    name: 'SQL Playground',
    date: 'September 2025',
    desc: 'A SQL editor simulator: write and run queries right in the browser.',
    link: 'https://jonafrank13.github.io/sql-playground/#/',
    img: 'sql',
    featured: true
  },
  {
    name: 'WITS Education',
    date: 'August 2024',
    desc: 'An education and tutoring app.',
    link: 'https://jonafrank13.github.io/wits/#/',
    img: 'wits',
    featured: true
  },
  {
    name: 'this.',
    date: 'April 2020',
    desc: 'Designed the UI/UX and built my personal portfolio website (the one you are on).',
    link: 'https://jonafrank.in/',
    img: 'website'
  },
  {
    name: 'Corona Virus Risk Calculator',
    date: 'March 2020',
    desc: 'A Vue app that calculates your risk percentage of contracting the virus.',
    link: 'https://jonafrank13.github.io/corona/#/',
    img: 'corona'
  },
  {
    name: 'Wordpress Blog Viewer',
    date: 'March 2020',
    desc: 'A web app for reading WordPress blogs through the WordPress APIs.',
    link: 'https://jonafrank13.github.io/blog/#/',
    img: 'blog'
  },
  {
    name: 'Simple Meeting Scheduler',
    date: 'Sep 2019',
    desc: 'A Vue app for scheduling meetings right in the browser using localStorage, with some nifty features.',
    link: 'https://jonafrank13.github.io/calendar/#/',
    img: 'calendar'
  },
  {
    name: 'Brimma Tech Official Website',
    date: 'Jan 2018',
    desc: "Built the company's official website.",
    link: 'https://brimmatech.com/',
    img: 'brimma'
  },
  {
    name: 'GrabGrubScribe',
    date: 'Dec 2017',
    desc: 'A food-delivery app similar to Swiggy (proof of concept).',
    link: 'https://jonafrank13.github.io/grabgrubscribe/',
    img: 'ggs'
  },
  {
    name: 'Hackernews PWA',
    date: 'Sep 2017',
    desc: 'A Progressive Web App for Hacker News, built on its public APIs.',
    link: 'https://jonafrank13.github.io/hnpwa-quasar/',
    img: 'hnpwa'
  },
  {
    name: 'ElectroOculogram - Eye Gesture Recognition',
    date: 'Sep 2012',
    desc: 'A user-to-computer/platform interface driven by electrooculogram-based eye-gesture recognition.',
    link: 'http://onloop.net/hairyplotter/',
    img: 'eog'
  }
]

export const github = {
  name: 'Github Repository (Rest of my projects)',
  date: 'Jun 2013 - Present',
  desc: 'All the rest of my projects, which live on GitHub.',
  link: 'https://github.com/jonafrank13',
  img: 'git'
}
