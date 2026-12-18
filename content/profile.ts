/*
 * SINGLE SOURCE OF SITE CONTENT (AI-agent notes)
 * - edit here only; pages/components read from `profile`
 * - images: put files in public/images/, reference as '/images/<file>' (no remote URLs; pnpm test fails if missing)
 * - person.portrait null → grey tile with initial (shortName[0])
 * - person.cvUrl null → "Download CV" button renders disabled; set a URL (e.g. Google Drive) to activate
 * - experience: chronological ascending; end null = current job; dates YYYY-MM
 * - homeSkills: must be a subset of skills
 * - works[].placeholder true = filler text, replace with real case study; slug = URL /works/<slug>
 * - copy: headlines, one-liners, summaries, step texts end WITHOUT a period; bio (paragraph) keeps them
 * - phone number: never add (validateProfile rejects phone-like strings)
 * - run `pnpm test` after edits: validateProfile guards the shape
 */
import type { Profile } from './types'

export const profile: Profile = {
  person: {
    name: 'Nguyen Phuong Nam',
    shortName: 'Nam',
    brand: 'Lz Nam',
    credit: {
      text: 'đc làm bởi',
      name: 'Lz Sơn',
      url: 'https://www.nlanhson.com/',
      bubble: 'Shoutout cho Lz Sơn',
    },
    role: 'Technical Support Engineer',
    location: 'Da Nang, Viet Nam',
    available: true,
    openTo: 'Open to relocation',
    oneLiner: 'I keep SaaS platforms running',
    bio: 'Technical Support Engineer with a strong foundation in Software Engineering and hands-on experience in technical troubleshooting, system integrations and documentation. A collaborative team contributor focused on cross-functional alignment, creating structured Standard Operating Procedures (SOPs), and continuous process optimization. Committed to maintaining system reliability, adept at analyzing data flows, and fully prepared to grow in a fast-paced environment.',
    portrait: '/images/portrait.png',
    portraitBack: { src: '/images/portrait-back.png', alt: 'Cartoon handyman in a blue cap holding up a golden hammer', bubble: 'ah shiii' },
    portraitBubble: 'Lz nghĩ lz là..',
    email: 'namnguyen181001@gmail.com',
    linkedin: 'https://www.linkedin.com/in/nam-nguyen-dn',
    cvUrl: null,
  },

  experience: [
    {
      company: 'FPT Software',
      shortName: 'FPT Software',
      role: 'Internship',
      start: '2022-01',
      end: '2022-04',
      location: 'Da Nang',
      accent: '#f26f21',
      logo: '/images/logos/fpt-software.png',
      details: [
        'Learned how to work in a team while contributing to the development of software solutions.',
      ],
    },
    {
      company: 'Concentrix Malaysia',
      shortName: 'Concentrix',
      role: 'Technical Solutions Specialist',
      start: '2023-09',
      end: '2025-08',
      location: 'Kuala Lumpur',
      accent: '#0b3b4a',
      logo: '/images/logos/concentrix.png',
      details: [
        'Resolved P1/P2 incidents (API failures, tracking outages) for high-revenue accounts by analyzing server-side payloads.',
        'Wrote SOPs and internal docs from hands-on defect analysis, cutting average resolution time by 20%.',
        'Guided clients through tracking setup and fixes (GTM, Conversion API, Facebook Pixel), and used JavaScript in GTM for more accurate ad data.',
        'Coached new hires one on one, raising QA scores and speeding up onboarding.',
      ],
    },
    {
      company: 'AvePoint Danang',
      shortName: 'AvePoint',
      role: 'Technical Support Engineer',
      start: '2026-03',
      end: null,
      location: 'Da Nang',
      accent: '#e5322d',
      logo: '/images/logos/avepoint.png',
      details: [
        'Support a global SaaS platform, logging system behavior and user reports in Jira so engineers can find root causes.',
        'Escalation point for Microsoft Dynamics 365 incidents, running root cause analysis on system errors and data flow issues.',
        'Keep technical records in SharePoint and the LMS, for one clear view of system health.',
      ],
    },
  ],

  skills: [
    'Incident Management',
    'Dynamics 365',
    'System Monitoring',
    'GTM, GA4, GSC & Meta CAPI',
    'n8n & Workflow Automation',
    'REST APIs & Webhooks',
    'Defect Analysis',
    'Jira/Ticket Tracking',
  ],

  homeSkills: [
    'Incident Management',
    'Dynamics 365',
    'System Monitoring',
    'n8n & Workflow Automation',
    'REST APIs & Webhooks',
    'GTM, GA4, GSC & Meta CAPI',
  ],

  softSkills: [
    'Cross-functional Teamwork',
    'Analytical Problem Solving',
    'Adaptability & Ownership',
    'Technical Documentation',
  ],

  languages: [
    { name: 'Vietnamese', levelLabel: 'Native', flag: 'VN', hello: { text: 'Xin chào', lang: 'vi', bubble: 'Tiếng mẹ đẻ đó nha' } },
    { name: 'English', levelLabel: 'Professional working (C1/C2)', flag: 'GB', hello: { text: 'Hello', lang: 'en', bubble: 'Interview in English? Sure' } },
    { name: 'Japanese', levelLabel: 'Intermediate', flag: 'JP', hello: { text: 'こんにちは', lang: 'ja', bubble: 'まだ勉強中です' } },
  ],

  education: [
    { title: 'FPT University', subtitle: "Bachelor's Degree", dates: '2019 – 2023', logo: '/images/logos/fpt-university.png' },
    { title: 'ISTQB Foundation', subtitle: 'Web Application Testing', dates: '2023', logo: '/images/logos/fpt-software.png' },
    { title: 'Meta Certified', subtitle: 'Creative Strategy Professional', dates: '2024', logo: '/images/logos/meta.png' },
  ],

  works: [
    {
      slug: 'incident-sops',
      title: 'SOPs that made incidents faster to fix',
      summary: 'Turning repeated firefights into a playbook',
      tag: 'Process',
      company: 'Concentrix',
      year: 2024,
      placeholder: true,
      coverFallback: { text: '−20%', color: '#0b3b4a' },
      facts: {
        role: 'Technical Solutions Specialist',
        team: 'Support escalations',
        tools: 'Jira · CRM · GTM',
        result: '−20% resolution time',
      },
      steps: {
        problem: { text: 'The same P1/P2 issues were solved from scratch every time' },
        did: { text: 'Wrote step-by-step SOPs from real defect analyses' },
        result: { text: 'Faster fixes and faster onboarding for new hires', bigNumber: '−20%' },
      },
    },
    {
      slug: 'gtm-tracking',
      title: 'Fixing ad tracking with JavaScript',
      summary: 'Making conversion data trustworthy again',
      tag: 'Tracking',
      company: 'Concentrix',
      year: 2024,
      placeholder: true,
      coverFallback: { text: 'GTM', color: '#e8ebf0' },
      facts: {
        role: 'Technical Solutions Specialist',
        team: 'Client tracking support',
        tools: 'GTM · Meta Pixel · Conversion API',
        result: 'Cleaner ad data',
      },
      steps: {
        problem: { text: 'Ad conversions were missing or counted twice' },
        did: { text: 'Added custom JavaScript in GTM and checked server-side payloads' },
        result: { text: 'Clients could trust their numbers again' },
      },
    },
    {
      slug: 'dynamics-rca',
      title: 'Dynamics 365 root causes',
      summary: 'Finding why data flows break, not just patching them',
      tag: 'Incidents',
      company: 'AvePoint',
      year: 2026,
      placeholder: true,
      coverFallback: { text: 'RCA', color: '#e5322d' },
      facts: {
        role: 'Technical Support Engineer',
        team: 'Global SaaS support',
        tools: 'Dynamics 365 · Jira · SharePoint',
        result: 'Faster resolutions',
      },
      steps: {
        problem: { text: 'Dynamics 365 errors and data-flow disruptions kept escalating' },
        did: { text: 'Ran root cause analysis on each incident and documented the findings' },
        result: { text: 'Engineering got clear causes, so fixes landed sooner' },
      },
    },
  ],
}
